'use client'

import { useState, useEffect } from 'react'
import { ShoppingCart, Eye, MapPin, Star, Package, IndianRupee } from 'lucide-react'

interface ApprovedProduct {
  id: string
  name: string
  category: string
  description: string
  price: number
  unit: string
  moq: number
  image: string
  supplier: {
    name: string
    location: {
      city: string
      state: string
      country: string
    }
    rating: number
    verified: boolean
  }
  specifications: {
    hsnCode?: string
    exportGrade?: string
    certifications?: string[]
  }
  availability: number
  leadTime: string
  subsidyAvailable: boolean
  approvedAt: string
}

interface ProductCardsProps {
  category?: string
  limit?: number
  showFilters?: boolean
}

export default function ApprovedProductCards({ category, limit, showFilters = true }: ProductCardsProps) {
  const [products, setProducts] = useState<ApprovedProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState(category || 'all')
  const [priceRange, setPriceRange] = useState({ min: 0, max: 10000 })

  useEffect(() => {
    loadApprovedProducts()
  }, [])

  const loadApprovedProducts = async () => {
    try {
      // Mock data - replace with actual API call to fetch approved products
      const mockProducts: ApprovedProduct[] = [
        {
          id: 'ap1',
          name: 'Cotton Fabric Premium',
          category: 'Textiles',
          description: 'High-quality export grade cotton fabric with superior finish',
          price: 450,
          unit: 'meter',
          moq: 100,
          image: '/api/placeholder/300/400',
          supplier: {
            name: 'Gujarat Textiles',
            location: {
              city: 'Ahmedabad',
              state: 'Gujarat',
              country: 'India'
            },
            rating: 4.5,
            verified: true
          },
          specifications: {
            hsnCode: '5208',
            exportGrade: 'A+',
            certifications: ['GOTS Certified', 'Export Quality']
          },
          availability: 5000,
          leadTime: '7-10 days',
          subsidyAvailable: true,
          approvedAt: '2025-01-15T08:00:00Z'
        },
        {
          id: 'ap2',
          name: 'Silk Saree Traditional',
          category: 'Textiles',
          description: 'Authentic handwoven silk sarees with traditional motifs',
          price: 2500,
          unit: 'piece',
          moq: 10,
          image: '/api/placeholder/300/400',
          supplier: {
            name: 'Silk Weavers Ltd',
            location: {
              city: 'Varanasi',
              state: 'Uttar Pradesh',
              country: 'India'
            },
            rating: 4.8,
            verified: true
          },
          specifications: {
            hsnCode: '6201',
            exportGrade: 'Premium',
            certifications: ['Handloom Mark', 'GI Tagged']
          },
          availability: 500,
          leadTime: '15-20 days',
          subsidyAvailable: true,
          approvedAt: '2025-01-14T15:20:00Z'
        },
        {
          id: 'ap3',
          name: 'Organic Turmeric Powder',
          category: 'Spices',
          description: 'Certified organic turmeric powder with high curcumin content',
          price: 280,
          unit: 'kg',
          moq: 50,
          image: '/api/placeholder/300/400',
          supplier: {
            name: 'Kerala Spices Co.',
            location: {
              city: 'Kochi',
              state: 'Kerala',
              country: 'India'
            },
            rating: 4.6,
            verified: true
          },
          specifications: {
            hsnCode: '0910',
            exportGrade: 'Organic',
            certifications: ['Organic Certified', 'FSSAI Approved']
          },
          availability: 2000,
          leadTime: '5-7 days',
          subsidyAvailable: true,
          approvedAt: '2025-01-13T12:30:00Z'
        },
        {
          id: 'ap4',
          name: 'Basmati Rice 1121',
          category: 'Grains',
          description: 'Premium long grain basmati rice for international export',
          price: 85,
          unit: 'kg',
          moq: 500,
          image: '/api/placeholder/300/400',
          supplier: {
            name: 'Punjab Grains Ltd',
            location: {
              city: 'Amritsar',
              state: 'Punjab',
              country: 'India'
            },
            rating: 4.4,
            verified: true
          },
          specifications: {
            hsnCode: '1006',
            exportGrade: 'A+',
            certifications: ['APEDA Certified', 'Export Quality']
          },
          availability: 10000,
          leadTime: '3-5 days',
          subsidyAvailable: true,
          approvedAt: '2025-01-12T10:15:00Z'
        },
        {
          id: 'ap5',
          name: 'Red Chili Powder',
          category: 'Spices',
          description: 'High quality red chili powder with rich color and aroma',
          price: 320,
          unit: 'kg',
          moq: 25,
          image: '/api/placeholder/300/400',
          supplier: {
            name: 'Andhra Spice Mills',
            location: {
              city: 'Guntur',
              state: 'Andhra Pradesh',
              country: 'India'
            },
            rating: 4.3,
            verified: true
          },
          specifications: {
            hsnCode: '0904',
            exportGrade: 'Premium',
            certifications: ['Spice Board Certified', 'Export Grade']
          },
          availability: 1500,
          leadTime: '7-10 days',
          subsidyAvailable: true,
          approvedAt: '2025-01-11T14:45:00Z'
        },
        {
          id: 'ap6',
          name: 'Coconut Oil Virgin',
          category: 'Oils',
          description: 'Cold-pressed virgin coconut oil for export markets',
          price: 180,
          unit: 'liter',
          moq: 50,
          image: '/api/placeholder/300/400',
          supplier: {
            name: 'Tropical Oils India',
            location: {
              city: 'Thrissur',
              state: 'Kerala',
              country: 'India'
            },
            rating: 4.7,
            verified: true
          },
          specifications: {
            hsnCode: '1513',
            exportGrade: 'Virgin',
            certifications: ['Organic Certified', 'Cold Pressed']
          },
          availability: 800,
          leadTime: '10-12 days',
          subsidyAvailable: true,
          approvedAt: '2025-01-10T09:20:00Z'
        }
      ]
      
      setProducts(mockProducts)
    } catch (error) {
      console.error('Failed to load products:', error)
    } finally {
      setLoading(false)
    }
  }

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.supplier.name.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesCategory = selectedCategory === 'all' || product.category.toLowerCase() === selectedCategory.toLowerCase()
    
    const matchesPrice = product.price >= priceRange.min && product.price <= priceRange.max
    
    return matchesSearch && matchesCategory && matchesPrice
  }).slice(0, limit)

  const categories = ['all', ...Array.from(new Set(products.map(p => p.category)))]

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, index) => (
          <div key={index} className="bg-white rounded-lg shadow-md p-6 animate-pulse">
            <div className="bg-gray-300 h-48 rounded-lg mb-4"></div>
            <div className="space-y-2">
              <div className="bg-gray-300 h-4 rounded"></div>
              <div className="bg-gray-300 h-3 rounded w-3/4"></div>
              <div className="bg-gray-300 h-3 rounded w-1/2"></div>
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      {showFilters && (
        <div className="bg-white rounded-lg shadow p-4 sm:p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Search */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Search Products</label>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search products, suppliers..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Category Filter */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Category</label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>
                    {cat === 'all' ? 'All Categories' : cat}
                  </option>
                ))}
              </select>
            </div>

            {/* Price Range */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Price Range (₹{priceRange.min} - ₹{priceRange.max})
              </label>
              <div className="flex space-x-2">
                <input
                  type="number"
                  value={priceRange.min}
                  onChange={(e) => setPriceRange(prev => ({ ...prev, min: Number(e.target.value) }))}
                  placeholder="Min"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
                <input
                  type="number"
                  value={priceRange.max}
                  onChange={(e) => setPriceRange(prev => ({ ...prev, max: Number(e.target.value) }))}
                  placeholder="Max"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProducts.map((product) => (
          <div key={product.id} className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow overflow-hidden">
            {/* Product Image */}
            <div className="relative h-48 bg-gray-200">
              <img
                src={product.image}
                alt={product.name}
                className="w-full h-full object-cover"
              />
              {product.subsidyAvailable && (
                <div className="absolute top-2 left-2 bg-green-500 text-white text-xs px-2 py-1 rounded-full">
                  Subsidy Available
                </div>
              )}
              <div className="absolute top-2 right-2 bg-white bg-opacity-90 text-gray-700 text-xs px-2 py-1 rounded-full">
                {product.category}
              </div>
            </div>

            {/* Product Details */}
            <div className="p-4">
              <h3 className="text-lg font-semibold text-gray-900 mb-2 truncate">
                {product.name}
              </h3>
              
              <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                {product.description}
              </p>

              {/* Supplier Info */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-1">
                  <MapPin className="w-3 h-3 text-gray-400" />
                  <span className="text-xs text-gray-600">
                    {product.supplier.location.city}, {product.supplier.location.state}
                  </span>
                </div>
                <div className="flex items-center space-x-1">
                  <Star className="w-3 h-3 text-yellow-400 fill-current" />
                  <span className="text-xs text-gray-600">{product.supplier.rating}</span>
                  {product.supplier.verified && (
                    <span className="text-xs text-green-600">✓</span>
                  )}
                </div>
              </div>

              {/* Pricing */}
              <div className="flex items-center justify-between mb-3">
                <div>
                  <span className="text-lg font-bold text-gray-900">
                    ₹{product.price}
                  </span>
                  <span className="text-sm text-gray-600">/{product.unit}</span>
                </div>
                <div className="text-right">
                  <div className="text-xs text-gray-500">MOQ</div>
                  <div className="text-sm font-medium text-gray-700">
                    {product.moq} {product.unit}s
                  </div>
                </div>
              </div>

              {/* Specifications */}
              <div className="mb-4 text-xs text-gray-600">
                <div className="flex justify-between">
                  <span>HSN: {product.specifications.hsnCode}</span>
                  <span>Grade: {product.specifications.exportGrade}</span>
                </div>
                <div className="flex justify-between mt-1">
                  <span>Available: {product.availability} {product.unit}s</span>
                  <span>Lead: {product.leadTime}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-2">
                <button className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center space-x-2 text-sm">
                  <ShoppingCart className="w-4 h-4" />
                  <span>Request Quote</span>
                </button>
                <button className="bg-gray-100 text-gray-700 py-2 px-3 rounded-lg hover:bg-gray-200 transition-colors">
                  <Eye className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* No Products Found */}
      {filteredProducts.length === 0 && !loading && (
        <div className="text-center py-12">
          <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
          <p className="text-gray-500">
            {searchTerm || selectedCategory !== 'all' 
              ? 'Try adjusting your filters to see more products.'
              : 'No approved products available at the moment.'
            }
          </p>
        </div>
      )}

      {/* Results Summary */}
      {!loading && filteredProducts.length > 0 && (
        <div className="text-center text-sm text-gray-600">
          Showing {filteredProducts.length} of {products.length} approved products
        </div>
      )}
    </div>
  )
}
