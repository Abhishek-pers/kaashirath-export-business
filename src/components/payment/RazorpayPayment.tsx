'use client'

import React, { useState } from 'react'
import { PaymentUtils } from '@/lib/paymentConfig'
import { motion } from 'framer-motion'
import { CreditCard, AlertCircle, IndianRupee, Smartphone } from 'lucide-react'

interface RazorpayPaymentProps {
  orderData: {
    orderId: string
    amount: number
    currency: string
    items: Array<{
      id: string
      name: string
      quantity: number
      price: number
      category: string
    }>
  }
  customerInfo: {
    name: string
    email: string
    phone?: string
    address: {
      line1: string
      city: string
      state: string
      country: string
      postalCode: string
    }
  }
  onSuccess: (result: any) => void
  onError: (error: any) => void
  setIsProcessing: (processing: boolean) => void
}

declare global {
  interface Window {
    Razorpay: any
  }
}

const RazorpayPayment: React.FC<RazorpayPaymentProps> = ({
  orderData,
  customerInfo,
  onSuccess,
  onError,
  setIsProcessing
}) => {
  const [error, setError] = useState<string>('')
  const [isLoading, setIsLoading] = useState(false)

  const loadRazorpayScript = (): Promise<boolean> => {
    return new Promise((resolve) => {
      if (window.Razorpay) {
        resolve(true)
        return
      }

      const script = document.createElement('script')
      script.src = 'https://checkout.razorpay.com/v1/checkout.js'
      script.onload = () => resolve(true)
      script.onerror = () => resolve(false)
      document.body.appendChild(script)
    })
  }

  const handlePayment = async () => {
    setIsLoading(true)
    setIsProcessing(true)
    setError('')

    try {
      // Load Razorpay script
      const scriptLoaded = await loadRazorpayScript()
      if (!scriptLoaded) {
        throw new Error('Failed to load Razorpay SDK')
      }

      // Create order on server
      const response = await fetch('/api/payment/razorpay/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          amount: Math.round(orderData.amount * 100), // Convert to paise
          currency: orderData.currency,
          orderId: orderData.orderId,
          customerInfo
        })
      })

      const orderResponse = await response.json()

      if (!response.ok) {
        throw new Error(orderResponse.error || 'Failed to create Razorpay order')
      }

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: orderResponse.amount,
        currency: orderResponse.currency,
        name: 'Kaashirath Export Business',
        description: `Order #${orderData.orderId}`,
        order_id: orderResponse.id,
        handler: async function (response: any) {
          try {
            // Verify payment on server
            const verifyResponse = await fetch('/api/payment/razorpay/verify-payment', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                orderId: orderData.orderId
              })
            })

            const verifyData = await verifyResponse.json()

            if (!verifyResponse.ok) {
              throw new Error(verifyData.error || 'Payment verification failed')
            }

            onSuccess({
              razorpayPayment: response,
              paymentMethod: 'razorpay',
              transactionId: response.razorpay_payment_id,
              verificationData: verifyData
            })
          } catch (err: any) {
            setError(err.message)
            onError(err)
          } finally {
            setIsProcessing(false)
          }
        },
        prefill: {
          name: customerInfo.name,
          email: customerInfo.email,
          contact: customerInfo.phone || ''
        },
        notes: {
          orderId: orderData.orderId,
          items: orderData.items.map(item => `${item.name} (${item.quantity})`).join(', ')
        },
        theme: {
          color: '#2563eb'
        },
        modal: {
          ondismiss: function() {
            setError('Payment was cancelled')
            setIsProcessing(false)
          }
        }
      }

      const rzp = new window.Razorpay(options)
      rzp.open()

    } catch (err: any) {
      setError(err.message)
      onError(err)
      setIsProcessing(false)
    } finally {
      setIsLoading(false)
    }
  }

  // Convert amount to INR if needed
  const inrAmount = orderData.currency === 'INR' 
    ? orderData.amount 
    : PaymentUtils.convertCurrency(orderData.amount, orderData.currency, 'INR')

  return (
    <div className="space-y-6">
      {/* Customer Information Display */}
      <div className="bg-gray-50 rounded-lg p-4">
        <h4 className="font-medium text-gray-900 mb-2">Customer Information</h4>
        <div className="space-y-1 text-sm text-gray-600">
          <p>{customerInfo.name}</p>
          <p>{customerInfo.email}</p>
          {customerInfo.phone && <p>{customerInfo.phone}</p>}
          <p>{customerInfo.address.line1}</p>
          <p>
            {customerInfo.address.city}, {customerInfo.address.state} {customerInfo.address.postalCode}
          </p>
          <p>{customerInfo.address.country}</p>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-red-50 border border-red-200 rounded-lg p-4"
        >
          <div className="flex items-center">
            <AlertCircle className="h-5 w-5 text-red-500 mr-2" />
            <span className="text-red-700">{error}</span>
          </div>
        </motion.div>
      )}

      {/* Payment Amount */}
      <div className="bg-blue-50 rounded-lg p-4">
        <div className="flex justify-between items-center mb-2">
          <span className="font-medium">Total Amount:</span>
          <div className="text-right">
            <div className="text-xl font-bold text-blue-600 flex items-center">
              <IndianRupee className="h-5 w-5 mr-1" />
              {PaymentUtils.formatCurrency(inrAmount, 'INR')}
            </div>
            {orderData.currency !== 'INR' && (
              <div className="text-sm text-gray-600">
                (Original: {PaymentUtils.formatCurrency(orderData.amount, orderData.currency)})
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Payment Methods Available */}
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <h4 className="font-medium text-green-800 mb-3">Available Payment Options</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <Smartphone className="h-8 w-8 mx-auto mb-2 text-green-600" />
            <span className="text-sm font-medium">UPI</span>
          </div>
          <div className="text-center">
            <CreditCard className="h-8 w-8 mx-auto mb-2 text-green-600" />
            <span className="text-sm font-medium">Cards</span>
          </div>
          <div className="text-center">
            <div className="h-8 w-8 mx-auto mb-2 bg-green-600 rounded text-white text-xs flex items-center justify-center font-bold">
              NB
            </div>
            <span className="text-sm font-medium">Net Banking</span>
          </div>
          <div className="text-center">
            <div className="h-8 w-8 mx-auto mb-2 bg-green-600 rounded text-white text-xs flex items-center justify-center font-bold">
              W
            </div>
            <span className="text-sm font-medium">Wallets</span>
          </div>
        </div>
      </div>

      {/* Order Summary */}
      <div className="bg-gray-50 rounded-lg p-4">
        <h4 className="font-medium text-gray-900 mb-3">Order Summary</h4>
        <div className="space-y-2">
          {orderData.items.map((item, index) => (
            <div key={index} className="flex justify-between text-sm">
              <span>{item.name} (x{item.quantity})</span>
              <span>
                <IndianRupee className="inline h-3 w-3" />
                {PaymentUtils.formatCurrency(
                  PaymentUtils.convertCurrency(item.price * item.quantity, orderData.currency, 'INR'), 
                  'INR'
                ).replace('₹', '')}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Pay Button */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={handlePayment}
        disabled={isLoading}
        className={`
          w-full py-4 px-6 rounded-lg font-semibold text-white transition-all
          ${isLoading
            ? 'bg-gray-400 cursor-not-allowed'
            : 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800'
          }
        `}
      >
        <div className="flex items-center justify-center">
          {isLoading ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
              Loading Razorpay...
            </>
          ) : (
            <>
              <IndianRupee className="h-5 w-5 mr-2" />
              Pay {PaymentUtils.formatCurrency(inrAmount, 'INR')}
            </>
          )}
        </div>
      </motion.button>

      {/* Razorpay Info */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="font-medium text-blue-800 mb-2">Secure Payment by Razorpay</h4>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• 256-bit SSL encryption</li>
          <li>• PCI DSS Level 1 compliant</li>
          <li>• Instant payment confirmation</li>
          <li>• Supports all major Indian banks</li>
        </ul>
      </div>

      {/* Contact Support */}
      <div className="text-center text-sm text-gray-500">
        <p>
          Need help? Contact our support team at{' '}
          <a href="mailto:support@kaashirath.com" className="text-blue-600 hover:underline">
            support@kaashirath.com
          </a>
        </p>
      </div>
    </div>
  )
}

export default RazorpayPayment
