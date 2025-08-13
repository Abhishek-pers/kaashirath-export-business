'use client'

import { useState } from 'react'
import { Plus, Minus, Star, Award, Truck, Shield } from 'lucide-react'
import { useCart, cartHelpers, CartItem } from '../../../contexts/CartContext'

export default function GarmentsPage() {
  const { dispatch } = useCart()

  // Garment products data
  const garments = [
    {
      id: 'gar001',
      name: 'Traditional Kurta Sets',
      category: 'Garments',
      price: 2500,
      unit: 'piece',
      minOrderQty: 50,
      image: '/api/placeholder/300/300',
      description: 'Premium cotton and silk kurta sets for men and women',
      specifications: ['100% Pure Cotton/Silk', 'Hand-embroidered designs', 'Traditional patterns', 'Machine washable'],
      shelfLife: 'Durable fabric',
      origin: 'Uttar Pradesh, India'
    },
    {
      id: 'gar002',
      name: 'Designer Sarees',
      category: 'Garments',
      price: 4500,
      unit: 'piece',
      minOrderQty: 25,
      image: '/api/placeholder/300/300',
      description: 'Exquisite handwoven sarees with traditional motifs',
      specifications: ['Banarasi silk', 'Gold zari work', 'Traditional weaving', '6.5 meter length'],
      shelfLife: 'Lifetime durability',
      origin: 'Varanasi, UP'
    },
    {
      id: 'gar003',
      name: 'Cotton Dress Shirts',
      category: 'Garments',
      price: 1800,
      unit: 'piece',
      minOrderQty: 100,
      image: '/api/placeholder/300/300',
      description: 'Professional cotton dress shirts for corporate wear',
      specifications: ['100% Cotton', 'Wrinkle-resistant', 'Formal cut', 'Multiple sizes'],
      shelfLife: 'Long-lasting fabric',
      origin: 'Kanpur, UP'
    },
    {
      id: 'gar004',
      name: 'Ethnic Lehenga Sets',
      category: 'Garments',
      price: 6500,
      unit: 'set',
      minOrderQty: 20,
      image: '/api/placeholder/300/300',
      description: 'Bridal and festive lehenga sets with intricate work',
      specifications: ['Heavy embroidery', 'Premium fabrics', 'Complete set with dupatta', 'Custom fitting available'],
      shelfLife: 'Premium quality',
      origin: 'Lucknow, UP'
    },
    {
      id: 'gar005',
      name: 'Denim Jeans Collection',
      category: 'Garments',
      price: 2200,
      unit: 'piece',
      minOrderQty: 75,
      image: '/api/placeholder/300/300',
      description: 'Premium denim jeans with modern cuts and fits',
      specifications: ['100% Cotton denim', 'Multiple washes', 'Slim/Regular fit', 'Reinforced stitching'],
      shelfLife: 'Durable construction',
      origin: 'Agra, UP'
    },
    {
      id: 'gar006',
      name: 'Kids Ethnic Wear',
      category: 'Garments',
      price: 1500,
      unit: 'piece',
      minOrderQty: 100,
      image: '/api/placeholder/300/300',
      description: 'Comfortable and colorful ethnic wear for children',
      specifications: ['Soft cotton fabric', 'Bright colors', 'Easy to wear', 'Age 2-12 years'],
      shelfLife: 'Child-safe materials',
      origin: 'Firozabad, UP'
    },
    {
      id: 'gar007',
      name: 'Women\'s Formal Blazers',
      category: 'Garments',
      price: 3500,
      unit: 'piece',
      minOrderQty: 40,
      image: '/api/placeholder/300/300',
      description: 'Professional blazers for corporate and formal wear',
      specifications: ['Poly-cotton blend', 'Tailored fit', 'Multiple colors', 'Professional styling'],
      shelfLife: 'Wrinkle-resistant',
      origin: 'Ghaziabad, UP'
    },
    {
      id: 'gar008',
      name: 'Traditional Shawls',
      category: 'Garments',
      price: 3200,
      unit: 'piece',
      minOrderQty: 30,
      image: '/api/placeholder/300/300',
      description: 'Handwoven shawls with traditional patterns and designs',
      specifications: ['Pure wool/Pashmina', 'Hand-embroidered', 'Traditional designs', 'Warm and comfortable'],
      shelfLife: 'Long-lasting warmth',
      origin: 'Moradabad, UP'
    }
  ]

  const [quantities, setQuantities] = useState<{ [key: string]: number }>({})

  const handleQuantityChange = (productId: string, newQuantity: number) => {
    const product = garments.find(g => g.id === productId)
    if (product && newQuantity >= product.minOrderQty) {
      setQuantities(prev => ({
        ...prev,
        [productId]: newQuantity
      }))
    }
  }

  const handleAddToCart = (product: typeof garments[0]) => {
    const quantity = quantities[product.id] || product.minOrderQty
    const cartItem: CartItem = {
      id: product.id,
      name: product.name,
      category: product.category,
      price: product.price,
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
    <div className="min-h-screen bg-secondary-50">
      {/* Hero Section */}
      <section className="bg-heritage-gradient text-white py-16">
        <div className="container-max px-4">
          <div className="text-center">
            <h1 className="text-4xl lg:text-5xl font-serif font-bold mb-6">
              Premium Garments Collection
            </h1>
            <p className="text-xl lg:text-2xl mb-8 text-blue-100">
              Traditional and modern garments crafted with excellence
            </p>
            <div className="flex flex-wrap justify-center gap-6 text-sm">
              <div className="flex items-center space-x-2">
                <Award className="w-5 h-5" />
                <span>Premium Quality Fabrics</span>
              </div>
              <div className="flex items-center space-x-2">
                <Shield className="w-5 h-5" />
                <span>Quality Assured</span>
              </div>
              <div className="flex items-center space-x-2">
                <Truck className="w-5 h-5" />
                <span>Worldwide Shipping</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="section-padding">
        <div className="container-max px-4">
          {/* Section Header */}
          <div className="text-center mb-12">
            <h2 className="text-3xl font-serif font-bold text-secondary-900 mb-4">
              Export-Quality Garments from Uttar Pradesh
            </h2>
            <p className="text-lg text-secondary-600 max-w-3xl mx-auto">
              From traditional ethnic wear to modern fashion, our garment collection represents 
              the finest craftsmanship and textile heritage of Uttar Pradesh. Each piece is 
              carefully designed and manufactured to meet international quality standards.
            </p>
          </div>

          {/* Products Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-16">
            {garments.map((product) => {
              const currentQuantity = quantities[product.id] || product.minOrderQty
              return (
                <div key={product.id} className="bg-white rounded-lg shadow-sharp hover:shadow-sharp-lg transition-shadow duration-300">
                  <div className="aspect-square bg-gray-100 rounded-t-lg flex items-center justify-center">
                    <div className="text-center text-gray-400">
                      <div className="w-16 h-16 mx-auto mb-2 bg-gray-200 rounded"></div>
                      <p className="text-sm">Product Image</p>
                    </div>
                  </div>
                  
                  <div className="p-6">
                    <h3 className="text-lg font-serif font-bold text-secondary-900 mb-2">
                      {product.name}
                    </h3>
                    <p className="text-sm text-secondary-600 mb-3">
                      {product.description}
                    </p>
                    
                    <div className="space-y-2 mb-4">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-secondary-600">Price:</span>
                        <span className="font-bold text-lg text-heritage-burgundy">
                          ₹{product.price.toLocaleString()} / {product.unit}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-secondary-600">MOQ:</span>
                        <span className="text-sm font-medium">
                          {product.minOrderQty} {product.unit}
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-secondary-600">Origin:</span>
                        <span className="text-sm">{product.origin}</span>
                      </div>
                    </div>

                    {/* Specifications */}
                    <div className="mb-4">
                      <h4 className="text-sm font-semibold text-secondary-800 mb-2">Key Features:</h4>
                      <ul className="text-xs text-secondary-600 space-y-1">
                        {product.specifications.slice(0, 2).map((spec, index) => (
                          <li key={index} className="flex items-center space-x-1">
                            <Star className="w-3 h-3 text-heritage-gold" />
                            <span>{spec}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Quantity Selector */}
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm font-medium">Quantity:</span>
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleQuantityChange(product.id, currentQuantity - 10)}
                          disabled={currentQuantity <= product.minOrderQty}
                          className="w-8 h-8 rounded-full bg-heritage-burgundy text-white hover:bg-heritage-brown disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="font-medium min-w-[4rem] text-center">
                          {currentQuantity}
                        </span>
                        <button
                          onClick={() => handleQuantityChange(product.id, currentQuantity + 10)}
                          className="w-8 h-8 rounded-full bg-heritage-burgundy text-white hover:bg-heritage-brown flex items-center justify-center"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <button
                      onClick={() => handleAddToCart(product)}
                      className="w-full bg-heritage-burgundy hover:bg-heritage-brown text-white font-bold py-2 px-4 rounded-lg transition-colors"
                    >
                      Add to Cart - ₹{(product.price * currentQuantity).toLocaleString()}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Benefits Section */}
          <div className="bg-white rounded-lg shadow-sharp p-8">
            <h3 className="text-2xl font-serif font-bold text-secondary-900 mb-6 text-center">
              Why Choose Our Garments?
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="w-16 h-16 bg-heritage-burgundy rounded-full flex items-center justify-center mx-auto mb-4">
                  <Award className="w-8 h-8 text-white" />
                </div>
                <h4 className="font-bold text-secondary-900 mb-2">Premium Quality</h4>
                <p className="text-sm text-secondary-600">
                  High-grade fabrics and superior craftsmanship in every piece
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-heritage-burgundy rounded-full flex items-center justify-center mx-auto mb-4">
                  <Shield className="w-8 h-8 text-white" />
                </div>
                <h4 className="font-bold text-secondary-900 mb-2">Quality Assurance</h4>
                <p className="text-sm text-secondary-600">
                  Rigorous quality checks and international standards compliance
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-heritage-burgundy rounded-full flex items-center justify-center mx-auto mb-4">
                  <Truck className="w-8 h-8 text-white" />
                </div>
                <h4 className="font-bold text-secondary-900 mb-2">Global Shipping</h4>
                <p className="text-sm text-secondary-600">
                  Worldwide delivery with secure packaging and tracking
                </p>
              </div>
              <div className="text-center">
                <div className="w-16 h-16 bg-heritage-burgundy rounded-full flex items-center justify-center mx-auto mb-4">
                  <Star className="w-8 h-8 text-white" />
                </div>
                <h4 className="font-bold text-secondary-900 mb-2">Custom Orders</h4>
                <p className="text-sm text-secondary-600">
                  Customization available for bulk orders and special requirements
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
