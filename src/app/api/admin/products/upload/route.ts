import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import * as XLSX from 'xlsx'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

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
    const processedProducts = await Promise.all(data.map(async (row: any, index: number) => {
      const basePrice = parseFloat(getColumnValue(row, flexibleColumns.price)) || 0
      const subsidy = parseFloat(getColumnValue(row, flexibleColumns.subsidy)) || 5 // Default 5% government subsidy
      const finalPrice = Math.round(basePrice * (1 - subsidy / 100))
      
      // Find or create category
      const categoryName = getColumnValue(row, flexibleColumns.category)
      const categorySlug = categoryName.toLowerCase().replace(/[^a-z0-9]/g, '-')
      
      let category = await prisma.productCategory.findUnique({
        where: { slug: categorySlug }
      })

      if (!category) {
        category = await prisma.productCategory.create({
          data: {
            name: categoryName,
            slug: categorySlug,
            description: `${categoryName} products for export`,
            isActive: true
          }
        })
      }
      
      const product = {
        name: getColumnValue(row, flexibleColumns.name),
        category: category,
        basePrice: basePrice,
        finalPrice: finalPrice,
        unit: getColumnValue(row, flexibleColumns.unit) || 'PIECE',
        minOrderQuantity: parseInt(getColumnValue(row, flexibleColumns.moq)) || 1,
        description: getColumnValue(row, flexibleColumns.description) || '',
        hsnCode: getColumnValue(row, flexibleColumns.hsnCode) || '',
        exportGrade: getColumnValue(row, flexibleColumns.exportGrade) || 'A',
        subsidy: subsidy,
        specifications: row.specifications || '',
        origin: row.origin || 'Varanasi-Kashi, UP',
        certifications: row.certifications || 'Government Certified',
        shelfLife: row.shelfLife || '',
        packaging: row.packaging || 'Export Quality Packaging',
        leadTime: row.leadTime || '7-14 days',
        updatedBy: decoded.name || decoded.email
      }

      // Validate essential fields
      if (!product.name || !product.category || product.basePrice <= 0) {
        throw new Error(`Invalid data in row ${index + 1}: Missing name, category, or invalid price`)
      }

      return product
    }))

    // Process products: update existing or add new to database
    let updatedCount = 0
    let addedCount = 0
    const processedResults = []
    
    for (const productData of processedProducts) {
      try {
        // Generate SKU
        const sku = `KE-${productData.category.slug.toUpperCase()}-${String(Date.now()).slice(-6)}`
        
        // Check if product already exists (by name and category)
        const existingProduct = await prisma.product.findFirst({
          where: {
            name: productData.name,
            categoryId: productData.category.id
          }
        })

        if (existingProduct) {
          // Update existing product
          const updatedProduct = await prisma.product.update({
            where: { id: existingProduct.id },
            data: {
              basePrice: productData.basePrice,
              unit: productData.unit,
              minOrderQuantity: productData.minOrderQuantity,
              description: productData.description || existingProduct.description,
              weight: productData.weight || existingProduct.weight || 1,
              weightUnit: productData.weightUnit || existingProduct.weightUnit || 'KG',
              stockQuantity: productData.stockQuantity || existingProduct.stockQuantity || 100,
              isActive: true,
              isFeatured: existingProduct.isFeatured,
              metadata: JSON.stringify({
                hsnCode: productData.hsnCode,
                exportGrade: productData.exportGrade,
                subsidy: productData.subsidy,
                origin: productData.origin,
                certifications: productData.certifications,
                shelfLife: productData.shelfLife,
                packaging: productData.packaging,
                leadTime: productData.leadTime,
                updatedBy: productData.updatedBy,
                lastUpdated: new Date().toISOString()
              })
            },
            include: {
              category: true
            }
          })
          updatedCount++
          processedResults.push(updatedProduct)
        } else {
          // Create new product
          const newProduct = await prisma.product.create({
            data: {
              name: productData.name,
              sku: sku,
              categoryId: productData.category.id,
              description: productData.description || `Premium quality ${productData.name.toLowerCase()} for export`,
              basePrice: productData.basePrice,
              currency: 'USD',
              unit: productData.unit,
              minOrderQuantity: productData.minOrderQuantity,
              stockQuantity: 100, // Default stock
              weight: 1, // Default weight
              weightUnit: 'KG',
              isActive: true,
              isFeatured: false,
              metadata: JSON.stringify({
                hsnCode: productData.hsnCode,
                exportGrade: productData.exportGrade,
                subsidy: productData.subsidy,
                origin: productData.origin,
                certifications: productData.certifications,
                shelfLife: productData.shelfLife,
                packaging: productData.packaging,
                leadTime: productData.leadTime,
                createdBy: productData.updatedBy,
                createdAt: new Date().toISOString()
              })
            },
            include: {
              category: true
            }
          })
          addedCount++
          processedResults.push(newProduct)
        }
      } catch (error) {
        console.error(`Error processing product ${productData.name}:`, error)
        throw new Error(`Failed to process product: ${productData.name}`)
      }
    }

    // Get total products count
    const totalProducts = await prisma.product.count()

    console.log(`✅ Admin upload: Successfully processed ${processedResults.length} products`)
    console.log(`📝 Updated ${updatedCount} existing products`)
    console.log(`➕ Added ${addedCount} new products`)
    console.log(`📊 Total products in database: ${totalProducts}`)

    // Get unique categories
    const categories = await prisma.productCategory.findMany({
      select: {
        name: true,
        slug: true,
        _count: {
          select: { products: true }
        }
      }
    })
    
    // Log the upload activity (optional: could also save to database)
    const uploadLog = {
      timestamp: new Date().toISOString(),
      adminUser: decoded.name || decoded.email,
      fileName: file.name,
      recordsProcessed: processedResults.length,
      updatedCount,
      addedCount,
      totalProducts,
      status: 'success'
    }

    return NextResponse.json({
      success: true,
      message: `Successfully processed ${processedResults.length} products (${updatedCount} updated, ${addedCount} new)`,
      data: {
        productsProcessed: processedResults.length,
        updatedCount,
        addedCount,
        totalProducts,
        categories,
        uploadLog,
        sampleProducts: processedResults.slice(0, 3).map(p => ({
          id: p.id,
          name: p.name,
          category: p.category.name,
          basePrice: p.basePrice,
          sku: p.sku,
          unit: p.unit
        })) // Return first 3 for preview
      }
    })

  } catch (error: any) {
    console.error('Excel upload error:', error)
    return NextResponse.json({
      error: error.message || 'Failed to process Excel file',
      details: 'Please check the file format and required columns'
    }, { status: 500 })
  } finally {
    await prisma.$disconnect()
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

    // Get sample data from database for template
    const categories = await prisma.productCategory.findMany({
      select: { name: true, slug: true }
    })
    
    const sampleProduct = await prisma.product.findFirst({
      include: { category: true }
    })

    // Return Excel template structure
    const template = {
      requiredColumns: [
        'Product Name',
        'Category', 
        'Base Price (INR)',
        'Unit',
        'MOQ',
        'Description'
      ],
      optionalColumns: [
        'HSN Code',
        'Export Grade',
        'Subsidy %',
        'Origin',
        'Certifications',
        'Shelf Life',
        'Packaging',
        'Lead Time'
      ],
      availableCategories: categories.map(c => c.name),
      sampleData: sampleProduct ? {
        'Product Name': sampleProduct.name,
        'Category': sampleProduct.category.name,
        'Base Price (INR)': sampleProduct.basePrice,
        'Unit': sampleProduct.unit,
        'MOQ': sampleProduct.minOrderQuantity,
        'Description': sampleProduct.description,
        'HSN Code': JSON.parse(sampleProduct.metadata || '{}').hsnCode || '1234',
        'Export Grade': JSON.parse(sampleProduct.metadata || '{}').exportGrade || 'A',
        'Subsidy %': JSON.parse(sampleProduct.metadata || '{}').subsidy || 5,
        'Origin': JSON.parse(sampleProduct.metadata || '{}').origin || 'Varanasi-Kashi, UP',
        'Certifications': JSON.parse(sampleProduct.metadata || '{}').certifications || 'Government Certified',
        'Shelf Life': JSON.parse(sampleProduct.metadata || '{}').shelfLife || '24 months',
        'Packaging': JSON.parse(sampleProduct.metadata || '{}').packaging || 'Export Quality HDPE Bags',
        'Lead Time': JSON.parse(sampleProduct.metadata || '{}').leadTime || '7-14 days'
      } : {
        'Product Name': 'Premium Turmeric Powder',
        'Category': 'Spices',
        'Base Price (INR)': 250,
        'Unit': 'KG',
        'MOQ': 100,
        'Description': 'High-quality turmeric powder with rich color and aroma',
        'HSN Code': '0910',
        'Export Grade': 'A',
        'Subsidy %': 5,
        'Origin': 'Varanasi-Kashi, UP',
        'Certifications': 'Organic, Government Certified',
        'Shelf Life': '24 months',
        'Packaging': 'Export Quality HDPE Bags',
        'Lead Time': '7-14 days'
      },
      instructions: {
        'Product Name': 'Enter the exact product name',
        'Category': `Choose from: ${categories.map(c => c.name).join(', ')} or create new`,
        'Base Price (INR)': 'Enter price in Indian Rupees',
        'Unit': 'Options: KG, GRAM, LITER, PIECE, METER, TON',
        'MOQ': 'Minimum Order Quantity (number)',
        'Subsidy %': 'Government subsidy percentage (0-20%)'
      }
    }

    await prisma.$disconnect()
    return NextResponse.json(template)

  } catch (error) {
    await prisma.$disconnect()
    return NextResponse.json({ error: 'Failed to get template' }, { status: 500 })
  }
}
