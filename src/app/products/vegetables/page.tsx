'use client'

import { useState } from 'react'
import { useCart, cartHelpers, CartItem } from '../../../contexts/CartContext'
import { Plus, ShoppingBag, Star, Truck } from 'lucide-react'

// Sample vegetables data
const vegetablesData = [
  {
    id: 'onions-red',
    name: 'Fresh Red Onions (प्याज)',
    category: 'Fresh Vegetables',
    price: 25,
    unit: 'kg',
    minOrderQty: 500,
    image: '/images/products/onions.jpg',
    specifications: 'Size: 50-80mm, Moisture: 85%, Storage: 6 months',
    description: 'Premium quality red onions with excellent storage life',
    shelfLife: '6 months'
  },
  {
    id: 'potatoes-fresh',
    name: 'Fresh Potatoes (आलू)',
    category: 'Fresh Vegetables',
    price: 18,
    unit: 'kg',
    minOrderQty: 1000,
    image: '/images/products/potatoes.jpg',
    specifications: 'Size: 45-75mm, Dry matter: 18-22%, Grade A',
    description: 'High-quality potatoes suitable for export markets',
    shelfLife: '8 months'
  },
  {
    id: 'tomatoes-fresh',
    name: 'Fresh Tomatoes (टमाटर)',
    category: 'Fresh Vegetables',
    price: 35,
    unit: 'kg',
    minOrderQty: 300,
    image: '/images/products/tomatoes.jpg',
    specifications: 'Color: Red, Brix: 4.5-5.5, Firm texture',
    description: 'Fresh, vine-ripened tomatoes with excellent flavor',
    shelfLife: '15 days'
  },
  {
    id: 'carrots-fresh',
    name: 'Fresh Carrots (गाजर)',
    category: 'Fresh Vegetables',
    price: 28,
    unit: 'kg',
    minOrderQty: 200,
    image: '/images/products/carrots.jpg',
    specifications: 'Length: 15-20cm, Beta-carotene rich, Grade A',
    description: 'Crisp, sweet carrots packed with nutrients',
    shelfLife: '3 months'
  },
  {
    id: 'green-chilies',
    name: 'Green Chilies (हरी मिर्च)',
    category: 'Fresh Vegetables',
    price: 45,
    unit: 'kg',
    minOrderQty: 100,
    image: '/images/products/green-chilies.jpg',
    specifications: 'Length: 8-12cm, Heat level: Medium, Fresh & crisp',
    description: 'Fresh green chilies with perfect heat and flavor',
    shelfLife: '2 weeks'
  },
  {
    id: 'okra-fresh',
    name: 'Fresh Okra/Lady Finger (भिंडी)',
    category: 'Fresh Vegetables',
    price: 40,
    unit: 'kg',
    minOrderQty: 150,
    image: '/images/products/okra.jpg',
    specifications: 'Length: 8-15cm, Tender, Free from blemishes',
    description: 'Premium quality okra with excellent texture',
    shelfLife: '1 week'
  },
  {
    id: 'cauliflower',
    name: 'Fresh Cauliflower (फूलगोभी)',
    category: 'Fresh Vegetables',
    price: 32,
    unit: 'kg',
    minOrderQty: 200,
    image: '/images/products/cauliflower.jpg',
    specifications: 'Head size: 15-20cm, White, Compact florets',
    description: 'Fresh cauliflower with compact, white heads',
    shelfLife: '2 weeks'
  },
  {
    id: 'ginger-fresh',
    name: 'Fresh Ginger (अदरक)',
    category: 'Fresh Vegetables',
    price: 120,
    unit: 'kg',
    minOrderQty: 50,
    image: '/images/products/ginger.jpg',
    specifications: 'Dry matter: 20%, Oil content: 2%, Premium grade',
    description: 'High-quality fresh ginger with strong aroma',
    shelfLife: '4 months'
  }
]

