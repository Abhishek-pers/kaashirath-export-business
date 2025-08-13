'use client'

import { useState } from 'react'
import { useCart, cartHelpers, CartItem } from '../../../contexts/CartContext'
import { Plus, ShoppingBag, Star } from 'lucide-react'

// Sample spices data
const spicesData = [
  {
    id: 'turmeric-powder',
    name: 'Premium Turmeric Powder (हल्दी)',
    category: 'Spices & Flavours',
    price: 280,
    unit: 'kg',
    minOrderQty: 25,
    image: '/images/products/turmeric.jpg',
    specifications: 'Curcumin content: 3-5%, Moisture: <10%, Pure & Natural',
    description: 'Premium quality turmeric powder sourced from organic farms in Uttar Pradesh'
  },
  {
    id: 'red-chili-powder',
    name: 'Red Chili Powder (लाल मिर्च)',
    category: 'Spices & Flavours',
    price: 320,
    unit: 'kg',
    minOrderQty: 20,
    image: '/images/products/chili.jpg',
    specifications: 'Scoville: 30,000-50,000 SHU, Color: Deep Red, Moisture: <8%',
    description: 'Premium red chili powder with authentic heat and vibrant color'
  },
  {
    id: 'cumin-seeds',
    name: 'Cumin Seeds (जीरा)',
    category: 'Spices & Flavours',
    price: 450,
    unit: 'kg',
    minOrderQty: 15,
    image: '/images/products/cumin.jpg',
    specifications: 'Purity: 99.5%, Oil content: 2.5-3%, Premium grade',
    description: 'Aromatic cumin seeds with rich flavor profile'
  },
  {
    id: 'coriander-seeds',
    name: 'Coriander Seeds (धनिया)',
    category: 'Spices & Flavours',
    price: 180,
    unit: 'kg',
    minOrderQty: 30,
    image: '/images/products/coriander.jpg',
    specifications: 'Essential oil: 0.8-1%, Uniform size, Premium quality',
    description: 'Fresh coriander seeds with intense aroma and flavor'
  },
  {
    id: 'garam-masala',
    name: 'Authentic Garam Masala',
    category: 'Spices & Flavours',
    price: 850,
    unit: 'kg',
    minOrderQty: 10,
    image: '/images/products/garam-masala.jpg',
    specifications: 'Blend of 12 premium spices, Traditional recipe, Ground fresh',
    description: 'Traditional Indian spice blend with perfect aroma and taste'
  },
  {
    id: 'cardamom-green',
    name: 'Green Cardamom (छोटी इलायची)',
    category: 'Spices & Flavours',
    price: 2200,
    unit: 'kg',
    minOrderQty: 5,
    image: '/images/products/cardamom.jpg',
    specifications: 'Size: 8mm, Oil content: 4-6%, Export quality',
    description: 'Premium green cardamom with intense aroma'
  },
  {
    id: 'black-pepper',
    name: 'Black Pepper (काली मिर्च)',
    category: 'Spices & Flavours',
    price: 680,
    unit: 'kg',
    minOrderQty: 10,
    image: '/images/products/black-pepper.jpg',
    specifications: 'Piperine: 5-7%, Moisture: <12%, Bold grade',
    description: 'Premium black pepper with strong pungency'
  },
  {
    id: 'cloves',
    name: 'Cloves (लौंग)',
    category: 'Spices & Flavours',
    price: 1200,
    unit: 'kg',
    minOrderQty: 8,
    image: '/images/products/cloves.jpg',
    specifications: 'Oil content: 15-18%, Size: Hand picked premium',
    description: 'High-quality cloves with rich aromatic properties'
  }
]

