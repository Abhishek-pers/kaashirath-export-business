'use client'

import { useState } from 'react'
import { useCart, cartHelpers, CartItem } from '../../../contexts/CartContext'
import { Plus, ShoppingBag, Star, Award } from 'lucide-react'

// Sample grains data
const grainsData = [
  {
    id: 'basmati-rice',
    name: 'Premium Basmati Rice (बासमती चावल)',
    category: 'Grains & Cereals',
    price: 85,
    unit: 'kg',
    minOrderQty: 1000,
    image: '/images/products/basmati.jpg',
    specifications: 'Length: 6.5-7.5mm, Aged: 2 years, Purity: 95%',
    description: 'Premium aged basmati rice with excellent aroma and taste',
    variety: 'Long Grain'
  },
  {
    id: 'wheat-flour',
    name: 'Whole Wheat Flour (गेहूं का आटा)',
    category: 'Grains & Cereals',
    price: 32,
    unit: 'kg',
    minOrderQty: 500,
    image: '/images/products/wheat-flour.jpg',
    specifications: 'Protein: 11-13%, Gluten: Strong, Ash: 0.4-0.55%',
    description: 'High-quality wheat flour suitable for bread and chapati',
    variety: 'Hard Wheat'
  },
  {
    id: 'yellow-corn',
    name: 'Yellow Corn/Maize (पीला मक्का)',
    category: 'Grains & Cereals',
    price: 28,
    unit: 'kg',
    minOrderQty: 2000,
    image: '/images/products/corn.jpg',
    specifications: 'Moisture: 14%, Protein: 8-9%, Grade: Feed/Food',
    description: 'Premium quality yellow corn for feed and food industry',
    variety: 'Dent Corn'
  },
  {
    id: 'red-lentils',
    name: 'Red Lentils/Masoor Dal (मसूर दाल)',
    category: 'Grains & Cereals',
    price: 75,
    unit: 'kg',
    minOrderQty: 200,
    image: '/images/products/red-lentils.jpg',
    specifications: 'Protein: 25-26%, Split & cleaned, Size: 4-5mm',
    description: 'High-protein red lentils, perfect for cooking',
    variety: 'Split Lentils'
  },
  {
    id: 'chickpeas',
    name: 'Chickpeas/Chana (चना)',
    category: 'Grains & Cereals',
    price: 68,
    unit: 'kg',
    minOrderQty: 300,
    image: '/images/products/chickpeas.jpg',
    specifications: 'Size: 8-9mm, Protein: 20-22%, Moisture: 12%',
    description: 'Premium quality chickpeas with excellent taste',
    variety: 'Kabuli Chana'
  },
  {
    id: 'black-gram',
    name: 'Black Gram/Urad Dal (उड़द दाल)',
    category: 'Grains & Cereals',
    price: 95,
    unit: 'kg',
    minOrderQty: 150,
    image: '/images/products/black-gram.jpg',
    specifications: 'Protein: 24-26%, Split & cleaned, Premium grade',
    description: 'High-quality black gram for traditional cooking',
    variety: 'Split Black Gram'
  },
  {
    id: 'green-gram',
    name: 'Green Gram/Moong Dal (मूंग दाल)',
    category: 'Grains & Cereals',
    price: 110,
    unit: 'kg',
    minOrderQty: 100,
    image: '/images/products/green-gram.jpg',
    specifications: 'Protein: 23-25%, Yellow split, Size: 3-4mm',
    description: 'Nutritious green gram split, easy to digest',
    variety: 'Yellow Split'
  },
  {
    id: 'pearl-millet',
    name: 'Pearl Millet/Bajra (बाजरा)',
    category: 'Grains & Cereals',
    price: 42,
    unit: 'kg',
    minOrderQty: 500,
    image: '/images/products/millet.jpg',
    specifications: 'Protein: 10-12%, Iron rich, Gluten-free',
    description: 'Nutritious pearl millet, perfect for health-conscious consumers',
    variety: 'Whole Grain'
  }
]

