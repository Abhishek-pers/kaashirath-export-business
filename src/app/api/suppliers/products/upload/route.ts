import { NextRequest, NextResponse } from 'next/server'
import { verifySupplierToken } from '../../lib/auth'

// Shared products store - replace with actual database
let supplierProducts: any[] = []

// Export function to access products from other routes
export function getSupplierProducts() {
  return supplierProducts
}

// Excel file upload handler for suppliers
export async function POST(request: NextRequest) {
  try {
    // Get supplier from JWT token
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json(
        { success: false, message: 'No token provided' },
        { status: 401 }
      )
    }

    const token = authHeader.split(' ')[1]
    const verification = verifySupplierToken(token)
    
    if (!verification.success) {
      return NextResponse.json(
        { success: false, message: 'Invalid token' },
        { status: 401 }
      )
    }

    // Get the uploaded file
    const formData = await request.formData()
    const file = formData.get('file') as File

    if (!file) {
      return NextResponse.json(
        { success: false, message: 'No file uploaded' },
        { status: 400 }
      )
    }

    // Read file content
    const buffer = Buffer.from(await file.arrayBuffer())
    const content = buffer.toString('utf8')

    // Parse CSV content
    const lines = content.split('\n').filter(line => line.trim())
    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''))
    
    const products = []
    const marginPercentage = 25 // 25% margin

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''))
      
      if (values.length !== headers.length) continue

      const productData: any = {}
      headers.forEach((header, index) => {
        productData[header] = values[index]
      })

      // Map CSV headers to our product structure
      const basePrice = parseFloat(productData['Base Price (INR)'] || productData['basePrice'] || '0')
      const sellingPrice = basePrice * (1 + marginPercentage / 100)

      const product = {
        id: `PROD${Date.now()}_${i}`,
        supplierId: verification.supplier.supplierId,
        supplierCompany: verification.supplier.companyName,
        name: productData['Product Name'] || productData['name'] || '',
        category: productData['Category'] || productData['category'] || '',
        hsnCode: productData['HSN Code'] || productData['hsnCode'] || '',
        description: productData['Description'] || productData['description'] || '',
        specifications: productData['Specifications'] || productData['specifications'] || '',
        basePrice: basePrice,
        sellingPrice: Math.round(sellingPrice),
        margin: marginPercentage,
        currency: 'INR',
        unit: productData['Unit'] || productData['unit'] || '',
        moq: parseInt(productData['MOQ'] || productData['moq'] || '1'),
        availability: parseInt(productData['Availability'] || productData['availability'] || '0'),
        leadTime: productData['Lead Time'] || productData['leadTime'] || '',
        qualityCertifications: (productData['Quality Certifications'] || productData['qualityCertifications'] || '')
          .split(',').map((cert: string) => cert.trim()).filter((cert: string) => cert),
        location: {
          city: '',
          state: '',
          country: 'India'
        },
        isActive: true,
        isApproved: false, // Requires admin approval
        images: [],
        tags: [],
        rating: 0,
        reviewCount: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }

      if (product.name && product.category && product.basePrice > 0) {
        products.push(product)
      }
    }

    // Save products to our in-memory store
    supplierProducts.push(...products)
    console.log(`Processed ${products.length} products from Excel upload`)
    console.log(`Total products in store: ${supplierProducts.length}`)

    return NextResponse.json({
      success: true,
      message: `Successfully uploaded ${products.length} products`,
      products: products
    })

  } catch (error) {
    console.error('Excel upload error:', error)
    return NextResponse.json(
      { success: false, message: 'Failed to process Excel file' },
      { status: 500 }
    )
  }
}
