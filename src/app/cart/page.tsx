'use client'

import { useState } from 'react'
import { Minus, Plus, Trash2, ShoppingBag, ArrowLeft, ArrowRight } from 'lucide-react'
import { useCart, cartHelpers } from '@/contexts/CartContext'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'

export default function CartPage() {
  const { state, dispatch } = useCart()
  const { isAuthenticated } = useAuth()
  const [isLoading, setIsLoading] = useState(false)

  const handleQuantityChange = (id: string, quantity: number) => {
    cartHelpers.updateQuantity(dispatch, id, quantity)
  }

  const handleRemoveItem = (id: string) => {
    cartHelpers.removeItem(dispatch, id)
  }

  const handleClearCart = () => {
    if (confirm('Are you sure you want to clear your entire cart?')) {
      cartHelpers.clearCart(dispatch)
    }
  }

  return (
    <div className="min-h-screen bg-accent-cream-light">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Link
                href="/products"
                className="flex items-center space-x-2 text-heritage-burgundy hover:text-heritage-brown transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                <span>Continue Shopping</span>
              </Link>
            </div>
            <div className="flex items-center space-x-3">
              <ShoppingBag className="w-6 h-6 text-heritage-burgundy" />
              <h1 className="text-2xl font-serif font-bold text-heritage-brown">
                Shopping Cart
              </h1>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {state.items.length === 0 ? (
          /* Empty Cart */
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <ShoppingBag className="w-24 h-24 text-gray-300 mx-auto mb-6" />
            <h2 className="text-2xl font-serif font-bold text-heritage-brown mb-4">
              Your cart is empty
            </h2>
            <p className="text-gray-600 mb-8 max-w-md mx-auto">
              Discover our premium export-quality products and start building your order. 
              All products come with government subsidy benefits and quality assurance.
            </p>
            <div className="space-y-4">
              <Link
                href="/products"
                className="inline-flex items-center space-x-2 bg-heritage-burgundy hover:bg-heritage-brown text-white font-bold py-3 px-6 rounded-lg transition-colors"
              >
                <span>Browse Products</span>
                <ArrowRight className="w-5 h-5" />
              </Link>
              <div className="flex justify-center space-x-4 text-sm">
                <Link href="/products/textiles" className="text-heritage-burgundy hover:underline">
                  Textiles
                </Link>
                <Link href="/products/spices" className="text-heritage-burgundy hover:underline">
                  Spices
                </Link>
                <Link href="/products/grains" className="text-heritage-burgundy hover:underline">
                  Grains
                </Link>
                <Link href="/products/garments" className="text-heritage-burgundy hover:underline">
                  Garments
                </Link>
              </div>
            </div>
          </div>
        ) : (
          /* Cart with Items */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-white rounded-lg shadow-md p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-serif font-bold text-heritage-brown">
                    Order Details ({state.totalItems} items)
                  </h2>
                  <button
                    onClick={handleClearCart}
                    className="text-red-600 hover:text-red-800 font-medium text-sm transition-colors"
                  >
                    Clear All
                  </button>
                </div>

                <div className="space-y-4">
                  {state.items.map((item) => (
                    <div key={item.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                      <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
                        {/* Product Info */}
                        <div className="flex-1">
                          <h3 className="font-semibold text-heritage-brown text-lg">
                            {item.name}
                          </h3>
                          <p className="text-sm text-gray-600 mb-1">{item.category}</p>
                          <div className="flex items-center space-x-4">
                            <p className="text-lg font-bold text-heritage-burgundy">
                              ₹{item.price.toLocaleString()} / {item.unit}
                            </p>
                            <p className="text-xs text-gray-500">
                              Min Order: {item.minOrderQty} {item.unit}
                            </p>
                          </div>
                          {item.specifications && (
                            <p className="text-sm text-gray-600 mt-2">
                              {item.specifications}
                            </p>
                          )}
                        </div>

                        {/* Quantity Controls */}
                        <div className="flex items-center justify-between md:justify-end space-x-6">
                          <div className="flex items-center space-x-3">
                            <button
                              onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                              disabled={item.quantity <= item.minOrderQty}
                              className="p-2 rounded-full bg-heritage-burgundy text-white hover:bg-heritage-brown disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                            >
                              <Minus className="w-4 h-4" />
                            </button>
                            <div className="text-center min-w-[4rem]">
                              <span className="font-bold text-lg">
                                {item.quantity}
                              </span>
                              <p className="text-xs text-gray-500">
                                {item.unit}
                              </p>
                            </div>
                            <button
                              onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                              className="p-2 rounded-full bg-heritage-burgundy text-white hover:bg-heritage-brown transition-colors"
                            >
                              <Plus className="w-4 h-4" />
                            </button>
                          </div>

                          {/* Item Total & Remove */}
                          <div className="text-right">
                            <p className="font-bold text-xl text-heritage-brown">
                              ₹{(item.price * item.quantity).toLocaleString()}
                            </p>
                            <button
                              onClick={() => handleRemoveItem(item.id)}
                              className="inline-flex items-center space-x-1 text-red-600 hover:text-red-800 text-sm mt-1 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                              <span>Remove</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg shadow-md p-6 sticky top-8">
                <h3 className="text-xl font-serif font-bold text-heritage-brown mb-6">
                  Order Summary
                </h3>

                <div className="space-y-4">
                  {/* Summary Details */}
                  <div className="space-y-3">
                    <div className="flex justify-between text-gray-600">
                      <span>Total Items:</span>
                      <span className="font-medium">{state.totalItems}</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>Subtotal:</span>
                      <span className="font-medium">₹{state.totalAmount.toLocaleString()}</span>
                    </div>
                    <div className="border-t border-gray-200 pt-3">
                      <div className="flex justify-between text-xl font-bold text-heritage-brown">
                        <span>Total Amount:</span>
                        <span>₹{state.totalAmount.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  {/* Benefits */}
                  <div className="bg-accent-cream-light rounded-lg p-4 mt-6">
                    <h4 className="font-semibold text-heritage-brown mb-2">Benefits Included:</h4>
                    <ul className="text-sm text-gray-700 space-y-1">
                      <li>✓ Government Subsidy Eligible</li>
                      <li>✓ Export Quality Assurance</li>
                      <li>✓ Bulk Pricing Available</li>
                      <li>✓ Custom Packaging</li>
                      <li>✓ International Shipping</li>
                    </ul>
                  </div>

                  {/* Important Notes */}
                  <div className="text-xs text-gray-600 space-y-1">
                    <p>* Final pricing may vary based on:</p>
                    <ul className="ml-4 space-y-1">
                      <li>• Current market rates</li>
                      <li>• Quantity discounts</li>
                      <li>• Shipping location</li>
                      <li>• Government subsidy eligibility</li>
                    </ul>
                  </div>

                  {/* Action Buttons */}
                  <div className="space-y-3 pt-6">
                    {isAuthenticated ? (
                      <Link
                        href="/checkout"
                        className="w-full bg-heritage-burgundy hover:bg-heritage-brown text-white font-bold py-4 px-6 rounded-lg transition-colors text-center block text-lg"
                      >
                        Proceed to Checkout
                      </Link>
                    ) : (
                      <Link
                        href="/login"
                        className="w-full bg-heritage-burgundy hover:bg-heritage-brown text-white font-bold py-4 px-6 rounded-lg transition-colors text-center block text-lg"
                      >
                        Login to Checkout
                      </Link>
                    )}
                    
                    <button
                      onClick={() => window.open('/contact', '_blank')}
                      className="w-full border-2 border-heritage-burgundy text-heritage-burgundy hover:bg-heritage-burgundy hover:text-white font-medium py-3 px-6 rounded-lg transition-colors"
                    >
                      Request Custom Quote
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
