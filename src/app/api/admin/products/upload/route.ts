import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import * as XLSX from 'xlsx'

export async function POST(request: NextRequest) {
  try {
    // Verify admin authentication
    const token = request.cookies.get('auth-token')?.value
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'kaashirath-secret-key') as any
    if (decoded.role !== 'admin') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 })
    }

    const formData = await request.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 })
    }

    // Read Excel file
    const buffer = await file.arrayBuffer()
    const workbook = XLSX.read(buffer, { type: 'buffer' })
    const sheetName = workbook.SheetNames[0]
    const sheet = workbook.Sheets[sheetName]
    const data = XLSX.utils.sheet_to_json(sheet)

    // Enhanced validation - support multiple column name formats
    const requiredColumns = ['name', 'category', 'price']
    const flexibleColumns = {
      name: ['name', 'product name', 'productName', 'Product Name'],
      category: ['category', 'Category'],
      price: ['price', 'basePrice', 'base price', 'Base Price (INR)', 'Base Price'],
      unit: ['unit', 'Unit'],
      moq: ['moq', 'MOQ', 'minOrderQty', 'Min Order Qty', 'minimum order quantity'],
      description: ['description', 'Description'],
      hsnCode: ['hsnCode', 'HSN Code', 'hsn'],
      exportGrade: ['exportGrade', 'Export Grade', 'grade'],
      subsidy: ['subsidy', 'Subsidy %', 'Government Subsidy']
    }

    const firstRow = data[0] as any
    const availableColumns = Object.keys(firstRow)
    
    // Map flexible column names
    const getColumnValue = (row: any, possibleNames: string[]) => {
      for (const name of possibleNames) {
        if (row[name] !== undefined && row[name] !== null && row[name] !== '') {
          return row[name]
        }
      }
      return null
    }

    // Check if we have at least the required columns
    const hasRequiredColumns = requiredColumns.every(col => 
      flexibleColumns[col as keyof typeof flexibleColumns].some(colName => 
        availableColumns.includes(colName)
      )
    )

    if (!hasRequiredColumns) {
      return NextResponse.json({
        error: 'Missing required columns. Please ensure your Excel has: Product Name, Category, and Price columns',
        availableColumns,
        suggestedFormat: {
          'Product Name': 'Cotton Sarees',
          'Category': 'textiles',
          'Base Price (INR)': '2500',
          'MOQ': '100',
          'Unit': 'pieces',
          'Description': 'Premium export quality cotton sarees',
          'HSN Code': '5208',
          'Export Grade': 'A+',
          'Subsidy %': '5'
        }
      }, { status: 400 })
    }

    // Process and validate data with enhanced calculations
    const processedProducts = data.map((row: any, index: number) => {
      const basePrice = parseFloat(getColumnValue(row, flexibleColumns.price)) || 0
      const subsidy = parseFloat(getColumnValue(row, flexibleColumns.subsidy)) || 5 // Default 5% government subsidy
      const finalPrice = Math.round(basePrice * (1 - subsidy / 100))
      
      const product = {
        id: row.id || `product_${Date.now()}_${index}`,
        name: getColumnValue(row, flexibleColumns.name),
        category: getColumnValue(row, flexibleColumns.category),
        basePrice: basePrice,
        finalPrice: finalPrice,
        unit: getColumnValue(row, flexibleColumns.unit) || 'pieces',
        minOrderQty: parseInt(getColumnValue(row, flexibleColumns.moq)) || 1,
        description: getColumnValue(row, flexibleColumns.description) || '',
        hsnCode: getColumnValue(row, flexibleColumns.hsnCode) || '',
        exportGrade: getColumnValue(row, flexibleColumns.exportGrade) || 'A',
        subsidy: subsidy,
        specifications: row.specifications || '',
        origin: row.origin || 'Varanasi-Kashi, UP',
        certifications: row.certifications || 'Government Certified',
        shelfLife: row.shelfLife || '',
        packaging: row.packaging || 'Export Quality Packaging',
        moq: parseInt(getColumnValue(row, flexibleColumns.moq)) || 1,
        leadTime: row.leadTime || '7-14 days',
        updatedAt: new Date().toISOString(),
        updatedBy: decoded.name || decoded.email
      }

      // Validate essential fields
      if (!product.name || !product.category || product.basePrice <= 0) {
        throw new Error(`Invalid data in row ${index + 1}: Missing name, category, or invalid price`)
      }

      return product
    })

    // In a real application, save to database
    // For now, we'll simulate success and return the processed data
    
    // Log the upload activity
    const uploadLog = {
      timestamp: new Date().toISOString(),
      adminUser: decoded.name || decoded.email,
      fileName: file.name,
      recordsProcessed: processedProducts.length,
      status: 'success'
    }

    return NextResponse.json({
      success: true,
      message: `Successfully processed ${processedProducts.length} products`,
      data: {
        productsProcessed: processedProducts.length,
        uploadLog,
        sampleProducts: processedProducts.slice(0, 3) // Return first 3 for preview
      }
    })

  } catch (error: any) {
    console.error('Excel upload error:', error)
    return NextResponse.json({
      error: error.message || 'Failed to process Excel file',
      details: 'Please check the file format and required columns'
    }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    // Verify admin authentication
    const token = request.cookies.get('auth-token')?.value
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'kaashirath-secret-key') as any
    if (decoded.role !== 'admin') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 })
    }

    // Return Excel template structure
    const template = {
      requiredColumns: [
        'name',
        'category', 
        'price',
        'unit',
        'minOrderQty',
        'description'
      ],
      optionalColumns: [
        'id',
        'specifications',
        'origin',
        'certifications',
        'shelfLife',
        'packaging',
        'leadTime'
      ],
      sampleData: [
        {
          name: 'Premium Turmeric Powder',
          category: 'Spices',
          price: 250,
          unit: 'kg',
          minOrderQty: 100,
          description: 'High-quality turmeric powder with rich color and aroma',
          specifications: 'Curcumin content: 3-5%',
          origin: 'Varanasi-Kashi, UP',
          certifications: 'Organic, Government Certified',
          shelfLife: '24 months',
          packaging: 'Export Quality HDPE Bags',
          leadTime: '7-14 days'
        }
      ]
    }

    return NextResponse.json(template)

  } catch (error) {
    return NextResponse.json({ error: 'Failed to get template' }, { status: 500 })
  }
}
