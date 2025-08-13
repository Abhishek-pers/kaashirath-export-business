'use client'

import { useState, useEffect } from 'react'
import { useCart, cartHelpers } from '../../contexts/CartContext'
import { ArrowLeft, Mail, Phone, Building, MapPin, CreditCard, Truck, Shield, CheckCircle } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function CheckoutPage() {
  const { state, dispatch } = useCart()
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [paymentMethod, setPaymentMethod] = useState('bank_transfer')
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
    
    // Shipping Information
    shippingAddress: '',
    shippingCity: '',
    shippingCountry: '',
    shippingPostalCode: '',
    preferredPort: '',
    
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

  const handleSubmitOrder = async () => {
    if (!formData.termsAccepted) {
      alert('Please accept the terms and conditions')
      return
    }

    setIsSubmitting(true)

    try {
      const totals = calculateTotals()
      
      // Prepare order data
      const orderData = {
        inquiryType: 'quote',
        name: formData.contactPerson,
        email: formData.email,
        phone: formData.phone,
        company: formData.companyName,
        country: formData.country,
        productInterest: 'Bulk Order',
        subject: `Bulk Order Request - ${state.totalItems} items`,
        message: `
BULK ORDER REQUEST

Company Information:
- Company: ${formData.companyName}
- Contact Person: ${formData.contactPerson}
- Business Type: ${formData.businessType}
- Registration Number: ${formData.registrationNumber}
- Tax ID: ${formData.taxId}

Contact Information:
- Email: ${formData.email}
- Phone: ${formData.phone}
- Address: ${formData.address}, ${formData.city}, ${formData.country} ${formData.postalCode}

Shipping Information:
- Shipping Address: ${formData.shippingAddress}, ${formData.shippingCity}, ${formData.shippingCountry} ${formData.shippingPostalCode}
- Preferred Port: ${formData.preferredPort}
- Delivery Timeline: ${formData.deliveryTimeline}

ORDER DETAILS:
${state.items.map(item => `
- ${item.name}
  Quantity: ${item.quantity} ${item.unit}
  Unit Price: ₹${item.price.toLocaleString()}
  Total: ₹${(item.price * item.quantity).toLocaleString()}
  Specifications: ${item.specifications || 'Standard'}
`).join('\n')}

ORDER SUMMARY:
- Total Items: ${state.totalItems}
- Subtotal: ₹${totals.subtotal.toLocaleString()}
- Estimated Shipping: ₹${totals.estimatedShipping.toLocaleString()}
- Processing Fee: ₹${totals.processingFee.toLocaleString()}
- ESTIMATED TOTAL: ₹${totals.total.toLocaleString()}

Payment Method: ${paymentMethod.replace('_', ' ').toUpperCase()}
Special Requirements: ${formData.specialRequirements || 'None'}

Note: This is a quote request. Final pricing will be confirmed based on current market rates, quantity, and shipping requirements.
        `,
        
        // Order specific fields
        productType: `Bulk Order (${state.items.length} different products)`,
        quantity: `${state.totalItems} total items`,
        budget: `₹${totals.total.toLocaleString()} (estimated)`,
        timeline: formData.deliveryTimeline,
        specifications: `Payment Method: ${paymentMethod}, Special Requirements: ${formData.specialRequirements || 'None'}`
      }

      // Submit to contact API
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData)
      })

      const result = await response.json()

      if (response.ok) {
        // Clear cart and redirect to success page
        cartHelpers.clearCart(dispatch)
        router.push(`/payment/success?inquiryId=${result.inquiryId}`)
      } else {
        throw new Error(result.error || 'Failed to submit order')
      }
    } catch (error) {
      console.error('Order submission error:', error)
      alert('Failed to submit order. Please try again or contact us directly.')
    } finally {
      setIsSubmitting(false)
    }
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
            Complete Your Order
          </h1>
          <p className="text-gray-600 mt-2">
            Please provide your information to receive a detailed quote
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Order Form */}
          <div className="lg:col-span-2 space-y-8">
            {/* Company Information */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold text-heritage-brown mb-4 flex items-center">
                <Building className="w-5 h-5 mr-2" />
                Company Information
              </h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Company Name *
                  </label>
                  <input
                    type="text"
                    name="companyName"
                    required
                    value={formData.companyName}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heritage-burgundy focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Contact Person *
                  </label>
                  <input
                    type="text"
                    name="contactPerson"
                    required
                    value={formData.contactPerson}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heritage-burgundy focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Business Type *
                  </label>
                  <select
                    name="businessType"
                    value={formData.businessType}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heritage-burgundy focus:border-transparent"
                  >
                    <option value="importer">Importer</option>
                    <option value="distributor">Distributor</option>
                    <option value="retailer">Retailer</option>
                    <option value="manufacturer">Manufacturer</option>
                    <option value="restaurant">Restaurant/Hotel</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Registration Number
                  </label>
                  <input
                    type="text"
                    name="registrationNumber"
                    value={formData.registrationNumber}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heritage-burgundy focus:border-transparent"
                  />
                </div>
              </div>
            </div>

            {/* Contact Information */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold text-heritage-brown mb-4 flex items-center">
                <Mail className="w-5 h-5 mr-2" />
                Contact Information
              </h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    name="email"
                    required
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heritage-burgundy focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heritage-burgundy focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Country *
                  </label>
                  <input
                    type="text"
                    name="country"
                    required
                    value={formData.country}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heritage-burgundy focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    City *
                  </label>
                  <input
                    type="text"
                    name="city"
                    required
                    value={formData.city}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heritage-burgundy focus:border-transparent"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Address *
                  </label>
                  <textarea
                    name="address"
                    required
                    rows={3}
                    value={formData.address}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heritage-burgundy focus:border-transparent"
                  />
                </div>
              </div>
            </div>

            {/* Shipping Information */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold text-heritage-brown mb-4 flex items-center">
                <Truck className="w-5 h-5 mr-2" />
                Shipping Information
              </h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Preferred Port
                  </label>
                  <select
                    name="preferredPort"
                    value={formData.preferredPort}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heritage-burgundy focus:border-transparent"
                  >
                    <option value="">Select Preferred Port</option>
                    <option value="mumbai">Mumbai (JNPT)</option>
                    <option value="chennai">Chennai</option>
                    <option value="kolkata">Kolkata</option>
                    <option value="delhi">Delhi (ICD)</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Delivery Timeline
                  </label>
                  <select
                    name="deliveryTimeline"
                    value={formData.deliveryTimeline}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heritage-burgundy focus:border-transparent"
                  >
                    <option value="urgent">Urgent (15-30 days)</option>
                    <option value="standard">Standard (30-45 days)</option>
                    <option value="flexible">Flexible (45-60 days)</option>
                  </select>
                </div>
              </div>
              
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Special Requirements
                </label>
                <textarea
                  name="specialRequirements"
                  rows={3}
                  value={formData.specialRequirements}
                  onChange={handleInputChange}
                  placeholder="Any special packaging, certifications, or other requirements..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-heritage-burgundy focus:border-transparent"
                />
              </div>
            </div>

            {/* Payment Method */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-semibold text-heritage-brown mb-4 flex items-center">
                <CreditCard className="w-5 h-5 mr-2" />
                Payment Method
              </h2>
              <div className="space-y-3">
                <label className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="bank_transfer"
                    checked={paymentMethod === 'bank_transfer'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="text-heritage-burgundy"
                  />
                  <span>Bank Transfer (Wire Transfer)</span>
                </label>
                <label className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="letter_of_credit"
                    checked={paymentMethod === 'letter_of_credit'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="text-heritage-burgundy"
                  />
                  <span>Letter of Credit (L/C)</span>
                </label>
                <label className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="advance_payment"
                    checked={paymentMethod === 'advance_payment'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="text-heritage-burgundy"
                  />
                  <span>Advance Payment (50% + 50% on shipment)</span>
                </label>
              </div>
            </div>

            {/* Terms */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <label className="flex items-start space-x-3 cursor-pointer">
                <input
                  type="checkbox"
                  name="termsAccepted"
                  checked={formData.termsAccepted}
                  onChange={handleInputChange}
                  className="mt-1 text-heritage-burgundy"
                  required
                />
                <span className="text-sm text-gray-700">
                  I agree to the terms and conditions, and I understand this is a quote request. 
                  Final pricing and terms will be confirmed by Kaashirath sales team.
                </span>
              </label>
            </div>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-8">
              <h2 className="text-xl font-semibold text-heritage-brown mb-4">
                Order Summary
              </h2>
              
              {/* Cart Items */}
              <div className="space-y-3 mb-6 max-h-60 overflow-y-auto">
                {state.items.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <div className="flex-1">
                      <p className="font-medium">{item.name}</p>
                      <p className="text-gray-600">{item.quantity} {item.unit} × ₹{item.price.toLocaleString()}</p>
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
                  <span>Estimated Total:</span>
                  <span>₹{totals.total.toLocaleString()}</span>
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  * Final pricing will be confirmed based on current market rates and shipping requirements
                </p>
              </div>

              {/* Submit Button */}
              <button
                onClick={handleSubmitOrder}
                disabled={isSubmitting || !formData.termsAccepted}
                className="w-full mt-6 bg-heritage-burgundy hover:bg-heritage-brown disabled:bg-gray-400 text-white font-bold py-3 px-4 rounded-lg transition-colors disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Submitting...' : 'Request Quote & Place Order'}
              </button>

              {/* Security Info */}
              <div className="mt-4 flex items-center justify-center text-sm text-gray-600">
                <Shield className="w-4 h-4 mr-1" />
                <span>Secure & Encrypted</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
