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

    // Save products to JSON file
    const productsFile = path.join(dataDir, 'products.json')
    fs.writeFileSync(productsFile, JSON.stringify(products, null, 2))

    // Get unique categories
    const categories = Array.from(new Set(products.map(p => p.category)))

    console.log(`✅ Successfully processed ${products.length} products from Excel`)
    console.log(`📂 Categories: ${categories.join(', ')}`)

    return NextResponse.json({
      success: true,
      message: `Successfully uploaded ${products.length} products`,
      count: products.length,
      categories,
      products: products.slice(0, 3) // Return first 3 products as preview
    })

  } catch (error) {
    console.error('Excel upload error:', error)
    return NextResponse.json({ 
      error: error instanceof Error ? error.message : 'Failed to process Excel file' 
    }, { status: 500 })
  }
}
