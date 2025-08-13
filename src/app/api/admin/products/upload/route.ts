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

    // Validate required columns
    const requiredColumns = ['name', 'category', 'price', 'unit', 'minOrderQty', 'description']
    const firstRow = data[0] as any
    const missingColumns = requiredColumns.filter(col => !(col in firstRow))

    if (missingColumns.length > 0) {
      return NextResponse.json({
        error: `Missing required columns: ${missingColumns.join(', ')}`,
        requiredColumns
      }, { status: 400 })
    }

    // Process and validate data
    const processedProducts = data.map((row: any, index: number) => {
      const product = {
        id: row.id || `product_${Date.now()}_${index}`,
        name: row.name,
        category: row.category,
        price: parseFloat(row.price) || 0,
        unit: row.unit,
        minOrderQty: parseInt(row.minOrderQty) || 1,
        description: row.description,
        specifications: row.specifications || '',
        origin: row.origin || 'Varanasi-Kashi, UP',
        certifications: row.certifications || 'Government Certified',
        shelfLife: row.shelfLife || '',
        packaging: row.packaging || 'Export Quality Packaging',
        moq: parseInt(row.minOrderQty) || 1,
        leadTime: row.leadTime || '7-14 days',
        updatedAt: new Date().toISOString(),
        updatedBy: decoded.name || decoded.email
      }

      // Validate essential fields
      if (!product.name || !product.category || product.price <= 0) {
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
