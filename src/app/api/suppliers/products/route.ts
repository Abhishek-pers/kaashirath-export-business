import { NextRequest, NextResponse } from 'next/server'
import { verifySupplierToken } from '../lib/auth'
import { getSupplierProducts } from '../lib/productStore'

// Products API for suppliers

// Mock database - replace with actual database
let supplierProducts: any[] = [
  {
    id: 'PROD001',
    supplierId: 'SUP001',
    supplierCompany: 'Gujarat Textiles Ltd',
    name: 'Cotton Fabric Premium',
    category: 'Textiles',
    hsnCode: '521142',
    description: 'Premium quality cotton fabric suitable for garments and home textiles',
    specifications: '100% cotton, 60s count, combed, mercerized finish',
    basePrice: 450,
    sellingPrice: 562,
    margin: 25,
    currency: 'INR',
    unit: 'meter',
    moq: 100,
    availability: 5000,
    leadTime: '7-10 days',
    qualityCertifications: ['OEKO-TEX Standard 100', 'GOTS'],
    location: { city: 'Ahmedabad', state: 'Gujarat', country: 'India' },
    isActive: true,
    isApproved: true,
    images: [],
    tags: ['cotton', 'premium', 'textile'],
    rating: 4.8,
    reviewCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'PROD002',
    supplierId: 'SUP002',
    supplierCompany: 'Kerala Spices Co',
    name: 'Turmeric Powder Organic',
    category: 'Spices',
    hsnCode: '091030',
    description: 'Premium organic turmeric powder with high curcumin content',
    specifications: 'Curcumin content 3.5% minimum, moisture max 10%',
    basePrice: 280,
    sellingPrice: 350,
    margin: 25,
    currency: 'INR',
    unit: 'kg',
    moq: 50,
    availability: 1000,
    leadTime: '3-5 days',
    qualityCertifications: ['FSSAI Organic Certificate', 'Spice Board Certificate'],
    location: { city: 'Kochi', state: 'Kerala', country: 'India' },
    isActive: true,
    isApproved: true,
    images: [],
    tags: ['turmeric', 'organic', 'spices'],
    rating: 4.9,
    reviewCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'PROD003',
    supplierId: 'SUP003',
    supplierCompany: 'Punjab Grains Export',
    name: 'Basmati Rice 1121',
    category: 'Grains',
    hsnCode: '100630',
    description: 'Premium 1121 basmati rice, aged and sorted',
    specifications: '1121 variety, aged 2 years, extra long grain',
    basePrice: 85,
    sellingPrice: 106,
    margin: 25,
    currency: 'INR',
    unit: 'kg',
    moq: 500,
    availability: 10000,
    leadTime: '5-7 days',
    qualityCertifications: ['BIS Certificate', 'APEDA Registration'],
    location: { city: 'Ludhiana', state: 'Punjab', country: 'India' },
    isActive: true,
    isApproved: true,
    images: [],
    tags: ['basmati', 'rice', 'premium'],
    rating: 4.7,
    reviewCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'PROD004',
    supplierId: 'SUP001',
    supplierCompany: 'Gujarat Textiles Ltd',
    name: 'Cotton Yarn 30s',
    category: 'Textiles',
    hsnCode: '520512',
    description: 'High quality cotton combed yarn for knitting and weaving',
    specifications: '30s count, ring spun, combed, single',
    basePrice: 285,
    sellingPrice: 356,
    margin: 25,
    currency: 'INR',
    unit: 'kg',
    moq: 500,
    availability: 8000,
    leadTime: '10-15 days',
    qualityCertifications: ['BIS Certificate'],
    location: { city: 'Ahmedabad', state: 'Gujarat', country: 'India' },
    isActive: true,
    isApproved: true,
    images: [],
    tags: ['yarn', 'cotton', 'textile'],
    rating: 4.6,
    reviewCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'PROD005',
    supplierId: 'SUP002',
    supplierCompany: 'Kerala Spices Co',
    name: 'Black Pepper Whole',
    category: 'Spices',
    hsnCode: '090411',
    description: 'Premium quality black pepper with high piperine content',
    specifications: 'Piperine content 5% minimum, moisture max 12%',
    basePrice: 650,
    sellingPrice: 812,
    margin: 25,
    currency: 'INR',
    unit: 'kg',
    moq: 10,
    availability: 300,
    leadTime: '7-10 days',
    qualityCertifications: ['Spice Board Certificate', 'FSSAI License'],
    location: { city: 'Kochi', state: 'Kerala', country: 'India' },
    isActive: true,
    isApproved: true,
    images: [],
    tags: ['pepper', 'spices', 'premium'],
    rating: 4.8,
    reviewCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
]

export async function GET(request: NextRequest) {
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

    // Get products for this supplier from uploaded products
    const uploadedProducts = getSupplierProducts()
    const products = uploadedProducts.filter(
      p => p.supplierId === verification.supplier.supplierId
    )

    return NextResponse.json({
      success: true,
      products,
      count: products.length
    })
  } catch (error) {
    console.error('Get products error:', error)
    return NextResponse.json(
      { success: false, message: 'Failed to fetch products' },
      { status: 500 }
    )
  }
}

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

    const productData = await request.json()

    // Create new product with margin calculation
    const basePrice = parseFloat(productData.basePrice)
    const marginPercentage = 25 // 25% margin
    const sellingPrice = basePrice * (1 + marginPercentage / 100)

    const newProduct = {
      id: `PROD${Date.now()}`,
      supplierId: verification.supplier.supplierId,
      supplierCompany: verification.supplier.companyName,
      name: productData.name,
      category: productData.category,
      hsnCode: productData.hsnCode,
      description: productData.description,
      specifications: productData.specifications,
      basePrice: basePrice,
      sellingPrice: Math.round(sellingPrice),
      margin: marginPercentage,
      currency: productData.currency || 'INR',
      unit: productData.unit,
      moq: parseInt(productData.moq),
      availability: parseInt(productData.availability),
      leadTime: productData.leadTime,
      qualityCertifications: productData.qualityCertifications ? 
        productData.qualityCertifications.split(',').map((cert: string) => cert.trim()) : [],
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

    supplierProducts.push(newProduct)

    return NextResponse.json({
      success: true,
      product: newProduct
    })
  } catch (error) {
    console.error('Add product error:', error)
    return NextResponse.json(
      { success: false, message: 'Failed to add product' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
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

    const { productId, ...updateData } = await request.json()

    // Find and update product
    const productIndex = supplierProducts.findIndex(
      p => p.id === productId && p.supplierId === verification.supplier.supplierId
    )

    if (productIndex === -1) {
      return NextResponse.json(
        { success: false, message: 'Product not found' },
        { status: 404 }
      )
    }

    // Recalculate margin if base price changed
    if (updateData.basePrice) {
      const basePrice = parseFloat(updateData.basePrice)
      const marginPercentage = 25
      updateData.sellingPrice = Math.round(basePrice * (1 + marginPercentage / 100))
    }

    supplierProducts[productIndex] = {
      ...supplierProducts[productIndex],
      ...updateData,
      updatedAt: new Date().toISOString()
    }

    return NextResponse.json({
      success: true,
      product: supplierProducts[productIndex]
    })
  } catch (error) {
    console.error('Update product error:', error)
    return NextResponse.json(
      { success: false, message: 'Failed to update product' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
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

    const { productId } = await request.json()

    // Find and remove product
    const productIndex = supplierProducts.findIndex(
      p => p.id === productId && p.supplierId === verification.supplier.supplierId
    )

    if (productIndex === -1) {
      return NextResponse.json(
        { success: false, message: 'Product not found' },
        { status: 404 }
      )
    }

    supplierProducts.splice(productIndex, 1)

    return NextResponse.json({
      success: true,
      message: 'Product deleted successfully'
    })
  } catch (error) {
    console.error('Delete product error:', error)
    return NextResponse.json(
      { success: false, message: 'Failed to delete product' },
      { status: 500 }
    )
  }
}
