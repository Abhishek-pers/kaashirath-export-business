'use client'

import React, { useState } from 'react'
import { PaymentUtils, PAYMENT_CONFIG } from '@/lib/paymentConfig'
import { motion } from 'framer-motion'
import { Copy, Check, Building2, Globe, Clock, AlertTriangle } from 'lucide-react'

interface WireTransferInstructionsProps {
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

const WireTransferInstructions: React.FC<WireTransferInstructionsProps> = ({
  orderData,
  customerInfo,
  onSuccess,
  onError,
  setIsProcessing
}) => {
  const [copiedField, setCopiedField] = useState<string>('')
  const [confirmationSent, setConfirmationSent] = useState(false)

  const copyToClipboard = async (text: string, field: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedField(field)
      setTimeout(() => setCopiedField(''), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  const handleConfirmTransfer = async () => {
    setIsProcessing(true)
    
    try {
      // Send confirmation email and create pending order
      const response = await fetch('/api/payment/wire-transfer/confirm', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          orderId: orderData.orderId,
          amount: orderData.amount,
          currency: orderData.currency,
          customerInfo
        })
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Failed to process wire transfer request')
      }

      setConfirmationSent(true)
      onSuccess({
        paymentMethod: 'wire_transfer',
        status: 'pending',
        orderId: orderData.orderId,
        reference: result.reference
      })
    } catch (err: any) {
      onError(err)
    } finally {
      setIsProcessing(false)
    }
  }

  const bankDetails = [
    {
      label: 'Bank Name',
      value: PAYMENT_CONFIG.swift.bankName,
      field: 'bankName'
    },
    {
      label: 'SWIFT Code',
      value: PAYMENT_CONFIG.swift.bankCode,
      field: 'swiftCode'
    },
    {
      label: 'Account Number',
      value: PAYMENT_CONFIG.swift.accountNumber,
      field: 'accountNumber'
    },
    {
      label: 'Branch Address',
      value: PAYMENT_CONFIG.swift.branchAddress,
      field: 'branchAddress'
    },
    {
      label: 'Beneficiary Name',
      value: 'Kaashirath Export Business',
      field: 'beneficiary'
    },
    {
      label: 'Payment Reference',
      value: `KE-${orderData.orderId}`,
      field: 'reference'
    }
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <Building2 className="h-12 w-12 mx-auto mb-4 text-blue-600" />
        <h3 className="text-xl font-semibold mb-2">Wire Transfer Instructions</h3>
        <p className="text-gray-600">
          Use the following details to send your international wire transfer
        </p>
      </div>

      {/* Important Notice */}
      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
        <div className="flex items-start">
          <AlertTriangle className="h-5 w-5 text-amber-600 mt-0.5 mr-3" />
          <div>
            <h4 className="font-semibold text-amber-800 mb-1">Important Notice</h4>
            <ul className="text-amber-700 text-sm space-y-1">
              <li>• Wire transfers typically take 3-5 business days to process</li>
              <li>• Include the payment reference in your transfer</li>
              <li>• Your order will be processed once payment is received</li>
              <li>• Transfer fees may apply from your bank</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Payment Amount */}
      <div className="bg-blue-50 rounded-lg p-4">
        <div className="flex justify-between items-center">
          <span className="font-medium">Transfer Amount:</span>
          <span className="text-2xl font-bold text-blue-600">
            {PaymentUtils.formatCurrency(orderData.amount, orderData.currency)}
          </span>
        </div>
        <p className="text-sm text-gray-600 mt-2">
          Please transfer the exact amount to avoid delays in processing
        </p>
      </div>

      {/* Bank Details */}
      <div className="bg-white border border-gray-200 rounded-lg">
        <div className="p-4 border-b border-gray-200">
          <h4 className="font-semibold text-gray-900">Bank Transfer Details</h4>
        </div>
        <div className="divide-y divide-gray-200">
          {bankDetails.map((detail, index) => (
            <div key={index} className="p-4 flex justify-between items-center">
              <div>
                <span className="font-medium text-gray-700">{detail.label}:</span>
                <div className="text-gray-900 font-mono text-sm mt-1">
                  {detail.value}
                </div>
              </div>
              <button
                onClick={() => copyToClipboard(detail.value, detail.field)}
                className="p-2 text-gray-500 hover:text-blue-600 transition-colors"
                title="Copy to clipboard"
              >
                {copiedField === detail.field ? (
                  <Check className="h-4 w-4 text-green-600" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Customer Information */}
      <div className="bg-gray-50 rounded-lg p-4">
        <h4 className="font-medium text-gray-900 mb-2">Your Information</h4>
        <div className="space-y-1 text-sm text-gray-600">
          <p><strong>Name:</strong> {customerInfo.name}</p>
          <p><strong>Email:</strong> {customerInfo.email}</p>
          <p><strong>Order ID:</strong> {orderData.orderId}</p>
        </div>
      </div>

      {/* Processing Steps */}
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <h4 className="font-medium text-green-800 mb-3">Next Steps</h4>
        <div className="space-y-3">
          <div className="flex items-start">
            <div className="bg-green-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-semibold mr-3 mt-0.5">
              1
            </div>
            <div>
              <p className="font-medium text-green-800">Send Wire Transfer</p>
              <p className="text-green-700 text-sm">
                Use the bank details above to send your payment
              </p>
            </div>
          </div>
          
          <div className="flex items-start">
            <div className="bg-green-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-semibold mr-3 mt-0.5">
              2
            </div>
            <div>
              <p className="font-medium text-green-800">Confirm Transfer</p>
              <p className="text-green-700 text-sm">
                Click the button below to notify us of your transfer
              </p>
            </div>
          </div>
          
          <div className="flex items-start">
            <div className="bg-green-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-semibold mr-3 mt-0.5">
              3
            </div>
            <div>
              <p className="font-medium text-green-800">Order Processing</p>
              <p className="text-green-700 text-sm">
                We'll process your order once payment is received
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Confirm Button */}
      {!confirmationSent ? (
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleConfirmTransfer}
          className="w-full py-4 px-6 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-colors"
        >
          <div className="flex items-center justify-center">
            <Globe className="h-5 w-5 mr-2" />
            Confirm Wire Transfer Sent
          </div>
        </motion.button>
      ) : (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center">
            <Check className="h-5 w-5 text-green-600 mr-2" />
            <span className="text-green-800 font-medium">
              Transfer confirmation received! We'll notify you once payment is verified.
            </span>
          </div>
        </div>
      )}

      {/* Processing Time */}
      <div className="flex items-center justify-center text-sm text-gray-500">
        <Clock className="h-4 w-4 mr-2" />
        <span>Expected processing time: 3-5 business days</span>
      </div>

      {/* Support Contact */}
      <div className="text-center text-sm text-gray-500">
        <p>
          Questions about your transfer? Contact us at{' '}
          <a href="mailto:payments@kaashirath.com" className="text-blue-600 hover:underline">
            payments@kaashirath.com
          </a>
        </p>
      </div>
    </div>
  )
}

export default WireTransferInstructions
