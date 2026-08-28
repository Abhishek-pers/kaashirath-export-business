import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET(request: NextRequest) {
  const url = new URL(request.url)
  const category = url.searchParams.get('category')
  const limit = parseInt(url.searchParams.get('limit') || '12')
  const search = url.searchParams.get('search')

  try {

    // Build filter conditions
    const where: any = {
      isActive: true
    }

    // Filter by category
    if (category && category !== 'all') {
      const categoryRecord = await prisma.productCategory.findUnique({
        where: { slug: category.toLowerCase() }
      })
      if (categoryRecord) {
        where.categoryId = categoryRecord.id
      }
    }

    // Filter by search
    if (search) {
      const searchTerm = search.toLowerCase()
      where.OR = [
        { name: { contains: searchTerm, mode: 'insensitive' } },
        { description: { contains: searchTerm, mode: 'insensitive' } },
        { category: { name: { contains: searchTerm, mode: 'insensitive' } } }
      ]
    }

    // Get products from database
    const products = await prisma.product.findMany({
      where,
      include: {
        category: true,
        specifications: true
      },
      take: limit,
      orderBy: [
        { isFeatured: 'desc' },
        { createdAt: 'desc' }
      ]
    })

    console.log(`📖 Loaded ${products.length} products from database`)

    // Transform products for API response
    const transformedProducts = products.map(product => {
      const metadata = product.metadata ? JSON.parse(product.metadata) : {}
      return {
        id: product.id,
        name: product.name,
        sku: product.sku,
        category: product.category.name,
        categorySlug: product.category.slug,
        basePrice: product.basePrice,
        finalPrice: metadata.finalPrice || product.basePrice,
        currency: product.currency,
        unit: product.unit,
        moq: product.minOrderQuantity,
        minOrderQuantity: product.minOrderQuantity,
        description: product.description,
        specifications: product.specifications?.map(spec => ({
          name: spec.name,
          value: spec.value,
          unit: spec.unit
        })) || [],
        stockQuantity: product.stockQuantity,
        weight: product.weight,
        weightUnit: product.weightUnit,
        isFeatured: product.isFeatured,
        isActive: product.isActive,
        // Metadata fields
        hsnCode: metadata.hsnCode,
        exportGrade: metadata.exportGrade,
        subsidy: metadata.subsidy,
        origin: metadata.origin || 'Uttar Pradesh, India',
        certifications: metadata.certifications,
        shelfLife: metadata.shelfLife,
        packaging: metadata.packaging,
        leadTime: metadata.leadTime,
        images: metadata.images || [],
        createdAt: product.createdAt,
        updatedAt: product.updatedAt
      }
    })

    // Get categories for response
    const categories = await prisma.productCategory.findMany({
      where: { isActive: true },
      select: {
        name: true,
        slug: true,
        _count: {
          select: { products: true }
        }
      }
    })

    await prisma.$disconnect()

    return NextResponse.json({
      products: transformedProducts,
      totalCount: transformedProducts.length,
      categories: categories.map(cat => ({
        name: cat.name,
        slug: cat.slug,
        count: cat._count.products
      })),
      filters: {
        category: category || 'all',
        search: search || '',
        limit
      }
    })

  } catch (error) {
    console.error('Error fetching products:', error)
    await prisma.$disconnect()
    
    // Fallback to sample data if database fails
    const sampleProducts = getSampleProducts()
    let filteredSamples = sampleProducts

    if (category && category !== 'all') {
      filteredSamples = sampleProducts.filter(p => 
        p.category.toLowerCase() === category.toLowerCase()
      )
    }

    if (search) {
      const searchTerm = search.toLowerCase()
      filteredSamples = filteredSamples.filter(p =>
        p.name.toLowerCase().includes(searchTerm) ||
        p.description.toLowerCase().includes(searchTerm)
      )
    }

    return NextResponse.json({
      products: filteredSamples.slice(0, limit),
      totalCount: filteredSamples.length,
      categories: [
        { name: 'Textiles', slug: 'textiles', count: 10 },
        { name: 'Spices', slug: 'spices', count: 8 },
        { name: 'Garments', slug: 'garments', count: 6 },
        { name: 'Grains', slug: 'grains', count: 5 }
      ],
      filters: {
        category: category || 'all',
        search: search || '',
        limit
      },
      fallback: true
    })
  }
}

function getSampleProducts() {
  return [
    {
      id: 'textile_001',
      name: 'Premium Cotton Sarees',
      category: 'textiles',
      basePrice: 2500,
      finalPrice: 2375,
      unit: 'pieces',
      moq: 50,
      description: 'Handwoven cotton sarees with traditional designs, perfect for export markets.',
      hsnCode: '5208',
      exportGrade: 'A+',
      subsidy: 5,
      origin: 'Varanasi, Uttar Pradesh',
      certifications: 'Government Certified, Handloom Mark',
      shelfLife: 'N/A',
      packaging: 'Individual poly bags with carton packing',
      leadTime: '15-20 days',
      images: []
    },
    {
      id: 'spice_001',
      name: 'Premium Turmeric Powder',
      category: 'spices',
      basePrice: 280,
      finalPrice: 266,
      unit: 'kg',
      moq: 100,
      description: 'High-quality turmeric powder with rich color and aroma, sourced from UP farms.',
      hsnCode: '0910',
      exportGrade: 'A',
      subsidy: 5,
      origin: 'Eastern UP',
      certifications: 'FSSAI Certified, Organic',
      shelfLife: '24 months',
      packaging: 'Multi-layer HDPE bags',
      leadTime: '7-10 days',
      images: []
    },
    {
      id: 'grain_001',
      name: 'Basmati Rice Premium',
      category: 'grains',
      basePrice: 1200,
      finalPrice: 1140,
      unit: 'quintal',
      moq: 10,
      description: 'Premium long-grain Basmati rice, aged for perfect aroma and taste.',
      hsnCode: '1006',
      exportGrade: 'A+',
      subsidy: 5,
      origin: 'Western UP',
      certifications: 'Export License, FSSAI',
      shelfLife: '12 months',
      packaging: 'Jute bags with inner plastic lining',
      leadTime: '10-15 days',
      images: []
    }
  ]
}
