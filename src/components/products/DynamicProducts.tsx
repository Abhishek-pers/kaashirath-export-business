'use client'

import { useState, useEffect } from 'react'
import { Star, ShoppingBag } from 'lucide-react'
import { motion } from 'framer-motion'
import { useCart, cartHelpers, CartItem } from '../../contexts/CartContext'

interface Product {
  id: string
  name: string
  category: string
  basePrice: number
  finalPrice: number
  unit: string
  moq: number
  description: string
  hsnCode?: string
  exportGrade?: string
  subsidy?: number
  specifications?: string
  leadTime?: string
}

interface DynamicProductsProps {
  category?: string
  title?: string
  subtitle?: string
  limit?: number
}

// Category-specific themes matching the original beautiful designs
const categoryThemes = {
  textiles: {
    gradient: 'from-blue-600 via-indigo-600 to-purple-600',
    bgGradient: 'from-blue-50 to-indigo-50',
    cardGradient: 'from-blue-100 to-indigo-100',
    primaryColor: 'blue-600',
    accentColor: 'indigo-600',
    emoji: '🧵'
  },
  spices: {
    gradient: 'from-orange-600 via-red-600 to-red-700',
    bgGradient: 'from-orange-50 to-red-50',
    cardGradient: 'from-orange-100 to-red-100',
    primaryColor: 'orange-600',
    accentColor: 'red-600',
    emoji: '🌶️'
  },
  grains: {
    gradient: 'from-amber-600 via-yellow-600 to-orange-600',
    bgGradient: 'from-amber-50 to-yellow-50',
    cardGradient: 'from-amber-100 to-yellow-100',
    primaryColor: 'amber-600',
    accentColor: 'yellow-600',
    emoji: '🌾'
  },
  vegetables: {
    gradient: 'from-green-600 via-emerald-600 to-teal-600',
    bgGradient: 'from-green-50 to-emerald-50',
    cardGradient: 'from-green-100 to-emerald-100',
    primaryColor: 'green-600',
    accentColor: 'emerald-600',
    emoji: '🥬'
  },
  garments: {
    gradient: 'from-purple-600 via-pink-600 to-rose-600',
    bgGradient: 'from-purple-50 to-pink-50',
    cardGradient: 'from-purple-100 to-pink-100',
    primaryColor: 'purple-600',
    accentColor: 'pink-600',
    emoji: '👗'
  },
  handloom: {
    gradient: 'from-amber-700 via-orange-600 to-red-600',
    bgGradient: 'from-amber-50 to-orange-50',
    cardGradient: 'from-amber-100 to-orange-100',
    primaryColor: 'amber-700',
    accentColor: 'orange-600',
    emoji: '🧶'
  }
}

