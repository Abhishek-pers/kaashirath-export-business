'use client'

import React, { useState } from 'react'
import { Elements } from '@stripe/react-stripe-js'
import { PayPalScriptProvider } from '@paypal/react-paypal-js'
import { stripePromise, PAYMENT_CONFIG, PAYMENT_METHODS, PaymentUtils } from '@/lib/paymentConfig'
import StripePayment from './StripePayment'
import PayPalPayment from './PayPalPayment'
import RazorpayPayment from './RazorpayPayment'
import WireTransferInstructions from './WireTransferInstructions'
import BankTransferInstructions from './BankTransferInstructions'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  CreditCard, 
  Banknote, 
  Building2, 
  Globe, 
  Shield, 
  CheckCircle, 
  AlertCircle,
  Clock,
  Calculator
} from 'lucide-react'

interface PaymentGatewayProps {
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
  onPaymentSuccess: (result: any) => void
  onPaymentError: (error: any) => void
}

const PaymentGateway: React.FC<PaymentGatewayProps> = ({
  orderData,
  customerInfo,
  onPaymentSuccess,
  onPaymentError
}) => {
  const [selectedMethod, setSelectedMethod] = useState<string>('')
  const [isProcessing, setIsProcessing] = useState(false)
  const [showFeeCalculator, setShowFeeCalculator] = useState(false)

  // Get available payment methods for current currency
  const availableMethods = PaymentUtils.getAvailableMethodsForCurrency(orderData.currency)

  // Calculate fees for each method
  const methodsWithFees = availableMethods.map(method => ({
    ...method,
    calculatedFee: PaymentUtils.calculateFees(orderData.amount, method, orderData.currency),
    totalAmount: orderData.amount + PaymentUtils.calculateFees(orderData.amount, method, orderData.currency)
  }))

  const handleMethodSelect = (methodId: string) => {
    setSelectedMethod(methodId)
  }

  const renderPaymentForm = () => {
    if (!selectedMethod) return null

    const method = PAYMENT_METHODS.find(m => m.id === selectedMethod)
    if (!method) return null

    const commonProps = {
      orderData,
      customerInfo,
      onSuccess: onPaymentSuccess,
      onError: onPaymentError,
      setIsProcessing
    }

    switch (method.id) {
      case 'stripe_card':
        return (
          <Elements stripe={stripePromise}>
            <StripePayment {...commonProps} />
          </Elements>
        )
      
      case 'paypal':
        return (
          <PayPalScriptProvider options={{
            clientId: PAYMENT_CONFIG.paypal.clientId,
            currency: orderData.currency,
            intent: 'capture'
          }}>
            <PayPalPayment {...commonProps} />
          </PayPalScriptProvider>
        )
      
      case 'razorpay':
        return <RazorpayPayment {...commonProps} />
      
      case 'wire_transfer':
        return <WireTransferInstructions {...commonProps} />
      
      case 'bank_transfer':
        return <BankTransferInstructions {...commonProps} />
      
      default:
        return null
    }
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">
          Secure Payment Gateway
        </h2>
        <p className="text-gray-600">
          Choose your preferred payment method for international transactions
        </p>
        <div className="flex items-center justify-center mt-4 space-x-4">
          <div className="flex items-center text-green-600">
            <Shield className="h-5 w-5 mr-2" />
            <span className="text-sm">SSL Encrypted</span>
          </div>
          <div className="flex items-center text-blue-600">
            <Globe className="h-5 w-5 mr-2" />
            <span className="text-sm">Global Payments</span>
          </div>
        </div>
      </div>

      {/* Order Summary */}
      <div className="bg-gray-50 rounded-lg p-6 mb-8">
        <h3 className="text-lg font-semibold mb-4">Order Summary</h3>
        <div className="space-y-2">
          {orderData.items.map((item, index) => (
            <div key={index} className="flex justify-between">
              <span>{item.name} (x{item.quantity})</span>
              <span>{PaymentUtils.formatCurrency(item.price * item.quantity, orderData.currency)}</span>
            </div>
          ))}
          <div className="border-t pt-2 mt-4">
            <div className="flex justify-between font-semibold text-lg">
              <span>Subtotal</span>
              <span>{PaymentUtils.formatCurrency(orderData.amount, orderData.currency)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Methods */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold">Payment Methods</h3>
          <button
            onClick={() => setShowFeeCalculator(!showFeeCalculator)}
            className="flex items-center text-blue-600 hover:text-blue-800"
          >
            <Calculator className="h-4 w-4 mr-1" />
            Fee Calculator
          </button>
        </div>

        {/* Fee Calculator */}
        <AnimatePresence>
          {showFeeCalculator && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-blue-50 rounded-lg p-4 mb-6"
            >
              <h4 className="font-semibold mb-3">Processing Fees Comparison</h4>
              <div className="grid gap-3">
                {methodsWithFees.map((method) => (
                  <div key={method.id} className="flex justify-between items-center">
                    <span className="flex items-center">
                      <span className="mr-2">{method.icon}</span>
                      {method.name}
                    </span>
                    <div className="text-right">
                      <div className="font-semibold">
                        {PaymentUtils.formatCurrency(method.totalAmount, orderData.currency)}
                      </div>
                      <div className="text-sm text-gray-600">
                        (Fee: {PaymentUtils.formatCurrency(method.calculatedFee, orderData.currency)})
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Payment Method Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {methodsWithFees.map((method) => (
            <motion.div
              key={method.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`
                border-2 rounded-lg p-4 cursor-pointer transition-all
                ${selectedMethod === method.id 
                  ? 'border-blue-500 bg-blue-50' 
                  : 'border-gray-200 hover:border-gray-300'
                }
              `}
              onClick={() => handleMethodSelect(method.id)}
            >
              <div className="text-center">
                <div className="text-3xl mb-2">{method.icon}</div>
                <h4 className="font-semibold text-lg mb-1">{method.name}</h4>
                <p className="text-gray-600 text-sm mb-3">{method.description}</p>
                
                <div className="space-y-2">
                  <div className="flex items-center justify-center text-sm">
                    <Clock className="h-4 w-4 mr-1 text-gray-500" />
                    <span>{method.processingTime}</span>
                  </div>
                  
                  <div className="font-semibold text-lg">
                    {PaymentUtils.formatCurrency(method.totalAmount, orderData.currency)}
                  </div>
                  
                  {method.calculatedFee > 0 && (
                    <div className="text-xs text-gray-500">
                      +{PaymentUtils.formatCurrency(method.calculatedFee, orderData.currency)} fee
                    </div>
                  )}
                </div>

                {selectedMethod === method.id && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="mt-3"
                  >
                    <CheckCircle className="h-6 w-6 text-blue-500 mx-auto" />
                  </motion.div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Payment Form */}
      <AnimatePresence>
        {selectedMethod && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white border border-gray-200 rounded-lg p-6"
          >
            <div className="flex items-center mb-6">
              <div className="text-2xl mr-3">
                {PAYMENT_METHODS.find(m => m.id === selectedMethod)?.icon}
              </div>
              <div>
                <h3 className="text-xl font-semibold">
                  {PAYMENT_METHODS.find(m => m.id === selectedMethod)?.name}
                </h3>
                <p className="text-gray-600">
                  Complete your secure payment
                </p>
              </div>
            </div>

            {renderPaymentForm()}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Security Notice */}
      <div className="mt-8 bg-green-50 border border-green-200 rounded-lg p-4">
        <div className="flex items-start">
          <Shield className="h-5 w-5 text-green-600 mt-0.5 mr-3" />
          <div>
            <h4 className="font-semibold text-green-800 mb-1">
              Secure Payment Processing
            </h4>
            <p className="text-green-700 text-sm">
              All transactions are encrypted with industry-standard SSL technology. 
              Your payment information is processed securely and never stored on our servers.
            </p>
          </div>
        </div>
      </div>

      {/* Processing Overlay */}
      <AnimatePresence>
        {isProcessing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          >
            <div className="bg-white rounded-lg p-8 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <h3 className="text-lg font-semibold mb-2">Processing Payment</h3>
              <p className="text-gray-600">Please wait while we process your payment...</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default PaymentGateway
