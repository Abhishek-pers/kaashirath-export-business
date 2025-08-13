'use client'

import { useState } from 'react'
import { X, Plus, Minus, ShoppingBag, Trash2 } from 'lucide-react'
import { useCart, cartHelpers } from '../../contexts/CartContext'
import Link from 'next/link'

export default function Cart() {
  const { state, dispatch } = useCart()
  const [isLoading, setIsLoading] = useState(false)

  if (!state.isOpen) return null

  const handleQuantityChange = (id: string, quantity: number) => {
    cartHelpers.updateQuantity(dispatch, id, quantity)
  }

  const handleRemoveItem = (id: string) => {
    cartHelpers.removeItem(dispatch, id)
  }

  const handleProceedToCheckout = () => {
    cartHelpers.toggleCart(dispatch)
    // Navigate to checkout will be handled by the Link component
  }

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 z-50"
        onClick={() => cartHelpers.toggleCart(dispatch)}
      />
      
      {/* Cart Sidebar */}
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl z-50 transform transition-transform duration-300">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-2">
            <ShoppingBag className="w-6 h-6 text-heritage-burgundy" />
            <h2 className="text-xl font-serif font-bold text-heritage-brown">
              Your Order
            </h2>
          </div>
          <button
            onClick={() => cartHelpers.toggleCart(dispatch)}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-6">
          {state.items.length === 0 ? (
            <div className="text-center py-12">
              <ShoppingBag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 mb-4">Your cart is empty</p>
              <button
                onClick={() => cartHelpers.toggleCart(dispatch)}
                className="text-heritage-burgundy hover:text-heritage-brown font-medium"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {state.items.map((item) => (
                <div key={item.id} className="bg-gray-50 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex-1">
                      <h3 className="font-medium text-heritage-brown">{item.name}</h3>
                      <p className="text-sm text-gray-600">{item.category}</p>
                      <p className="text-lg font-bold text-heritage-burgundy">
                        ₹{item.price.toLocaleString()} / {item.unit}
                      </p>
                    </div>
                    <button
                      onClick={() => handleRemoveItem(item.id)}
                      className="p-1 hover:bg-red-100 rounded-full transition-colors"
                    >
                      <Trash2 className="w-4 h-4 text-red-600" />
                    </button>
                  </div>
                  
                  {/* Quantity Controls */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() => handleQuantityChange(item.id, item.quantity - 1)}
                        disabled={item.quantity <= item.minOrderQty}
                        className="p-1 rounded-full bg-heritage-burgundy text-white hover:bg-heritage-brown disabled:bg-gray-300 disabled:cursor-not-allowed"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="font-medium min-w-[3rem] text-center">
                        {item.quantity} {item.unit}
                      </span>
                      <button
                        onClick={() => handleQuantityChange(item.id, item.quantity + 1)}
                        className="p-1 rounded-full bg-heritage-burgundy text-white hover:bg-heritage-brown"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-heritage-brown">
                        ₹{(item.price * item.quantity).toLocaleString()}
                      </p>
                      <p className="text-xs text-gray-500">
                        Min: {item.minOrderQty} {item.unit}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {state.items.length > 0 && (
          <div className="border-t border-gray-200 p-6 space-y-4">
            {/* Total */}
            <div className="space-y-2">
              <div className="flex justify-between text-gray-600">
                <span>Total Items:</span>
                <span>{state.totalItems}</span>
              </div>
              <div className="flex justify-between text-xl font-bold text-heritage-brown">
                <span>Total Amount:</span>
                <span>₹{state.totalAmount.toLocaleString()}</span>
              </div>
              <p className="text-xs text-gray-500">
                * Final pricing may vary based on quantity, shipping, and current market rates
              </p>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <Link
                href="/checkout"
                onClick={handleProceedToCheckout}
                className="w-full bg-heritage-burgundy hover:bg-heritage-brown text-white font-bold py-3 px-4 rounded-lg transition-colors text-center block"
              >
                Request Quote & Place Order
              </Link>
              <button
                onClick={() => cartHelpers.clearCart(dispatch)}
                className="w-full border-2 border-gray-300 hover:border-red-400 text-gray-700 hover:text-red-600 font-medium py-2 px-4 rounded-lg transition-colors"
              >
                Clear Cart
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