export default function VegetablesPage() {
  const { dispatch } = useCart()
  const [selectedQuantities, setSelectedQuantities] = useState<{ [key: string]: number }>({})

  const handleQuantityChange = (id: string, quantity: number) => {
    setSelectedQuantities(prev => ({
      ...prev,
      [id]: quantity
    }))
  }

  const handleAddToCart = (item: typeof vegetablesData[0]) => {
    const quantity = selectedQuantities[item.id] || item.minOrderQty
    
    const cartItem: CartItem = {
      id: item.id,
      name: item.name,
      category: item.category,
      price: item.price,
      quantity,
      unit: item.unit,
      minOrderQty: item.minOrderQty,
      image: item.image,
      specifications: item.specifications
    }

    cartHelpers.addItem(dispatch, cartItem)
    
    // Reset quantity after adding
    setSelectedQuantities(prev => ({
      ...prev,
      [item.id]: item.minOrderQty
    }))
  }

  return (
    <div className="min-h-screen bg-accent-cream-light">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-green-600 via-emerald-600 to-teal-500 text-white py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center">
            <h1 className="text-5xl font-serif font-bold mb-4">
              Fresh Vegetables
            </h1>
            <p className="text-xl mb-6 opacity-90">
              ताज़ी सब्जियां - Farm Fresh Produce for Global Markets
            </p>
            <p className="text-lg max-w-3xl mx-auto">
              Premium quality fresh vegetables sourced directly from organic farms across India. 
              Carefully harvested, graded, and packaged to maintain freshness during export.
            </p>
          </div>
        </div>
      </section>

      {/* Cold Chain Info */}
      <section className="bg-blue-50 py-8">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-center space-x-8 text-blue-800">
            <div className="flex items-center space-x-2">
              <Truck className="w-6 h-6" />
              <span className="font-medium">Cold Chain Transportation</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-2xl">❄️</span>
              <span className="font-medium">Temperature Controlled</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-2xl">📦</span>
              <span className="font-medium">Export Grade Packaging</span>
            </div>
          </div>
        </div>
      </section>

      {/* Products Grid */}
      <section className="py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-serif font-bold text-heritage-brown mb-4">
              Fresh Produce Collection
            </h2>
            <p className="text-lg text-heritage-brown opacity-80">
              Farm-fresh vegetables with guaranteed quality and freshness
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {vegetablesData.map((vegetable) => (
              <div key={vegetable.id} className="bg-white rounded-lg shadow-luxury hover:shadow-luxury-lg transition-all duration-300 overflow-hidden group">
                {/* Product Image */}
                <div className="h-48 bg-gradient-to-br from-green-100 to-emerald-100 relative overflow-hidden">
                  <div className="absolute inset-0 bg-green-200 opacity-30"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-6xl">🥬</span>
                  </div>
                  <div className="absolute top-3 right-3 bg-green-500 text-white px-2 py-1 text-sm font-semibold rounded">
                    FRESH
                  </div>
                  <div className="absolute bottom-3 left-3 bg-white text-green-700 px-2 py-1 text-xs font-semibold rounded">
                    Shelf Life: {vegetable.shelfLife}
                  </div>
                </div>

                {/* Product Info */}
                <div className="p-6">
                  <h3 className="text-xl font-serif font-bold mb-2 text-heritage-brown">
                    {vegetable.name}
                  </h3>
                  <p className="text-heritage-brown opacity-70 mb-4 text-sm leading-relaxed">
                    {vegetable.description}
                  </p>

                  {/* Specifications */}
                  <div className="mb-4 p-3 bg-green-50 rounded border-l-4 border-green-400">
                    <p className="text-sm text-heritage-brown">
                      <strong>Specs:</strong> {vegetable.specifications}
                    </p>
                  </div>

                  {/* Pricing */}
                  <div className="border-t border-gray-200 pt-4">
                    <div className="flex justify-between items-center mb-4">
                      <div>
                        <p className="text-2xl font-bold text-green-600">
                          ₹{vegetable.price.toLocaleString()}
                        </p>
                        <p className="text-sm text-gray-600">per {vegetable.unit}</p>
                      </div>
                      <div className="flex items-center text-yellow-500">
                        <Star className="w-4 h-4 fill-current" />
                        <Star className="w-4 h-4 fill-current" />
                        <Star className="w-4 h-4 fill-current" />
                        <Star className="w-4 h-4 fill-current" />
                        <Star className="w-4 h-4 fill-current" />
                      </div>
                    </div>

                    {/* Quantity Selector */}
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-heritage-brown mb-2">
                        Quantity ({vegetable.unit})
                      </label>
                      <input
                        type="number"
                        min={vegetable.minOrderQty}
                        step="1"
                        value={selectedQuantities[vegetable.id] || vegetable.minOrderQty}
                        onChange={(e) => handleQuantityChange(vegetable.id, parseInt(e.target.value) || vegetable.minOrderQty)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Minimum order: {vegetable.minOrderQty} {vegetable.unit}
                      </p>
                    </div>

                    {/* Add to Cart Button */}
                    <button
                      onClick={() => handleAddToCart(vegetable)}
                      className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 flex items-center justify-center space-x-2 transform hover:scale-105"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>Add to Cart</span>
                    </button>

                    {/* Total Price Display */}
                    <p className="text-center text-sm text-gray-600 mt-2">
                      Total: ₹{((selectedQuantities[vegetable.id] || vegetable.minOrderQty) * vegetable.price).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="bg-gradient-to-br from-green-50 to-emerald-50 py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-serif font-bold text-heritage-brown mb-4">
              Why Choose Our Fresh Produce?
            </h2>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="bg-white p-6 rounded-lg shadow-lg text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
                🌱
              </div>
              <h3 className="text-xl font-bold mb-2 text-heritage-brown">Farm Fresh</h3>
              <p className="text-heritage-brown opacity-70">Harvested at peak freshness from organic farms</p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-lg text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
                ❄️
              </div>
              <h3 className="text-xl font-bold mb-2 text-heritage-brown">Cold Chain</h3>
              <p className="text-heritage-brown opacity-70">Temperature-controlled transportation</p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-lg text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
                🧪
              </div>
              <h3 className="text-xl font-bold mb-2 text-heritage-brown">Quality Tested</h3>
              <p className="text-heritage-brown opacity-70">Rigorous quality checks and certifications</p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-lg text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
                🚚
              </div>
              <h3 className="text-xl font-bold mb-2 text-heritage-brown">Fast Delivery</h3>
              <p className="text-heritage-brown opacity-70">Quick export logistics worldwide</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
