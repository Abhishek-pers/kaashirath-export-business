import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import * as XLSX from 'xlsx'
import fs from 'fs'
import path from 'path'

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

    // Transform admin products to match our standard format
    const standardProducts = processedProducts.map((product, index) => ({
      id: `${product.category.toLowerCase()}-${product.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${Date.now()}-${index}`,
      name: product.name,
      category: product.category.toLowerCase(),
      basePrice: product.basePrice,
      finalPrice: product.finalPrice,
      unit: product.unit,
      moq: product.moq || product.minOrderQty,
      description: product.description || `Premium quality ${product.name.toLowerCase()} for export`,
      hsnCode: product.hsnCode || Math.floor(1000 + Math.random() * 9000).toString(),
      exportGrade: product.exportGrade || 'A',
      subsidy: product.subsidy || 5,
      leadTime: product.leadTime || `${Math.floor(5 + Math.random() * 20)} days`,
      specifications: product.specifications || 'Export quality specifications available on request',
      image: null
    }))

    // Save to the same products.json file that the UI reads from
    const dataDir = path.join(process.cwd(), 'data')
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true })
    }

    const productsFile = path.join(dataDir, 'products.json')
    
    // Load existing products if file exists
    let existingProducts: any[] = []
    if (fs.existsSync(productsFile)) {
      try {
        const existingData = fs.readFileSync(productsFile, 'utf8')
        existingProducts = JSON.parse(existingData)
      } catch (error) {
        console.log('No existing products file found, creating new one')
        existingProducts = []
      }
    }

    // Create a map of existing products by name and category for efficient lookup
    const existingProductsMap = new Map()
    existingProducts.forEach(product => {
      const key = `${product.name.toLowerCase()}-${product.category.toLowerCase()}`
      existingProductsMap.set(key, product)
    })

    // Process new products: update existing or add new
    let updatedCount = 0
    let addedCount = 0
    
    const finalProcessedProducts = standardProducts.map(newProduct => {
      const key = `${newProduct.name.toLowerCase()}-${newProduct.category.toLowerCase()}`
      
      if (existingProductsMap.has(key)) {
        // Update existing product while preserving id and other metadata
        const existingProduct = existingProductsMap.get(key)
        updatedCount++
        
        return {
          ...existingProduct,
          basePrice: newProduct.basePrice,
          finalPrice: newProduct.finalPrice,
          subsidy: newProduct.subsidy,
          moq: newProduct.moq,
          unit: newProduct.unit,
          description: newProduct.description || existingProduct.description,
          specifications: newProduct.specifications || existingProduct.specifications,
          hsnCode: newProduct.hsnCode || existingProduct.hsnCode,
          exportGrade: newProduct.exportGrade || existingProduct.exportGrade,
          leadTime: newProduct.leadTime || existingProduct.leadTime,
          lastUpdated: new Date().toISOString(),
          updatedBy: decoded.name || decoded.email
        }
      } else {
        // Add new product
        addedCount++
        return {
          ...newProduct,
          createdAt: new Date().toISOString(),
          lastUpdated: new Date().toISOString(),
          createdBy: decoded.name || decoded.email
        }
      }
    })

    // Merge with existing products that weren't in the upload
    const uploadedKeys = new Set(standardProducts.map(p => `${p.name.toLowerCase()}-${p.category.toLowerCase()}`))
    const unchangedProducts = existingProducts.filter(product => {
      const key = `${product.name.toLowerCase()}-${product.category.toLowerCase()}`
      return !uploadedKeys.has(key)
    })

    // Combine all products
    const allProducts = [...unchangedProducts, ...finalProcessedProducts]

    // Save updated products to JSON file
    fs.writeFileSync(productsFile, JSON.stringify(allProducts, null, 2))

    console.log(`✅ Admin upload: Successfully processed ${standardProducts.length} products`)
    console.log(`📝 Updated ${updatedCount} existing products`)
    console.log(`➕ Added ${addedCount} new products`)
    console.log(`📊 Total products in system: ${allProducts.length}`)

    // Get unique categories
    const categories = Array.from(new Set(allProducts.map(p => p.category)))
    
    // Log the upload activity
    const uploadLog = {
      timestamp: new Date().toISOString(),
      adminUser: decoded.name || decoded.email,
      fileName: file.name,
      recordsProcessed: standardProducts.length,
      updatedCount,
      addedCount,
      totalProducts: allProducts.length,
      status: 'success'
    }

    return NextResponse.json({
      success: true,
      message: `Successfully processed ${standardProducts.length} products (${updatedCount} updated, ${addedCount} new)`,
      data: {
        productsProcessed: standardProducts.length,
        updatedCount,
        addedCount,
        totalProducts: allProducts.length,
        categories,
        uploadLog,
        sampleProducts: finalProcessedProducts.slice(0, 3) // Return first 3 for preview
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