export default function SpicesPage() {
  const { dispatch } = useCart()
  const [selectedQuantities, setSelectedQuantities] = useState<{ [key: string]: number }>({})

  const handleQuantityChange = (id: string, quantity: number) => {
    setSelectedQuantities(prev => ({
      ...prev,
      [id]: quantity
    }))
  }

  const handleAddToCart = (item: typeof spicesData[0]) => {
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
      <section className="bg-gradient-to-r from-orange-600 via-red-600 to-yellow-500 text-white py-16">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center">
            <h1 className="text-5xl font-serif font-bold mb-4">
              Spices & Flavours
            </h1>
            <p className="text-xl mb-6 opacity-90">
              मसाले और स्वाद - Authentic Indian Spices for Global Markets
            </p>
            <p className="text-lg max-w-3xl mx-auto">
              Premium quality spices sourced directly from Indian farms. Each spice is carefully processed, 
              tested for purity, and packaged to preserve authentic flavors and aromatic properties.
            </p>
          </div>
        </div>
      </section>

      {/* Products Grid */}
      <section className="py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-serif font-bold text-heritage-brown mb-4">
              Premium Spice Collection
            </h2>
            <p className="text-lg text-heritage-brown opacity-80">
              Export-quality spices with authentic taste and aroma
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {spicesData.map((spice) => (
              <div key={spice.id} className="bg-white rounded-lg shadow-luxury hover:shadow-luxury-lg transition-all duration-300 overflow-hidden group">
                {/* Product Image */}
                <div className="h-48 bg-gradient-to-br from-orange-100 to-red-100 relative overflow-hidden">
                  <div className="absolute inset-0 bg-orange-200 opacity-30"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-6xl">🌶️</span>
                  </div>
                  <div className="absolute top-3 right-3 bg-orange-500 text-white px-2 py-1 text-sm font-semibold rounded">
                    EXPORT GRADE
                  </div>
                </div>

                {/* Product Info */}
                <div className="p-6">
                  <h3 className="text-xl font-serif font-bold mb-2 text-heritage-brown">
                    {spice.name}
                  </h3>
                  <p className="text-heritage-brown opacity-70 mb-4 text-sm leading-relaxed">
                    {spice.description}
                  </p>

                  {/* Specifications */}
                  <div className="mb-4 p-3 bg-orange-50 rounded border-l-4 border-orange-400">
                    <p className="text-sm text-heritage-brown">
                      <strong>Specs:</strong> {spice.specifications}
                    </p>
                  </div>

                  {/* Pricing */}
                  <div className="border-t border-gray-200 pt-4">
                    <div className="flex justify-between items-center mb-4">
                      <div>
                        <p className="text-2xl font-bold text-orange-600">
                          ₹{spice.price.toLocaleString()}
                        </p>
                        <p className="text-sm text-gray-600">per {spice.unit}</p>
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
                        Quantity ({spice.unit})
                      </label>
                      <input
                        type="number"
                        min={spice.minOrderQty}
                        step="1"
                        value={selectedQuantities[spice.id] || spice.minOrderQty}
                        onChange={(e) => handleQuantityChange(spice.id, parseInt(e.target.value) || spice.minOrderQty)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        Minimum order: {spice.minOrderQty} {spice.unit}
                      </p>
                    </div>

                    {/* Add to Cart Button */}
                    <button
                      onClick={() => handleAddToCart(spice)}
                      className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 flex items-center justify-center space-x-2 transform hover:scale-105"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>Add to Cart</span>
                    </button>

                    {/* Total Price Display */}
                    <p className="text-center text-sm text-gray-600 mt-2">
                      Total: ₹{((selectedQuantities[spice.id] || spice.minOrderQty) * spice.price).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="bg-gradient-to-br from-orange-50 to-red-50 py-16 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-serif font-bold text-heritage-brown mb-4">
              Why Choose Our Spices?
            </h2>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="bg-white p-6 rounded-lg shadow-lg text-center">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
                🏅
              </div>
              <h3 className="text-xl font-bold mb-2 text-heritage-brown">Export Quality</h3>
              <p className="text-heritage-brown opacity-70">International standards with proper certifications</p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-lg text-center">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
                🌱
              </div>
              <h3 className="text-xl font-bold mb-2 text-heritage-brown">Farm Fresh</h3>
              <p className="text-heritage-brown opacity-70">Directly sourced from organic farms</p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-lg text-center">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
                🧪
              </div>
              <h3 className="text-xl font-bold mb-2 text-heritage-brown">Lab Tested</h3>
              <p className="text-heritage-brown opacity-70">Quality assured through rigorous testing</p>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-lg text-center">
              <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
                📦
              </div>
              <h3 className="text-xl font-bold mb-2 text-heritage-brown">Bulk Orders</h3>
              <p className="text-heritage-brown opacity-70">Competitive pricing for wholesale quantities</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
