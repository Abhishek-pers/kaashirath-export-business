'use client'

import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useCart } from '@/contexts/CartContext'
import { useTracking } from '@/hooks/useTracking'
import { useRouter } from 'next/navigation'
import { ShoppingBag, CheckCircle } from 'lucide-react'

export default function PurchaseOrderPage() {
  const { user } = useAuth()
  const { state } = useCart()
  const { trackOrderPlaced } = useTracking()
  const router = useRouter()
  
  const [formData, setFormData] = useState({
    shippingAddress: {
      company: '',
      contact: '',
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: ''
    },
    billingAddress: {
      company: '',
      contact: '',
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: ''
    },
    paymentMethod: 'bank_transfer',
    specialRequirements: '',
    urgency: 'standard',
    expectedDelivery: '',
    useSameAddress: true
  })
  
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [orderSuccess, setOrderSuccess] = useState(false)
  const [orderId, setOrderId] = useState('')

  if (!user) {
    return (
      <div className="min-h-screen bg-accent-cream-light flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-heritage-brown mb-4">Login Required</h2>
          <p className="text-heritage-brown opacity-80 mb-6">Please login to place an order</p>
          <button
            onClick={() => router.push('/login')}
            className="bg-heritage-burgundy text-white px-6 py-3 rounded-lg hover:bg-heritage-maroon transition-all"
          >
            Login Now
          </button>
        </div>
      </div>
    )
  }

  if (state.items.length === 0) {
    return (
      <div className="min-h-screen bg-accent-cream-light flex items-center justify-center">
        <div className="text-center">
          <ShoppingBag className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-heritage-brown mb-4">Your cart is empty</h2>
          <p className="text-heritage-brown opacity-80 mb-6">Add some products to your cart first</p>
          <button
            onClick={() => router.push('/products')}
            className="bg-heritage-burgundy text-white px-6 py-3 rounded-lg hover:bg-heritage-maroon transition-all"
          >
            Browse Products
          </button>
        </div>
      </div>
    )
  }

  const handleInputChange = (section: string, field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section as keyof typeof prev] as any,
        [field]: value
      }
    }))
  }

  const handleUseSameAddressChange = (checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      useSameAddress: checked,
      billingAddress: checked ? prev.shippingAddress : {
        company: '',
        contact: '',
        street: '',
        city: '',
        state: '',
        zipCode: '',
        country: ''
      }
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const orderData = {
        items: state.items,
        shippingAddress: formData.shippingAddress,
        billingAddress: formData.useSameAddress ? formData.shippingAddress : formData.billingAddress,
        paymentMethod: formData.paymentMethod,
        specialRequirements: formData.specialRequirements,
        urgency: formData.urgency,
        expectedDelivery: formData.expectedDelivery
      }

      const response = await fetch('/api/orders/place', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData)
      })

      const result = await response.json()

      if (response.ok) {
        setOrderSuccess(true)
        setOrderId(result.orderId)
        trackOrderPlaced(result.orderId, state.totalAmount, state.items.length)
      } else {
        alert('Failed to place order: ' + result.error)
      }
    } catch (error) {
      alert('Failed to place order. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (orderSuccess) {
    return (
      <div className="min-h-screen bg-accent-cream-light py-12">
        <div className="max-w-2xl mx-auto px-4">
          <div className="bg-white rounded-lg shadow-luxury p-8 text-center">
            <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-6" />
            <h1 className="text-3xl font-serif font-bold text-heritage-brown mb-4">
              Order Placed Successfully!
            </h1>
            <p className="text-lg text-heritage-brown opacity-80 mb-6">
              Your order #{orderId} has been received and is being processed.
            </p>
            <div className="bg-accent-cream p-4 rounded-lg mb-6">
              <h3 className="font-semibold text-heritage-brown mb-2">What happens next?</h3>
              <ul className="text-sm text-heritage-brown opacity-80 space-y-1">
                <li>• Our team will review your order within 24 hours</li>
                <li>• You'll receive a detailed quotation with final pricing</li>
                <li>• Upon confirmation, we'll arrange payment and shipping</li>
                <li>• You'll receive tracking information once shipped</li>
              </ul>
            </div>
            <div className="flex gap-4 justify-center">
              <button
                onClick={() => router.push('/dashboard')}
                className="bg-heritage-burgundy text-white px-6 py-3 rounded-lg hover:bg-heritage-maroon transition-all"
              >
                View Dashboard
              </button>
              <button
                onClick={() => router.push('/products')}
                className="border-2 border-heritage-burgundy text-heritage-burgundy px-6 py-3 rounded-lg hover:bg-heritage-burgundy hover:text-white transition-all"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-accent-cream-light py-12">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-serif font-bold text-heritage-brown mb-4">
            Place Purchase Order
          </h1>
          <p className="text-heritage-brown opacity-80">
            Complete your export order details
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Order Form */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-luxury p-6 space-y-6">
              {/* Shipping Address */}
              <div>
                <h3 className="text-xl font-semibold text-heritage-brown mb-4">Shipping Address</h3>
                <div className="grid md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="Company Name"
                    required
                    value={formData.shippingAddress.company}
                    onChange={(e) => handleInputChange('shippingAddress', 'company', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heritage-burgundy focus:border-transparent"
                  />
                  <input
                    type="text"
                    placeholder="Contact Person"
                    required
                    value={formData.shippingAddress.contact}
                    onChange={(e) => handleInputChange('shippingAddress', 'contact', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heritage-burgundy focus:border-transparent"
                  />
                  <input
                    type="text"
                    placeholder="Street Address"
                    required
                    value={formData.shippingAddress.street}
                    onChange={(e) => handleInputChange('shippingAddress', 'street', e.target.value)}
                    className="md:col-span-2 w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heritage-burgundy focus:border-transparent"
                  />
                  <input
                    type="text"
                    placeholder="City"
                    required
                    value={formData.shippingAddress.city}
                    onChange={(e) => handleInputChange('shippingAddress', 'city', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heritage-burgundy focus:border-transparent"
                  />
                  <input
                    type="text"
                    placeholder="State/Province"
                    value={formData.shippingAddress.state}
                    onChange={(e) => handleInputChange('shippingAddress', 'state', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heritage-burgundy focus:border-transparent"
                  />
                  <input
                    type="text"
                    placeholder="ZIP/Postal Code"
                    value={formData.shippingAddress.zipCode}
                    onChange={(e) => handleInputChange('shippingAddress', 'zipCode', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heritage-burgundy focus:border-transparent"
                  />
                  <input
                    type="text"
                    placeholder="Country"
                    required
                    value={formData.shippingAddress.country}
                    onChange={(e) => handleInputChange('shippingAddress', 'country', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heritage-burgundy focus:border-transparent"
                  />
                </div>
              </div>

              {/* Billing Address */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-xl font-semibold text-heritage-brown">Billing Address</h3>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.useSameAddress}
                      onChange={(e) => handleUseSameAddressChange(e.target.checked)}
                      className="mr-2"
                    />
                    <span className="text-sm text-gray-600">Same as shipping</span>
                  </label>
                </div>
                
                {!formData.useSameAddress && (
                  <div className="grid md:grid-cols-2 gap-4">
                    {/* Same fields as shipping address */}
                    <input
                      type="text"
                      placeholder="Company Name"
                      required
                      value={formData.billingAddress.company}
                      onChange={(e) => handleInputChange('billingAddress', 'company', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heritage-burgundy focus:border-transparent"
                    />
                    {/* Add other billing address fields similarly */}
                  </div>
                )}
              </div>

              {/* Order Details */}
              <div>
                <h3 className="text-xl font-semibold text-heritage-brown mb-4">Order Details</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Payment Method</label>
                    <select
                      value={formData.paymentMethod}
                      onChange={(e) => setFormData(prev => ({ ...prev, paymentMethod: e.target.value }))}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heritage-burgundy focus:border-transparent"
                    >
                      <option value="bank_transfer">Bank Transfer</option>
                      <option value="letter_of_credit">Letter of Credit</option>
                      <option value="advance_payment">Advance Payment</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Urgency</label>
                    <select
                      value={formData.urgency}
                      onChange={(e) => setFormData(prev => ({ ...prev, urgency: e.target.value }))}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heritage-burgundy focus:border-transparent"
                    >
                      <option value="standard">Standard (2-4 weeks)</option>
                      <option value="urgent">Urgent (1-2 weeks)</option>
                      <option value="express">Express (3-7 days)</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Special Requirements</label>
                    <textarea
                      value={formData.specialRequirements}
                      onChange={(e) => setFormData(prev => ({ ...prev, specialRequirements: e.target.value }))}
                      placeholder="Any special packaging, certification, or delivery requirements..."
                      rows={4}
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heritage-burgundy focus:border-transparent"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-heritage-burgundy text-white py-4 rounded-lg font-semibold hover:bg-heritage-maroon transition-all disabled:opacity-50"
              >
                {isSubmitting ? 'Placing Order...' : 'Place Order'}
              </button>
            </form>
          </div>

          {/* Order Summary */}
          <div className="bg-white rounded-lg shadow-luxury p-6 h-fit">
            <h3 className="text-xl font-semibold text-heritage-brown mb-4">Order Summary</h3>
            <div className="space-y-3">
              {state.items.map((item) => (
                <div key={item.id} className="flex justify-between items-center">
                  <div>
                    <p className="font-medium text-sm">{item.name}</p>
                    <p className="text-xs text-gray-500">{item.quantity} {item.unit}</p>
                  </div>
                  <p className="font-semibold">₹{(item.price * item.quantity).toLocaleString()}</p>
                </div>
              ))}
            </div>
            <div className="border-t pt-4 mt-4">
              <div className="flex justify-between items-center mb-2">
                <span>Subtotal:</span>
                <span>₹{state.totalAmount.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center mb-2">
                <span>Est. Shipping:</span>
                <span>TBD</span>
              </div>
              <div className="flex justify-between items-center font-bold text-lg">
                <span>Total:</span>
                <span>₹{state.totalAmount.toLocaleString()}+</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
