'use client'

import { useState, useEffect } from 'react'
import { useCart, cartHelpers } from '../../contexts/CartContext'
import { ArrowLeft, Mail, Phone, Building, MapPin, CreditCard, Truck, Shield, CheckCircle } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import PaymentGateway from '@/components/payment/PaymentGateway'
import { PaymentUtils } from '@/lib/paymentConfig'

export default function CheckoutPage() {
  const { state, dispatch } = useCart()
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1) // Step-based checkout
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [orderCreated, setOrderCreated] = useState(false)
  const [orderId, setOrderId] = useState('')
  const [formData, setFormData] = useState({
    // Customer Information
    companyName: '',
    contactPerson: '',
    email: '',
    phone: '',
    country: '',
    address: '',
    city: '',
    postalCode: '',
    
    // Business Information
    businessType: 'importer',
    registrationNumber: '',
    taxId: '',
    
    // Additional Information
    specialRequirements: '',
    deliveryTimeline: 'standard',
    termsAccepted: false
  })

  // Redirect if cart is empty
  useEffect(() => {
    if (state.items.length === 0) {
      router.push('/products')
    }
  }, [state.items.length, router])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }))
  }

  const calculateTotals = () => {
    const subtotal = state.totalAmount
    const estimatedShipping = subtotal * 0.15 // 15% estimated shipping
    const processingFee = subtotal * 0.02 // 2% processing fee
    const total = subtotal + estimatedShipping + processingFee
    
    return { subtotal, estimatedShipping, processingFee, total }
  }

  // Handle form completion and move to payment
  const handleFormSubmit = () => {
    // Validate required fields
    const requiredFields = ['companyName', 'contactPerson', 'email', 'phone', 'country', 'address', 'city']
    const missingFields = requiredFields.filter(field => !formData[field as keyof typeof formData])
    
    if (missingFields.length > 0) {
      alert(`Please fill in all required fields: ${missingFields.join(', ')}`)
      return
    }

    if (!formData.termsAccepted) {
      alert('Please accept the terms and conditions')
      return
    }

    // Generate order ID and move to payment step
    const newOrderId = PaymentUtils.generateOrderId()
    setOrderId(newOrderId)
    setCurrentStep(2)
  }

  // Handle payment success
  const handlePaymentSuccess = async (paymentResult: any) => {
    try {
      setIsSubmitting(true)
      
      // Create order with payment details
      const orderData = {
        orderId,
        paymentResult,
        customerInfo: formData,
        items: state.items,
        totals: calculateTotals(),
        paymentMethod: paymentResult.paymentMethod
      }

      // Submit order to backend
      const response = await fetch('/api/orders/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData)
      })

      if (response.ok) {
        setOrderCreated(true)
        cartHelpers.clearCart(dispatch)
        setCurrentStep(3) // Success step
      } else {
        throw new Error('Failed to create order')
      }
    } catch (error) {
      console.error('Order creation error:', error)
      alert('Payment successful but order processing failed. Please contact support.')
    } finally {
      setIsSubmitting(false)
    }
  }

  // Handle payment error
  const handlePaymentError = (error: any) => {
    console.error('Payment error:', error)
    alert('Payment failed. Please try again or choose a different payment method.')
  }

  const totals = calculateTotals()

  if (state.items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Your cart is empty</h2>
          <Link href="/products" className="text-heritage-burgundy hover:underline">
            Continue Shopping
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Link 
            href="/products" 
            className="inline-flex items-center text-heritage-burgundy hover:text-heritage-brown mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Continue Shopping
          </Link>
          <h1 className="text-3xl font-serif font-bold text-heritage-brown">
            Secure Checkout
          </h1>
          
          {/* Step Indicator */}
          <div className="flex items-center mt-6 space-x-4">
            <div className={`flex items-center ${currentStep >= 1 ? 'text-blue-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center ${currentStep >= 1 ? 'border-blue-600 bg-blue-600 text-white' : 'border-gray-300'}`}>
                1
              </div>
              <span className="ml-2 font-medium">Information</span>
            </div>
            <div className={`flex items-center ${currentStep >= 2 ? 'text-blue-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center ${currentStep >= 2 ? 'border-blue-600 bg-blue-600 text-white' : 'border-gray-300'}`}>
                2
              </div>
              <span className="ml-2 font-medium">Payment</span>
            </div>
            <div className={`flex items-center ${currentStep >= 3 ? 'text-green-600' : 'text-gray-400'}`}>
              <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center ${currentStep >= 3 ? 'border-green-600 bg-green-600 text-white' : 'border-gray-300'}`}>
                3
              </div>
              <span className="ml-2 font-medium">Confirmation</span>
            </div>
          </div>
        </div>

        {currentStep === 1 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Customer Information Form */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-bold mb-6">Customer Information</h2>
              
              {/* Company Details */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-4">Company Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Company Name *
                    </label>
                    <input
                      type="text"
                      name="companyName"
                      value={formData.companyName}
                      onChange={handleInputChange}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heritage-burgundy focus:border-transparent"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Contact Person *
                    </label>
                    <input
                      type="text"
                      name="contactPerson"
                      value={formData.contactPerson}
                      onChange={handleInputChange}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heritage-burgundy focus:border-transparent"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heritage-burgundy focus:border-transparent"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heritage-burgundy focus:border-transparent"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Address Information */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-4">Billing Address</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Street Address *
                    </label>
                    <input
                      type="text"
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heritage-burgundy focus:border-transparent"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      City *
                    </label>
                    <input
                      type="text"
                      name="city"
                      value={formData.city}
                      onChange={handleInputChange}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heritage-burgundy focus:border-transparent"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Country *
                    </label>
                    <input
                      type="text"
                      name="country"
                      value={formData.country}
                      onChange={handleInputChange}
                      className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heritage-burgundy focus:border-transparent"
                      required
                    />
                  </div>
                </div>
              </div>

              {/* Terms and Conditions */}
              <div className="mb-6">
                <label className="flex items-start">
                  <input
                    type="checkbox"
                    name="termsAccepted"
                    checked={formData.termsAccepted}
                    onChange={handleInputChange}
                    className="mt-1 mr-3"
                    required
                  />
                  <span className="text-sm text-gray-700">
                    I agree to the{' '}
                    <a href="/terms" className="text-heritage-burgundy hover:underline">
                      Terms and Conditions
                    </a>{' '}
                    and{' '}
                    <a href="/privacy" className="text-heritage-burgundy hover:underline">
                      Privacy Policy
                    </a>
                  </span>
                </label>
              </div>

              {/* Continue Button */}
              <button
                onClick={handleFormSubmit}
                disabled={!formData.termsAccepted}
                className="w-full bg-heritage-burgundy hover:bg-heritage-brown disabled:bg-gray-400 text-white font-bold py-3 px-4 rounded-lg transition-colors disabled:cursor-not-allowed"
              >
                Continue to Payment
              </button>
            </div>

            {/* Order Summary */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-bold mb-6">Order Summary</h2>
              
              {/* Cart Items */}
              <div className="space-y-4 mb-6 max-h-96 overflow-y-auto">
                {state.items.map((item) => (
                  <div key={item.id} className="flex items-center space-x-4 p-3 border rounded-lg">
                    <div className="flex-1">
                      <h4 className="font-medium">{item.name}</h4>
                      <p className="text-sm text-gray-600">
                        {item.quantity} {item.unit} × ₹{item.price.toLocaleString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">₹{(item.price * item.quantity).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Subtotal:</span>
                  <span>₹{totals.subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Est. Shipping (15%):</span>
                  <span>₹{totals.estimatedShipping.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Processing Fee (2%):</span>
                  <span>₹{totals.processingFee.toLocaleString()}</span>
                </div>
                <div className="border-t pt-2 flex justify-between font-bold text-lg">
                  <span>Total:</span>
                  <span>₹{totals.total.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <PaymentGateway
            orderData={{
              orderId,
              amount: totals.total,
              currency: 'INR',
              items: state.items.map(item => ({
                id: item.id,
                name: item.name,
                quantity: item.quantity,
                price: item.price,
                category: item.category || 'General'
              }))
            }}
            customerInfo={{
              name: formData.contactPerson,
              email: formData.email,
              phone: formData.phone,
              address: {
                line1: formData.address,
                city: formData.city,
                state: '',
                country: formData.country,
                postalCode: formData.postalCode
              }
            }}
            onPaymentSuccess={handlePaymentSuccess}
            onPaymentError={handlePaymentError}
          />
        )}

        {currentStep === 3 && (
          <div className="max-w-2xl mx-auto text-center">
            <div className="bg-white rounded-lg shadow-sm p-8">
              <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-6" />
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Order Confirmed!
              </h2>
              <p className="text-gray-600 mb-6">
                Your order #{orderId} has been successfully placed and payment processed.
                You will receive a confirmation email shortly.
              </p>
              <div className="flex space-x-4 justify-center">
                <Link
                  href="/dashboard"
                  className="bg-heritage-burgundy hover:bg-heritage-brown text-white font-bold py-3 px-6 rounded-lg transition-colors"
                >
                  View Order Status
                </Link>
                <Link
                  href="/products"
                  className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-3 px-6 rounded-lg transition-colors"
                >
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