export default function DynamicProducts({ 
  category = 'all', 
  title = 'Our Products',
  subtitle = 'Government Subsidized Export Quality Products',
  limit = 12 
}: DynamicProductsProps) {
  const { dispatch } = useCart()
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedQuantities, setSelectedQuantities] = useState<{ [key: string]: number }>({})
  
  // Get theme for current category
  const theme = categoryThemes[category as keyof typeof categoryThemes] || categoryThemes.textiles

  useEffect(() => {
    fetchProducts()
  }, [category, limit])

  const fetchProducts = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (category !== 'all') params.append('category', category)
      if (limit) params.append('limit', limit.toString())

      const response = await fetch(`/api/products?${params}`)
      const data = await response.json()

      if (response.ok) {
        setProducts(data.products || [])
        setError(null)
      } else {
        setError(data.error || 'Failed to fetch products')
        setProducts(data.products || []) // Use fallback products if available
      }
    } catch (err) {
      setError('Network error occurred')
      console.error('Fetch products error:', err)
    } finally {
      setLoading(false)
    }
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(price)
  }

  const calculateSavings = (basePrice: number, finalPrice: number) => {
    return Math.round(((basePrice - finalPrice) / basePrice) * 100)
  }

  const handleQuantityChange = (productId: string, quantity: number) => {
    setSelectedQuantities(prev => ({
      ...prev,
      [productId]: quantity
    }))
  }

  const handleAddToCart = (product: Product) => {
    const quantity = selectedQuantities[product.id] || product.moq
    const cartItem: CartItem = {
      id: `excel-${product.id}`,
      name: product.name,
      category: product.category,
      price: product.finalPrice,
      unit: product.unit,
      quantity,
      minOrderQty: product.moq
    }
    cartHelpers.addItem(dispatch, cartItem)
    
    // Reset quantity after adding to cart
    setSelectedQuantities(prev => ({
      ...prev,
      [product.id]: product.moq
    }))
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="bg-white rounded-lg shadow-luxury overflow-hidden animate-pulse">
              <div className={`h-48 bg-gradient-to-br ${theme.cardGradient}`}></div>
              <div className="p-6">
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                <div className="h-8 bg-gray-200 rounded mb-4"></div>
                <div className="h-10 bg-gray-200 rounded"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (error && products.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-6xl mb-4">{theme.emoji}</div>
        <h3 className="text-2xl font-bold text-gray-700 mb-2">Unable to Load Products</h3>
        <p className="text-gray-600 mb-6">{error}</p>
        <button 
          onClick={fetchProducts}
          className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-all duration-300"
        >
          Try Again
        </button>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-6">
      {/* Products Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {products.map((product) => (
          <motion.div
            key={product.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="bg-white rounded-lg shadow-luxury hover:shadow-luxury-lg transition-all duration-300 overflow-hidden group"
          >
            {/* Product Image */}
            <div className={`h-48 bg-gradient-to-br ${theme.cardGradient} relative overflow-hidden`}>
              <div className="absolute inset-0 bg-white/30"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-6xl">{theme.emoji}</span>
              </div>
              <div className="absolute top-3 right-3 bg-green-500 text-white px-2 py-1 text-sm font-semibold rounded">
                {product.subsidy ? `${calculateSavings(product.basePrice, product.finalPrice)}% OFF` : 'EXPORT GRADE'}
              </div>
            </div>

            {/* Product Info */}
            <div className="p-6">
              <h3 className="text-xl font-serif font-bold mb-2 text-gray-800">
                {product.name}
              </h3>
              <p className="text-gray-600 opacity-70 mb-4 text-sm leading-relaxed">
                {product.description}
              </p>

              {/* Specifications */}
              {product.specifications && (
                <div className="mb-4 p-3 bg-orange-50 rounded border-l-4 border-orange-400">
                  <p className="text-sm text-gray-800">
                    <strong>Specs:</strong> {product.specifications}
                  </p>
                </div>
              )}

              {/* Pricing */}
              <div className="border-t border-gray-200 pt-4">
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <p className="text-2xl font-bold text-orange-600">
                      {formatPrice(product.finalPrice)}
                    </p>
                    <p className="text-sm text-gray-600">per {product.unit}</p>
                    {product.basePrice > product.finalPrice && (
                      <div className="flex items-center space-x-2 mt-1">
                        <p className="text-sm text-gray-400 line-through">
                          {formatPrice(product.basePrice)}
                        </p>
                        <span className="text-sm text-green-600 font-medium">Govt. Subsidy Applied</span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center text-yellow-500">
                    <Star className="w-4 h-4 fill-current" />
                    <Star className="w-4 h-4 fill-current" />
                    <Star className="w-4 h-4 fill-current" />
                    <Star className="w-4 h-4 fill-current" />
                    <Star className="w-4 h-4 fill-current" />
                  </div>
                </div>

                {/* Additional Info */}
                <div className="space-y-2 text-sm text-gray-600 mb-4">
                  <div className="flex justify-between">
                    <span>MOQ:</span>
                    <span className="font-medium">{product.moq.toLocaleString()} {product.unit}</span>
                  </div>
                  {product.hsnCode && (
                    <div className="flex justify-between">
                      <span>HSN Code:</span>
                      <span className="font-medium">{product.hsnCode}</span>
                    </div>
                  )}
                  {product.exportGrade && (
                    <div className="flex justify-between">
                      <span>Grade:</span>
                      <span className="font-medium text-green-600">{product.exportGrade}</span>
                    </div>
                  )}
                  {product.leadTime && (
                    <div className="flex justify-between">
                      <span>Lead Time:</span>
                      <span className="font-medium">{product.leadTime}</span>
                    </div>
                  )}
                </div>

                {/* Quantity Selector */}
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Quantity ({product.unit})
                  </label>
                  <input
                    type="number"
                    min={product.moq}
                    step="1"
                    value={selectedQuantities[product.id] || product.moq}
                    onChange={(e) => handleQuantityChange(product.id, parseInt(e.target.value) || product.moq)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Minimum order: {product.moq.toLocaleString()} {product.unit}
                  </p>
                </div>

                {/* Add to Cart Button */}
                <button
                  onClick={() => handleAddToCart(product)}
                  className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 flex items-center justify-center space-x-2 transform hover:scale-105"
                >
                  <ShoppingBag className="w-4 h-4" />
                  <span>Add to Cart</span>
                </button>

                {/* Total Price Display */}
                <p className="text-center text-sm text-gray-600 mt-2">
                  Total: {formatPrice((selectedQuantities[product.id] || product.moq) * product.finalPrice)}
                </p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* No Products Message */}
      {products.length === 0 && !loading && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">{theme.emoji}</div>
          <h3 className="text-2xl font-bold text-gray-700 mb-2">No Products Found</h3>
          <p className="text-gray-600 mb-6">No products available for the selected category yet.</p>
          <p className="text-sm text-gray-500">
            Upload products via the admin panel at{' '}
            <a href="/admin/products" className="text-blue-600 hover:underline">
              /admin/products
            </a>{' '}
            to see them here.
          </p>
        </div>
      )}

      {/* Error Banner */}
      {error && products.length > 0 && (
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mt-8 rounded-lg">
          <div className="flex">
            <div className="ml-3">
              <p className="text-sm text-yellow-700">
                ⚠️ {error} - Showing available products.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
