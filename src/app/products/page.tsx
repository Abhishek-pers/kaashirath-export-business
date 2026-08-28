'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import Link from 'next/link'
import { ArrowRight, Eye, Package, ShoppingCart, Search, Plus, Minus, Tag } from 'lucide-react'
import { useCart, cartHelpers, CartItem } from '../../contexts/CartContext'
import DynamicProducts from '../../components/products/DynamicProducts'
import ApprovedProductCards from '../../components/products/ApprovedProductCards'
import PromotionsBanner from '../../components/products/PromotionsBanner'
import SecurityMonitor from '../../components/security/SecurityMonitor'
import { sanitizeSearchTerm, detectThreats } from '../../lib/security'

interface ActivePromotion {
  id: string
  category: string
  discountPercent: number
  label: string
  description: string
  badge: string
  badgeColor: string
}

export default function ProductsPage() {
  const { dispatch } = useCart()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [quantities, setQuantities] = useState<{ [key: string]: number }>({})
  const [promotions, setPromotions] = useState<ActivePromotion[]>([])

  // Fetch active promotions from BCG strategy engine
  useEffect(() => {
    async function fetchPromotions() {
      try {
        const res = await fetch('/api/promotions')
        const data = await res.json()
        if (data.success && data.promotions?.length > 0) {
          setPromotions(data.promotions)
        }
      } catch {}
    }
    fetchPromotions()
  }, [])

  // Helper: get promotion for a category
  const getPromotion = useCallback((category: string): ActivePromotion | undefined => {
    return promotions.find(p => p.category.toLowerCase() === category.toLowerCase())
  }, [promotions])

  // Helper: compute discounted price
  const getDiscountedPrice = useCallback((price: number, category: string): { original: number; discounted: number; hasDiscount: boolean; percent: number } => {
    const promo = getPromotion(category)
    if (promo) {
      return {
        original: price,
        discounted: Math.round(price * (1 - promo.discountPercent / 100)),
        hasDiscount: true,
        percent: promo.discountPercent,
      }
    }
    return { original: price, discounted: price, hasDiscount: false, percent: 0 }
  }, [getPromotion])

  // Secure search handler with input validation
  const handleSearchChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value
    
    // Sanitize the search term
    const sanitizedTerm = sanitizeSearchTerm(rawValue)
    
    // Check for security threats
    const { isSecure, threats } = detectThreats(sanitizedTerm)
    
    if (!isSecure) {
      console.warn('Suspicious search detected:', threats)
      return // Block suspicious searches
    }
    
    setSearchTerm(sanitizedTerm)
  }, [])

  // Secure quantity validation
  const validateQuantity = useCallback((quantity: number, minQty: number): number => {
    // Prevent negative quantities and unrealistic values
    if (quantity < minQty) return minQty
    if (quantity > 1000000) return 1000000 // Max reasonable quantity
    return Math.floor(quantity) // Ensure integer
  }, [])

  const categories = [
    {
      id: 'textiles',
      name: 'Textiles',
      description: 'Premium fabrics including cotton, silk, chiffon, and blended materials',
      image: '/api/placeholder/400/300',
      href: '/products/textiles',
      productCount: '150+ Products',
      highlight: 'Cotton Fabrics, Silk Fabrics, Chiffon & Georgette'
    },
    {
      id: 'garments',
      name: 'Garments',
      description: 'Ready-to-wear clothing including sarees, kurtas, and export-quality garments',
      image: '/api/placeholder/400/300',
      href: '/products/garments',
      productCount: '200+ Products',
      highlight: 'Sarees, Kurtas, Salwar Suits, Export Garments'
    },
    {
      id: 'handloom',
      name: 'Handloom',
      description: 'Authentic handwoven products preserving traditional Indian craftsmanship',
      image: '/api/placeholder/400/300',
      href: '/products/handloom',
      productCount: '80+ Products',
      highlight: 'Banarasi Sarees, Carpets, Traditional Shawls'
    },
    {
      id: 'spices',
      name: 'Spices & Flavours',
      description: 'Premium quality spices sourced directly from Indian farms',
      image: '/api/placeholder/400/300',
      href: '/products/spices',
      productCount: '50+ Products',
      highlight: 'Turmeric, Cardamom, Cumin, Red Chili, Garam Masala'
    },
    {
      id: 'vegetables',
      name: 'Fresh Vegetables',
      description: 'Fresh produce with cold chain logistics for international export',
      image: '/api/placeholder/400/300',
      href: '/products/vegetables',
      productCount: '30+ Products',
      highlight: 'Onions, Potatoes, Tomatoes, Okra, Bitter Gourd'
    },
    {
      id: 'grains',
      name: 'Grains & Cereals (अनाज)',
      description: 'Traditional Indian grains and cereals with premium quality',
      image: '/api/placeholder/400/300',
      href: '/products/grains',
      productCount: '25+ Products',
      highlight: 'Basmati Rice, Wheat, Lentils, Millet, Quinoa'
    }
  ]

  const featuredProducts = [
    {
      id: 1,
      name: 'Pure Cotton Block Print Fabric',
      category: 'Textiles',
      price: 800,
      unit: 'meter',
      minOrderQty: 100,
      moq: '100 meters',
      image: '/api/placeholder/300/400',
      description: 'Hand-block printed cotton fabric with traditional motifs'
    },
    {
      id: 2,
      name: 'Banarasi Silk Saree - Gold Zari',
      category: 'Handloom',
      price: 8500,
      unit: 'piece',
      minOrderQty: 10,
      moq: '10 pieces',
      image: '/api/placeholder/300/400',
      description: 'Authentic Banarasi saree with intricate gold zari work'
    },
    {
      id: 3,
      name: 'Traditional Kurta Sets',
      category: 'Garments',
      price: 2500,
      unit: 'piece',
      minOrderQty: 25,
      moq: '25 pieces',
      image: '/api/placeholder/300/400',
      description: 'Premium cotton kurta sets with hand-embroidered designs'
    },
    {
      id: 4,
      name: 'Premium Turmeric Powder',
      category: 'Spices',
      price: 850,
      unit: 'kg',
      minOrderQty: 50,
      moq: '50 kg',
      image: '/api/placeholder/300/400',
      description: 'High-quality turmeric powder with rich color and aroma'
    },
    {
      id: 5,
      name: 'Fresh Red Onions',
      category: 'Vegetables',
      price: 180,
      unit: 'kg',
      minOrderQty: 500,
      moq: '500 kg',
      image: '/api/placeholder/300/400',
      description: 'Export-quality red onions with extended shelf life'
    },
    {
      id: 6,
      name: 'Premium Basmati Rice',
      category: 'Grains',
      price: 1200,
      unit: 'kg',
      minOrderQty: 100,
      moq: '100 kg',
      image: '/api/placeholder/300/400',
      description: 'Aged basmati rice with exceptional aroma and texture'
    },
    {
      id: 7,
      name: 'Cardamom Premium Green',
      category: 'Spices',
      price: 1850,
      unit: 'kg',
      minOrderQty: 25,
      moq: '25 kg',
      image: '/api/placeholder/300/400',
      description: 'Premium green cardamom with rich aroma and flavor'
    },
    {
      id: 8,
      name: 'Fresh Tomatoes',
      category: 'Vegetables',
      price: 120,
      unit: 'kg',
      minOrderQty: 300,
      moq: '300 kg',
      image: '/api/placeholder/300/400',
      description: 'Fresh, firm tomatoes perfect for export markets'
    },
    {
      id: 9,
      name: 'Designer Ethnic Lehenga',
      category: 'Garments',
      price: 6500,
      unit: 'set',
      minOrderQty: 20,
      moq: '20 sets',
      image: '/api/placeholder/300/400',
      description: 'Bridal and festive lehenga sets with intricate embroidery'
    },
    {
      id: 10,
      name: 'Organic Wheat',
      category: 'Grains',
      price: 450,
      unit: 'kg',
      minOrderQty: 200,
      moq: '200 kg',
      image: '/api/placeholder/300/400',
      description: 'Organic wheat grains with high protein content'
    },
    {
      id: 11,
      name: 'Silk Fabric Premium',
      category: 'Textiles',
      price: 1500,
      unit: 'meter',
      minOrderQty: 50,
      moq: '50 meters',
      image: '/api/placeholder/300/400',
      description: 'Pure silk fabric with lustrous finish and smooth texture'
    },
    {
      id: 12,
      name: 'Traditional Pashmina Shawl',
      category: 'Handloom',
      price: 4200,
      unit: 'piece',
      minOrderQty: 15,
      moq: '15 pieces',
      image: '/api/placeholder/300/400',
      description: 'Handwoven pashmina shawls with traditional Kashmiri patterns'
    }
  ]

  // Filter products based on search and category with enhanced security
  const filteredProducts = useMemo(() => {
    return featuredProducts.filter(product => {
      // Use sanitized search term for filtering
      const safeTerm = sanitizeSearchTerm(searchTerm)
      
      const matchesSearch = safeTerm === '' || 
        product.name.toLowerCase().includes(safeTerm.toLowerCase()) ||
        product.description.toLowerCase().includes(safeTerm.toLowerCase()) ||
        product.category.toLowerCase().includes(safeTerm.toLowerCase())
        
      const matchesCategory = selectedCategory === 'all' || 
        product.category.toLowerCase() === selectedCategory.toLowerCase()
        
      return matchesSearch && matchesCategory
    })
  }, [searchTerm, selectedCategory, featuredProducts])

  const handleQuantityChange = (productId: number, newQuantity: number) => {
    const product = featuredProducts.find(p => p.id === productId)
    if (product) {
      const validatedQuantity = validateQuantity(newQuantity, product.minOrderQty)
      setQuantities(prev => ({
        ...prev,
        [productId]: validatedQuantity
      }))
    }
  }

  const handleAddToCart = (product: typeof featuredProducts[0]) => {
    const quantity = quantities[product.id] || product.minOrderQty
    const pricing = getDiscountedPrice(product.price, product.category)
    const cartItem: CartItem = {
      id: `featured-${product.id}`,
      name: product.name,
      category: product.category,
      price: pricing.discounted,
      unit: product.unit,
      quantity,
      minOrderQty: product.minOrderQty
    }
    cartHelpers.addItem(dispatch, cartItem)
    
    // Reset quantity after adding to cart
    setQuantities(prev => ({
      ...prev,
      [product.id]: product.minOrderQty
    }))
  }

  return (
    <div className="min-h-screen">
      {/* Security monitoring (invisible) */}
      <SecurityMonitor />

      {/* Live Promotions Banner (from BCG strategies) */}
      <PromotionsBanner />
      
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-primary-600 to-primary-700 text-white section-padding">
        <div className="container-max">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6 font-serif">
              Our Products
            </h1>
            <div className="w-20 h-1 bg-heritage-gold rounded-full mx-auto mb-6"></div>
            <p className="text-xl text-primary-100 leading-relaxed">
              Discover our comprehensive collection of textiles, garments, handloom products, 
              premium spices, fresh vegetables, and quality grains - all crafted and sourced 
              from the finest producers in Uttar Pradesh
            </p>
          </div>
        </div>
      </section>

      {/* Search and Filter Section */}
      <section className="py-8 bg-gray-50 border-b">
        <div className="container-max">
          <div className="max-w-4xl mx-auto">
            <div className="flex flex-col lg:flex-row gap-4 items-center">
              {/* Search Bar */}
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search products, categories, or descriptions..."
                  value={searchTerm}
                  onChange={handleSearchChange}
                  maxLength={100}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-600 focus:border-transparent transition-all"
                />
              </div>
              
              {/* Category Filter */}
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setSelectedCategory('all')}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    selectedCategory === 'all'
                      ? 'bg-heritage-burgundy text-white'
                      : 'bg-white text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  All Products
                </button>
                {categories.map((category) => (
                  <button
                    key={category.id}
                    onClick={() => setSelectedCategory(category.name)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                      selectedCategory === category.name
                        ? 'bg-heritage-burgundy text-white'
                        : 'bg-white text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    {category.name}
                  </button>
                ))}
              </div>
            </div>
            
            {/* Search Results Count */}
            <div className="mt-4 text-center">
              <p className="text-gray-600">
                {searchTerm || selectedCategory !== 'all' ? (
                  <>
                    Showing <span className="font-bold text-heritage-burgundy">{filteredProducts.length}</span> products
                    {searchTerm && (
                      <> for "<span className="font-medium">{searchTerm}</span>"</>
                    )}
                    {selectedCategory !== 'all' && (
                      <> in <span className="font-medium">{selectedCategory}</span></>
                    )}
                  </>
                ) : (
                  <>Total <span className="font-bold text-heritage-burgundy">{featuredProducts.length}</span> products available</>
                )}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Product Categories */}
      <section className="section-padding bg-white">
        <div className="container-max">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 font-serif">
              Product Categories
            </h2>
            <div className="w-20 h-1 heritage-gradient rounded-full mx-auto mb-4"></div>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Explore our six main categories, spanning from traditional textiles to fresh produce - 
              each representing excellence in Indian craftsmanship and agriculture
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {categories.map((category) => (
              <div key={category.id} className="group bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300">
                <div className="relative overflow-hidden">
                  <div className="aspect-[4/3] bg-gradient-to-br from-primary-100 to-primary-200 flex items-center justify-center">
                    <div className="text-center p-8">
                      <div className="w-20 h-20 heritage-gradient rounded-full flex items-center justify-center mx-auto mb-4">
                        <Package className="w-10 h-10 text-white" />
                      </div>
                      <h3 className="text-xl font-semibold text-gray-800">{category.name}</h3>
                    </div>
                  </div>
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-300"></div>
                  <div className="absolute top-4 right-4 flex flex-col items-end gap-2">
                    <span className="bg-heritage-gold text-white text-sm font-semibold px-3 py-1 rounded-full">
                      {category.productCount}
                    </span>
                    {getPromotion(category.id) && (
                      <span className="bg-red-500 text-white text-xs font-bold px-2.5 py-1 rounded-full animate-pulse flex items-center gap-1">
                        <Tag className="w-3 h-3" />
                        {getPromotion(category.id)!.discountPercent}% OFF
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{category.name}</h3>
                  <p className="text-gray-600 mb-4">{category.description}</p>
                  
                  <div className="bg-gray-50 p-3 rounded-lg mb-4">
                    <p className="text-sm text-gray-700">
                      <span className="font-medium">Featured:</span> {category.highlight}
                    </p>
                  </div>

                  <Link 
                    href={category.href}
                    className="btn-primary w-full inline-flex items-center justify-center space-x-2"
                  >
                    <span>Explore {category.name}</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="section-padding bg-white">
        <div className="container-max">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 font-serif">
              {searchTerm || selectedCategory !== 'all' ? 'Search Results' : 'Featured Products'}
            </h2>
            <div className="w-20 h-1 heritage-gradient rounded-full mx-auto mb-4"></div>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              {searchTerm || selectedCategory !== 'all' 
                ? 'Products matching your search criteria'
                : 'Hand-picked premium products from across our categories'
              }
            </p>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="text-center py-12">
              <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-600 mb-2">No products found</h3>
              <p className="text-gray-500 mb-4">
                Try adjusting your search terms or selecting a different category
              </p>
              <button
                onClick={() => {
                  setSearchTerm('')
                  setSelectedCategory('all')
                }}
                className="text-heritage-burgundy hover:text-heritage-brown font-medium"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProducts.map((product) => {
                const currentQuantity = quantities[product.id] || product.minOrderQty
                return (
                  <div key={product.id} className="bg-white rounded-lg shadow-lg overflow-hidden group hover:shadow-xl transition-all duration-300 border">
                    <div className="relative overflow-hidden">
                      <div className="aspect-[3/4] bg-gradient-to-br from-primary-100 to-primary-200 flex items-center justify-center">
                        <div className="text-center p-4">
                          <div className="w-12 h-12 heritage-gradient rounded-full flex items-center justify-center mx-auto mb-2">
                            <span className="text-white font-bold">{product.category.charAt(0)}</span>
                          </div>
                          <p className="text-sm text-gray-600">{product.category}</p>
                        </div>
                      </div>
                      
                      <div className="absolute top-3 left-3 flex items-center gap-1.5">
                        <span className="bg-heritage-gold text-white text-xs font-semibold px-2 py-1 rounded-full">
                          {product.category}
                        </span>
                        {getDiscountedPrice(product.price, product.category).hasDiscount && (
                          <span className="bg-red-500 text-white text-[10px] font-bold px-2 py-1 rounded-full animate-pulse">
                            {getDiscountedPrice(product.price, product.category).percent}% OFF
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="p-4">
                      <h3 className="font-semibold text-gray-900 mb-2 text-sm">{product.name}</h3>
                      <p className="text-gray-600 text-xs mb-3 line-clamp-2">{product.description}</p>
                      
                      <div className="space-y-2 mb-4">
                        {(() => {
                          const pricing = getDiscountedPrice(product.price, product.category)
                          return (
                            <div className="flex justify-between items-center">
                              {pricing.hasDiscount ? (
                                <div>
                                  <span className="font-bold text-heritage-burgundy text-lg">
                                    ₹{pricing.discounted.toLocaleString()} / {product.unit}
                                  </span>
                                  <span className="text-xs text-gray-400 line-through ml-1.5">
                                    ₹{pricing.original.toLocaleString()}
                                  </span>
                                </div>
                              ) : (
                                <span className="font-bold text-heritage-burgundy text-lg">
                                  ₹{product.price.toLocaleString()} / {product.unit}
                                </span>
                              )}
                            </div>
                          )
                        })()}
                        <div className="flex justify-between items-center text-xs text-gray-500">
                          <span>MOQ: {product.moq}</span>
                          <span>Min: {product.minOrderQty} {product.unit}</span>
                        </div>
                      </div>

                      {/* Quantity Selector */}
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs font-medium">Quantity:</span>
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleQuantityChange(product.id, currentQuantity - (product.category === 'Vegetables' ? 50 : product.category === 'Spices' ? 5 : 10))}
                            disabled={currentQuantity <= product.minOrderQty}
                            className="w-6 h-6 rounded-full bg-heritage-burgundy text-white hover:bg-heritage-brown disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center text-xs"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="font-medium min-w-[3rem] text-center text-xs">
                            {currentQuantity}
                          </span>
                          <button
                            onClick={() => handleQuantityChange(product.id, currentQuantity + (product.category === 'Vegetables' ? 50 : product.category === 'Spices' ? 5 : 10))}
                            className="w-6 h-6 rounded-full bg-heritage-burgundy text-white hover:bg-heritage-brown flex items-center justify-center text-xs"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <button
                          onClick={() => handleAddToCart(product)}
                          className="w-full bg-heritage-burgundy hover:bg-heritage-brown text-white font-bold py-2 px-3 rounded-lg transition-colors text-xs flex items-center justify-center space-x-1"
                        >
                          <ShoppingCart className="w-3 h-3" />
                          <span>Add ₹{(getDiscountedPrice(product.price, product.category).discounted * currentQuantity).toLocaleString()}</span>
                        </button>
                        <button className="w-full border border-gray-300 hover:border-heritage-burgundy text-gray-700 hover:text-heritage-burgundy font-medium py-2 px-3 rounded-lg transition-colors text-xs flex items-center justify-center space-x-1">
                          <Eye className="w-3 h-3" />
                          <span>View Details</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </section>

      {/* Excel Uploaded Products */}
      <section className="section-padding bg-gray-50">
        <div className="container-max">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 font-serif">
              Available Products
            </h2>
            <div className="w-20 h-1 heritage-gradient rounded-full mx-auto mb-4"></div>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Explore our complete product catalog with Excel uploaded inventory
            </p>
          </div>
          
          {/* Show Approved Products */}
          <ApprovedProductCards 
            category={selectedCategory === 'all' ? undefined : selectedCategory}
            showFilters={true}
          />
        </div>
      </section>

      {/* CTA Section */}
      <section className="section-padding bg-gradient-to-r from-primary-600 to-primary-700 text-white">
        <div className="container-max text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6 font-serif">
            Ready to Place an Order?
          </h2>
          <p className="text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
            Contact us today for custom quotes, samples, or bulk orders. 
            Our team is ready to help you find the perfect products for your needs.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/contact" className="bg-white text-primary-600 hover:bg-primary-50 font-semibold py-3 px-8 rounded-lg transition-colors">
              Get Quote Now
            </Link>
            <Link href="/government-subsidy" className="border-2 border-white text-white hover:bg-white hover:text-primary-600 font-semibold py-3 px-8 rounded-lg transition-colors">
              Learn About Subsidies
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