export default function GrainsPage() {
  const { dispatch } = useCart()
  const [selectedQuantities, setSelectedQuantities] = useState<{ [key: string]: number }>({})

  const handleQuantityChange = (id: string, quantity: number) => {
    setSelectedQuantities(prev => ({
      ...prev,
      [id]: quantity
    }))
  }

  const handleAddToCart = (item: typeof grainsData[0]) => {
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
      <section className="bg-gradient-to-r from-amber-600 via-yellow-600 to-orange-500 text-white py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center">
            <h1 className="text-5xl font-serif font-bold mb-4">
              Grains & Cereals
            </h1>
            <p className="text-xl mb-6 opacity-90">
              अनाज और दालें - Premium Quality Grains for Global Markets
            </p>
            <p className="text-lg max-w-3xl mx-auto">
              High-quality grains, cereals, and pulses sourced from the fertile lands of India. 
              Each product is carefully processed, cleaned, and graded to meet international standards.
            </p>
          </div>
        </div>
      </section>

      {/* Quality Assurance Info */}
      <section className="bg-amber-50 py-8">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-center space-x-8 text-amber-800">
            <div className="flex items-center space-x-2">
              <Award className="w-6 h-6" />
              <span className="font-medium">Government Certified</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-2xl">🌾</span>
              <span className="font-medium">Farm Fresh Quality</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-2xl">🧪</span>
              <span className="font-medium">Lab Tested Purity</span>
            </div>
          </div>
        </div>
      </section>

      {/* Products Grid */}
      <section className="py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-serif font-bold text-heritage-brown mb-4">
              Premium Grains Collection
            </h2>
            <p className="text-lg text-heritage-brown opacity-80">
              Nutritious grains and cereals with guaranteed quality and purity
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {grainsData.map((grain) => (
              <div key={grain.id} className="bg-white rounded-lg shadow-luxury hover:shadow-luxury-lg transition-all duration-300 overflow-hidden group">
                {/* Product Image */}
                <div className="h-48 bg-gradient-to-br from-amber-100 to-yellow-100 relative overflow-hidden">
                  <div className="absolute inset-0 bg-amber-200 opacity-30"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-6xl">🌾</span>
                  </div>
                  <div className="absolute top-3 right-3 bg-amber-500 text-white px-2 py-1 text-sm font-semibold rounded">
                    PREMIUM
                  </div>
                  <div className="absolute bottom-3 left-3 bg-white text-amber-700 px-2 py-1 text-xs font-semibold rounded">
                    {grain.variety}
                  </div>
                </div>

                {/* Product Info */}
                <div className="p-6">
                  <h3 className="text-xl font-serif font-bold mb-2 text-heritage-brown">
                    {grain.name}
                  </h3>
                  <p className="text-heritage-brown opacity-70 mb-4 text-sm leading-relaxed">
                    {grain.description}
                  </p>

                  {/* Specifications */}
                  <div className="mb-4 p-3 bg-amber-50 rounded border-l-4 border-amber-400">
                    <p className="text-sm text-heritage-brown">
                      <strong>Specs:</strong> {grain.specifications}
                    </p>
                  </div>

                  {/* Pricing */}
                  <div className="border-t border-gray-200 pt-4">
                    <div className="flex justify-between items-center mb-4">
                      <div>
                        <p className="text-2xl font-bold text-amber-600">
                          ₹{grain.price.toLocaleString()}
                        </p>
                        <p className="text-sm text-gray-600">per {grain.unit}</p>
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
                        Quantity ({grain.unit})
                      </label>
                      <input
                        type="number"
                        min={grain.minOrderQty}
                        step="1"
                        value={selectedQuantities[grain.id] || grain.minOrderQty}
                        onChange={(e) => handleQuantityChange(grain.id, parseInt(e.target.value) || grain.minOrderQty)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Minimum order: {grain.minOrderQty} {grain.unit}
                      </p>
                    </div>

                    {/* Add to Cart Button */}
                    <button
                      onClick={() => handleAddToCart(grain)}
                      className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 flex items-center justify-center space-x-2 transform hover:scale-105"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>Add to Cart</span>
                    </button>

                    {/* Total Price Display */}
                    <p className="text-center text-sm text-gray-600 mt-2">
                      Total: ₹{((selectedQuantities[grain.id] || grain.minOrderQty) * grain.price).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="bg-gradient-to-br from-amber-50 to-yellow-50 py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-serif font-bold text-heritage-brown mb-4">
              Why Choose Our Grains?
            </h2>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="bg-white p-6 rounded-lg shadow-lg text-center">
              <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
                🏆
              </div>
              <h3 className="text-xl font-bold mb-2 text-heritage-brown">Premium Quality</h3>
              <p className="text-heritage-brown opacity-70">Carefully selected and graded grains</p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-lg text-center">
              <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
                🌾
              </div>
              <h3 className="text-xl font-bold mb-2 text-heritage-brown">Farm Direct</h3>
              <p className="text-heritage-brown opacity-70">Sourced directly from certified farms</p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-lg text-center">
              <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
                📋
              </div>
              <h3 className="text-xl font-bold mb-2 text-heritage-brown">Certified</h3>
              <p className="text-heritage-brown opacity-70">Government certified for export</p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-lg text-center">
              <div className="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
                💰
              </div>
              <h3 className="text-xl font-bold mb-2 text-heritage-brown">Bulk Pricing</h3>
              <p className="text-heritage-brown opacity-70">Competitive rates for large orders</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
