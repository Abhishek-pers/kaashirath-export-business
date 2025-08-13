import { NextRequest, NextResponse } from 'next/server'
import { readFile } from 'fs/promises'
import { join } from 'path'
import { existsSync } from 'fs'

// In-memory storage for demo (in production, use database)
let products: any[] = []

export async function GET(request: NextRequest) {
  try {
    const url = new URL(request.url)
    const category = url.searchParams.get('category')
    const limit = parseInt(url.searchParams.get('limit') || '12')
    const search = url.searchParams.get('search')

    // Always read fresh data from file to get latest uploads
    let currentProducts: any[] = []
    
    try {
      const dataDir = join(process.cwd(), 'data')
      const filePath = join(dataDir, 'products.json')
      
      if (existsSync(filePath)) {
        const fileContent = await readFile(filePath, 'utf-8')
        currentProducts = JSON.parse(fileContent)
        console.log(`📖 Loaded ${currentProducts.length} products from uploaded data`)
      } else {
        // Load default sample products if no uploaded data exists
        currentProducts = getSampleProducts()
        console.log(`📦 Using ${currentProducts.length} sample products (no uploads yet)`)
      }
    } catch (error) {
      console.log('Loading sample products as fallback due to error:', error)
      currentProducts = getSampleProducts()
    }

    let filteredProducts = [...currentProducts]

    // Filter by category
    if (category && category !== 'all') {
      filteredProducts = filteredProducts.filter(p => 
        p.category.toLowerCase() === category.toLowerCase()
      )
    }

    // Filter by search
    if (search) {
      const searchTerm = search.toLowerCase()
      filteredProducts = filteredProducts.filter(p =>
        p.name.toLowerCase().includes(searchTerm) ||
        p.description.toLowerCase().includes(searchTerm)
      )
    }

    // Limit results
    const limitedProducts = filteredProducts.slice(0, limit)

    return NextResponse.json({
      products: limitedProducts,
      total: filteredProducts.length,
      categories: Array.from(new Set(currentProducts.map(p => p.category))),
      hasMore: filteredProducts.length > limit
    })

  } catch (error) {
    console.error('Products API error:', error)
    return NextResponse.json({ 
      error: 'Failed to fetch products',
      products: getSampleProducts().slice(0, 12)
    }, { status: 500 })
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
      moq: 100,
      description: 'Premium export quality cotton sarees with traditional designs',
      hsnCode: '5208',
      exportGrade: 'A+',
      subsidy: 5,
      image: '/images/products/cotton-sarees.jpg',
      specifications: 'Pure cotton, handwoven, traditional designs',
      origin: 'Varanasi, UP',
      leadTime: '7-14 days'
    },
    {
      id: 'spice_001',
      name: 'Organic Turmeric Powder',
      category: 'spices',
      basePrice: 150,
      finalPrice: 142,
      unit: 'kg',
      moq: 1000,
      description: 'High curcumin content organic turmeric powder',
      hsnCode: '0910',
      exportGrade: 'Premium',
      subsidy: 5,
      image: '/images/products/turmeric.jpg',
      specifications: 'Organic certified, 3%+ curcumin content',
      origin: 'Erode, Tamil Nadu',
      leadTime: '5-10 days'
    },
    {
      id: 'grain_001',
      name: 'Basmati Rice Premium',
      category: 'grains',
      basePrice: 80,
      finalPrice: 76,
      unit: 'kg',
      moq: 2000,
      description: 'Premium long grain basmati rice for export',
      hsnCode: '1006',
      exportGrade: 'A+',
      subsidy: 5,
      image: '/images/products/basmati-rice.jpg',
      specifications: 'Extra long grain, aged 1 year, aromatic',
      origin: 'Punjab, India',
      leadTime: '7-21 days'
    },
    {
      id: 'spice_002',
      name: 'Red Chili Powder',
      category: 'spices',
      basePrice: 200,
      finalPrice: 190,
      unit: 'kg',
      moq: 500,
      description: 'High quality red chili powder with intense heat',
      hsnCode: '0904',
      exportGrade: 'Premium',
      subsidy: 5,
      image: '/images/products/red-chili.jpg',
      specifications: 'Capsaicin 0.5%+, moisture <10%',
      origin: 'Guntur, Andhra Pradesh',
      leadTime: '5-10 days'
    },
    {
      id: 'textile_002',
      name: 'Silk Fabrics Premium',
      category: 'textiles',
      basePrice: 5000,
      finalPrice: 4750,
      unit: 'meters',
      moq: 50,
      description: 'Pure silk fabric for luxury garments',
      hsnCode: '5007',
      exportGrade: 'A+',
      subsidy: 5,
      image: '/images/products/silk-fabric.jpg',
      specifications: 'Pure mulberry silk, 22 momme weight',
      origin: 'Bangalore, Karnataka',
      leadTime: '10-15 days'
    },
    {
      id: 'vegetable_001',
      name: 'Dehydrated Onions',
      category: 'vegetables',
      basePrice: 120,
      finalPrice: 114,
      unit: 'kg',
      moq: 1000,
      description: 'Premium dehydrated onion flakes for export',
      hsnCode: '0712',
      exportGrade: 'A',
      subsidy: 5,
      image: '/images/products/dehydrated-onions.jpg',
      specifications: 'Moisture <8%, no artificial additives',
      origin: 'Gujarat, India',
      leadTime: '7-14 days'
    },
    {
      id: 'grain_002',
      name: 'Wheat Flour Premium',
      category: 'grains',
      basePrice: 45,
      finalPrice: 42,
      unit: 'kg',
      moq: 5000,
      description: 'High protein wheat flour for export',
      hsnCode: '1101',
      exportGrade: 'A',
      subsidy: 5,
      image: '/images/products/wheat-flour.jpg',
      specifications: 'Protein 12%+, moisture <14%',
      origin: 'Punjab, India',
      leadTime: '5-12 days'
    },
    {
      id: 'spice_003',
      name: 'Cumin Seeds Premium',
      category: 'spices',
      basePrice: 300,
      finalPrice: 285,
      unit: 'kg',
      moq: 500,
      description: 'Premium quality cumin seeds with rich aroma',
      hsnCode: '0909',
      exportGrade: 'Premium',
      subsidy: 5,
      image: '/images/products/cumin-seeds.jpg',
      specifications: 'Machine cleaned, 99% purity',
      origin: 'Rajasthan, India',
      leadTime: '5-10 days'
    }
  ]
}
