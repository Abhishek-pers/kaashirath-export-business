'use client'

import React, { useState } from 'react'
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js'
import { PaymentUtils } from '@/lib/paymentConfig'
import { motion } from 'framer-motion'
import { CreditCard, Lock, AlertCircle, CheckCircle } from 'lucide-react'

interface StripePaymentProps {
  orderData: {
    orderId: string
    amount: number
    currency: string
  }
  customerInfo: {
    name: string
    email: string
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

const StripePayment: React.FC<StripePaymentProps> = ({
  orderData,
  customerInfo,
  onSuccess,
  onError,
  setIsProcessing
}) => {
  const stripe = useStripe()
  const elements = useElements()
  const [error, setError] = useState<string>('')
  const [cardComplete, setCardComplete] = useState(false)

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    
    if (!stripe || !elements) {
      setError('Stripe has not loaded yet. Please try again.')
      return
    }

    const cardElement = elements.getElement(CardElement)
    if (!cardElement) {
      setError('Card element not found')
      return
    }

    setIsProcessing(true)
    setError('')

    try {
      // Create payment method
      const { error: methodError, paymentMethod } = await stripe.createPaymentMethod({
        type: 'card',
        card: cardElement,
        billing_details: {
          name: customerInfo.name,
          email: customerInfo.email,
          address: {
            line1: customerInfo.address.line1,
            city: customerInfo.address.city,
            state: customerInfo.address.state,
            country: customerInfo.address.country,
            postal_code: customerInfo.address.postalCode
          }
        }
      })

      if (methodError) {
        throw new Error(methodError.message)
      }

      // Create payment intent on server
      const response = await fetch('/api/payment/stripe/create-intent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          amount: Math.round(orderData.amount * 100), // Convert to cents
          currency: orderData.currency.toLowerCase(),
          orderId: orderData.orderId,
          paymentMethodId: paymentMethod.id,
          customerInfo
        })
      })

      const intentData = await response.json()

      if (!response.ok) {
        throw new Error(intentData.error || 'Failed to create payment intent')
      }

      // Confirm payment
      const { error: confirmError, paymentIntent } = await stripe.confirmCardPayment(
        intentData.clientSecret,
        {
          payment_method: paymentMethod.id
        }
      )

      if (confirmError) {
        throw new Error(confirmError.message)
      }

      if (paymentIntent.status === 'succeeded') {
        onSuccess({
          paymentIntent,
          paymentMethod: 'stripe_card',
          transactionId: paymentIntent.id
        })
      } else {
        throw new Error('Payment was not successful')
      }

    } catch (err: any) {
      setError(err.message || 'Payment failed')
      onError(err)
    } finally {
      setIsProcessing(false)
    }
  }

  const cardElementOptions = {
    style: {
      base: {
        fontSize: '16px',
        color: '#424770',
        '::placeholder': {
          color: '#aab7c4',
        },
        fontFamily: 'Inter, system-ui, sans-serif',
      },
      invalid: {
        color: '#9e2146',
      },
    },
    hidePostalCode: false,
  }

  return (
    <div className="space-y-6">
      {/* Card Information */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          <CreditCard className="inline h-4 w-4 mr-2" />
          Card Information
        </label>
        <div className="border border-gray-300 rounded-lg p-4 bg-white">
          <CardElement
            options={cardElementOptions}
            onChange={(event) => {
              setCardComplete(event.complete)
              if (event.error) {
                setError(event.error.message)
              } else {
                setError('')
              }
            }}
          />
        </div>
      </div>

      {/* Customer Information Display */}
      <div className="bg-gray-50 rounded-lg p-4">
        <h4 className="font-medium text-gray-900 mb-2">Billing Information</h4>
        <div className="space-y-1 text-sm text-gray-600">
          <p>{customerInfo.name}</p>
          <p>{customerInfo.email}</p>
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

      {/* Payment Summary */}
      <div className="bg-blue-50 rounded-lg p-4">
        <div className="flex justify-between items-center mb-2">
          <span className="font-medium">Total Amount:</span>
          <span className="text-xl font-bold text-blue-600">
            {PaymentUtils.formatCurrency(orderData.amount, orderData.currency)}
          </span>
        </div>
        <p className="text-sm text-gray-600">
          You will be charged in {orderData.currency}
        </p>
      </div>

      {/* Submit Button */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        type="submit"
        disabled={!stripe || !cardComplete}
        onClick={handleSubmit}
        className={`
          w-full py-4 px-6 rounded-lg font-semibold text-white transition-all
          ${stripe && cardComplete
            ? 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800'
            : 'bg-gray-400 cursor-not-allowed'
          }
        `}
      >
        <div className="flex items-center justify-center">
          {stripe && cardComplete ? (
            <>
              <Lock className="h-5 w-5 mr-2" />
              Pay {PaymentUtils.formatCurrency(orderData.amount, orderData.currency)}
            </>
          ) : (
            <>
              <CreditCard className="h-5 w-5 mr-2" />
              Enter Card Details
            </>
          )}
        </div>
      </motion.button>

      {/* Security Notice */}
      <div className="flex items-center justify-center text-sm text-gray-500">
        <Lock className="h-4 w-4 mr-2" />
        <span>Your payment information is encrypted and secure</span>
      </div>
    </div>
  )
}

export default StripePayment
