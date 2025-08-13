'use client'

import React, { useState } from 'react'
import { PayPalButtons, usePayPalScriptReducer } from '@paypal/react-paypal-js'
import { PaymentUtils } from '@/lib/paymentConfig'
import { motion } from 'framer-motion'
import { Loader2, AlertCircle, CheckCircle } from 'lucide-react'

interface PayPalPaymentProps {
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

const PayPalPayment: React.FC<PayPalPaymentProps> = ({
  orderData,
  customerInfo,
  onSuccess,
  onError,
  setIsProcessing
}) => {
  const [{ isPending }] = usePayPalScriptReducer()
  const [error, setError] = useState<string>('')

  const createOrder = async () => {
    try {
      const response = await fetch('/api/payment/paypal/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          orderId: orderData.orderId,
          amount: orderData.amount,
          currency: orderData.currency,
          items: orderData.items,
          customerInfo
        })
      })

      const orderData_response = await response.json()

      if (!response.ok) {
        throw new Error(orderData_response.error || 'Failed to create PayPal order')
      }

      return orderData_response.id
    } catch (err: any) {
      setError(err.message)
      onError(err)
      throw err
    }
  }

  const onApprove = async (data: any) => {
    setIsProcessing(true)
    setError('')

    try {
      const response = await fetch('/api/payment/paypal/capture-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          orderID: data.orderID,
          orderId: orderData.orderId
        })
      })

      const captureData = await response.json()

      if (!response.ok) {
        throw new Error(captureData.error || 'Failed to capture PayPal payment')
      }

      onSuccess({
        paypalOrder: captureData,
        paymentMethod: 'paypal',
        transactionId: data.orderID
      })
    } catch (err: any) {
      setError(err.message)
      onError(err)
    } finally {
      setIsProcessing(false)
    }
  }

  const onErrorHandler = (err: any) => {
    setError('PayPal payment failed. Please try again.')
    onError(err)
  }

  const onCancel = () => {
    setError('Payment was cancelled')
  }

  if (isPending) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600">Loading PayPal...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Customer Information Display */}
      <div className="bg-gray-50 rounded-lg p-4">
        <h4 className="font-medium text-gray-900 mb-2">Customer Information</h4>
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

      {/* Order Summary */}
      <div className="bg-blue-50 rounded-lg p-4">
        <h4 className="font-medium text-gray-900 mb-3">Order Details</h4>
        <div className="space-y-2">
          {orderData.items.map((item, index) => (
            <div key={index} className="flex justify-between text-sm">
              <span>{item.name} (x{item.quantity})</span>
              <span>{PaymentUtils.formatCurrency(item.price * item.quantity, orderData.currency)}</span>
            </div>
          ))}
          <div className="border-t border-blue-200 pt-2 mt-2">
            <div className="flex justify-between font-semibold">
              <span>Total:</span>
              <span className="text-lg text-blue-600">
                {PaymentUtils.formatCurrency(orderData.amount, orderData.currency)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* PayPal Buttons */}
      <div className="space-y-4">
        <PayPalButtons
          style={{
            layout: 'vertical',
            color: 'blue',
            shape: 'rect',
            label: 'pay',
            height: 50
          }}
          createOrder={createOrder}
          onApprove={onApprove}
          onError={onErrorHandler}
          onCancel={onCancel}
        />

        {/* Alternative Payment Methods */}
        <div className="text-center">
          <p className="text-sm text-gray-600 mb-4">
            Or pay with your PayPal account balance, bank account, or debit/credit card
          </p>
        </div>
      </div>

      {/* PayPal Benefits */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <h4 className="font-medium text-yellow-800 mb-2">PayPal Protection</h4>
        <ul className="text-sm text-yellow-700 space-y-1">
          <li className="flex items-center">
            <CheckCircle className="h-4 w-4 mr-2 text-yellow-600" />
            Buyer Protection included
          </li>
          <li className="flex items-center">
            <CheckCircle className="h-4 w-4 mr-2 text-yellow-600" />
            Your financial information is never shared
          </li>
          <li className="flex items-center">
            <CheckCircle className="h-4 w-4 mr-2 text-yellow-600" />
            Fast and secure checkout
          </li>
        </ul>
      </div>

      {/* Security Notice */}
      <div className="text-center text-sm text-gray-500">
        <p>
          By completing your purchase, you agree to PayPal's{' '}
          <a href="https://www.paypal.com/us/webapps/mpp/ua/useragreement-full" 
             target="_blank" 
             rel="noopener noreferrer"
             className="text-blue-600 hover:underline">
            User Agreement
          </a>
        </p>
      </div>
    </div>
  )
}

export default PayPalPayment
