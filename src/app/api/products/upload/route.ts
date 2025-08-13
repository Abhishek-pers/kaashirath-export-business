import { NextRequest, NextResponse } from 'next/server'
import * as XLSX from 'xlsx'
import fs from 'fs'
import path from 'path'

export async function POST(request: NextRequest) {
  try {
    const contentType = request.headers.get('content-type')
    let file: File | null = null
    let buffer: Buffer

    if (contentType?.includes('multipart/form-data')) {
      // Handle FormData uploads (from web interface)
      const formData = await request.formData()
      file = formData.get('file') as File
      
      if (!file) {
        return NextResponse.json({ error: 'No file uploaded' }, { status: 400 })
      }

      const arrayBuffer = await file.arrayBuffer()
      buffer = Buffer.from(arrayBuffer)
    } else {
      // Handle direct buffer uploads (from script)
      const arrayBuffer = await request.arrayBuffer()
      buffer = Buffer.from(arrayBuffer)
      
      // Create a pseudo-file object for validation
      const filename = request.headers.get('x-filename') || 'upload.xlsx'
      file = { name: filename } as File
    }

    // Validate file type
    if (!file.name.endsWith('.xlsx') && !file.name.endsWith('.xls')) {
      return NextResponse.json({ error: 'Please upload an Excel file (.xlsx or .xls)' }, { status: 400 })
    }

    // Parse Excel file
    const workbook = XLSX.read(buffer, { type: 'buffer' })
    const sheetName = workbook.SheetNames[0]
    const worksheet = workbook.Sheets[sheetName]
    const rawData = XLSX.utils.sheet_to_json(worksheet)

    if (rawData.length === 0) {
      return NextResponse.json({ error: 'Excel file is empty' }, { status: 400 })
    }

    // Flexible column mapping to handle various Excel formats
    const parseExcelData = (data: any[]) => {
      return data.map((row: any, index: number) => {
        const findColumn = (possibleNames: string[]) => {
          for (const name of possibleNames) {
            if (row[name] !== undefined && row[name] !== null && row[name] !== '') {
              return row[name]
            }
          }
          return null
        }

        const productName = findColumn(['Product Name', 'Name', 'Product', 'Item Name'])
        const category = findColumn(['Category', 'Type', 'Product Type'])
        const basePrice = parseFloat(findColumn(['Base Price (INR)', 'Price', 'Base Price', 'Cost (INR)', 'Cost']))
        const moq = parseInt(findColumn(['MOQ', 'Minimum Order Quantity', 'Min Order', 'Minimum Order']))
        const unit = findColumn(['Unit', 'Units', 'Measurement'])
        const subsidyPercent = parseFloat(findColumn(['Government Subsidy (%)', 'Subsidy (%)', 'Subsidy', 'Discount (%)'])) || 0
        const specifications = findColumn(['Specifications', 'Specs', 'Details', 'Technical Details'])
        const description = findColumn(['Description', 'About', 'Product Description'])
        const hsnCode = findColumn(['HSN Code', 'HSN', 'Code'])
        const exportGrade = findColumn(['Export Grade', 'Grade', 'Quality Grade'])
        const leadTime = findColumn(['Lead Time', 'Delivery Time', 'Processing Time'])

        // Validate required fields
        if (!productName || !category || isNaN(basePrice) || isNaN(moq) || !unit) {
          throw new Error(`Row ${index + 2}: Missing required fields (Product Name, Category, Price, MOQ, Unit)`)
        }

        // Calculate final price with government subsidy
        const finalPrice = Math.round(basePrice * (1 - subsidyPercent / 100))

        return {
          id: `${category}-${productName.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${Date.now()}-${index}`,
          name: productName,
          category: category.toLowerCase(),
          basePrice,
          finalPrice,
          unit,
          moq,
          description: description || `Premium quality ${productName.toLowerCase()} for export`,
          hsnCode: hsnCode || Math.floor(1000 + Math.random() * 9000).toString(),
          exportGrade: exportGrade || (Math.random() > 0.5 ? 'A+' : 'A'),
          subsidy: subsidyPercent,
          leadTime: leadTime || `${Math.floor(5 + Math.random() * 20)} days`,
          specifications: specifications || 'Export quality specifications available on request',
          image: null
        }
      })
    }

    const products = parseExcelData(rawData)

    // Ensure data directory exists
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
    
    const processedProducts = products.map(newProduct => {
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
          lastUpdated: new Date().toISOString()
        }
      } else {
        // Add new product
        addedCount++
        return {
          ...newProduct,
          createdAt: new Date().toISOString(),
          lastUpdated: new Date().toISOString()
        }
      }
    })

    // Merge with existing products that weren't in the upload
    const uploadedKeys = new Set(products.map(p => `${p.name.toLowerCase()}-${p.category.toLowerCase()}`))
    const unchangedProducts = existingProducts.filter(product => {
      const key = `${product.name.toLowerCase()}-${product.category.toLowerCase()}`
      return !uploadedKeys.has(key)
    })

    // Combine all products
    const finalProducts = [...unchangedProducts, ...processedProducts]

    // Save updated products to JSON file
    fs.writeFileSync(productsFile, JSON.stringify(finalProducts, null, 2))

    // Get unique categories
    const categories = Array.from(new Set(finalProducts.map(p => p.category)))

    console.log(`✅ Successfully processed ${products.length} products from Excel`)
    console.log(`📝 Updated ${updatedCount} existing products`)
    console.log(`➕ Added ${addedCount} new products`)
    console.log(`� Total products in system: ${finalProducts.length}`)
    console.log(`�📂 Categories: ${categories.join(', ')}`)

    return NextResponse.json({
      success: true,
      message: `Successfully processed ${products.length} products (${updatedCount} updated, ${addedCount} new)`,
      totalProducts: finalProducts.length,
      updatedCount,
      addedCount,
      categories,
      products: processedProducts.slice(0, 5) // Return first 5 processed products as preview
    })

  } catch (error) {
    console.error('Excel upload error:', error)
    return NextResponse.json({ 
      error: error instanceof Error ? error.message : 'Failed to process Excel file' 
    }, { status: 500 })
  }
}
