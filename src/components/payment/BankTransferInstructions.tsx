'use client'

import React, { useState } from 'react'
import { PaymentUtils } from '@/lib/paymentConfig'
import { motion } from 'framer-motion'
import { Copy, Check, Building, IndianRupee, Clock, AlertCircle } from 'lucide-react'

interface BankTransferInstructionsProps {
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

const BankTransferInstructions: React.FC<BankTransferInstructionsProps> = ({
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
      // Send confirmation and create pending order
      const response = await fetch('/api/payment/bank-transfer/confirm', {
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
        throw new Error(result.error || 'Failed to process bank transfer request')
      }

      setConfirmationSent(true)
      onSuccess({
        paymentMethod: 'bank_transfer',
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

  // Convert amount to INR if needed
  const inrAmount = orderData.currency === 'INR' 
    ? orderData.amount 
    : PaymentUtils.convertCurrency(orderData.amount, orderData.currency, 'INR')

  const bankDetails = [
    {
      label: 'Bank Name',
      value: 'State Bank of India',
      field: 'bankName'
    },
    {
      label: 'Account Name',
      value: 'Kaashirath Export Business',
      field: 'accountName'
    },
    {
      label: 'Account Number',
      value: '62345678901',
      field: 'accountNumber'
    },
    {
      label: 'IFSC Code',
      value: 'SBIN0010411',
      field: 'ifscCode'
    },
    {
      label: 'Branch',
      value: 'Varanasi Main Branch',
      field: 'branch'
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
        <Building className="h-12 w-12 mx-auto mb-4 text-green-600" />
        <h3 className="text-xl font-semibold mb-2">Bank Transfer (India)</h3>
        <p className="text-gray-600">
          Transfer funds directly to our Indian bank account
        </p>
      </div>

      {/* Important Notice */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start">
          <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5 mr-3" />
          <div>
            <h4 className="font-semibold text-blue-800 mb-1">Transfer Details</h4>
            <ul className="text-blue-700 text-sm space-y-1">
              <li>• NEFT/RTGS transfers typically process within 1-2 hours</li>
              <li>• IMPS transfers are usually instant</li>
              <li>• Include the payment reference for faster processing</li>
              <li>• No additional fees for domestic transfers</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Payment Amount */}
      <div className="bg-green-50 rounded-lg p-4">
        <div className="flex justify-between items-center mb-2">
          <span className="font-medium">Transfer Amount:</span>
          <div className="text-right">
            <div className="text-2xl font-bold text-green-600 flex items-center">
              <IndianRupee className="h-6 w-6 mr-1" />
              {PaymentUtils.formatCurrency(inrAmount, 'INR').replace('₹', '')}
            </div>
            {orderData.currency !== 'INR' && (
              <div className="text-sm text-gray-600">
                (Original: {PaymentUtils.formatCurrency(orderData.amount, orderData.currency)})
              </div>
            )}
          </div>
        </div>
        <p className="text-sm text-gray-600">
          Transfer the exact amount to avoid processing delays
        </p>
      </div>

      {/* Bank Details */}
      <div className="bg-white border border-gray-200 rounded-lg">
        <div className="p-4 border-b border-gray-200">
          <h4 className="font-semibold text-gray-900">Bank Account Details</h4>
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
                className="p-2 text-gray-500 hover:text-green-600 transition-colors"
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

      {/* Transfer Methods */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <h4 className="font-semibold text-gray-900 mb-2">NEFT</h4>
          <p className="text-sm text-gray-600 mb-2">National Electronic Funds Transfer</p>
          <div className="flex items-center text-green-600">
            <Clock className="h-4 w-4 mr-1" />
            <span className="text-sm">1-2 hours</span>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <h4 className="font-semibold text-gray-900 mb-2">RTGS</h4>
          <p className="text-sm text-gray-600 mb-2">Real Time Gross Settlement</p>
          <div className="flex items-center text-green-600">
            <Clock className="h-4 w-4 mr-1" />
            <span className="text-sm">30 minutes</span>
          </div>
        </div>
        
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <h4 className="font-semibold text-gray-900 mb-2">IMPS</h4>
          <p className="text-sm text-gray-600 mb-2">Immediate Payment Service</p>
          <div className="flex items-center text-green-600">
            <Clock className="h-4 w-4 mr-1" />
            <span className="text-sm">Instant</span>
          </div>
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
        <h4 className="font-medium text-green-800 mb-3">How to Transfer</h4>
        <div className="space-y-3">
          <div className="flex items-start">
            <div className="bg-green-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-semibold mr-3 mt-0.5">
              1
            </div>
            <div>
              <p className="font-medium text-green-800">Log into Your Bank Account</p>
              <p className="text-green-700 text-sm">
                Use your net banking, mobile app, or visit branch
              </p>
            </div>
          </div>
          
          <div className="flex items-start">
            <div className="bg-green-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-semibold mr-3 mt-0.5">
              2
            </div>
            <div>
              <p className="font-medium text-green-800">Add Beneficiary</p>
              <p className="text-green-700 text-sm">
                Add our account details as a new beneficiary
              </p>
            </div>
          </div>
          
          <div className="flex items-start">
            <div className="bg-green-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-semibold mr-3 mt-0.5">
              3
            </div>
            <div>
              <p className="font-medium text-green-800">Transfer Funds</p>
              <p className="text-green-700 text-sm">
                Transfer the exact amount with the payment reference
              </p>
            </div>
          </div>
          
          <div className="flex items-start">
            <div className="bg-green-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm font-semibold mr-3 mt-0.5">
              4
            </div>
            <div>
              <p className="font-medium text-green-800">Confirm Transfer</p>
              <p className="text-green-700 text-sm">
                Click the button below to notify us
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* QR Code for UPI (Optional) */}
      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
        <h4 className="font-medium text-purple-800 mb-2">UPI Payment</h4>
        <p className="text-purple-700 text-sm mb-3">
          For smaller amounts, you can also pay via UPI: <strong>kaashirath@sbi</strong>
        </p>
        <button
          onClick={() => copyToClipboard('kaashirath@sbi', 'upi')}
          className="flex items-center text-purple-600 hover:text-purple-800"
        >
          {copiedField === 'upi' ? (
            <Check className="h-4 w-4 mr-1" />
          ) : (
            <Copy className="h-4 w-4 mr-1" />
          )}
          Copy UPI ID
        </button>
      </div>

      {/* Confirm Button */}
      {!confirmationSent ? (
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleConfirmTransfer}
          className="w-full py-4 px-6 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-lg transition-colors"
        >
          <div className="flex items-center justify-center">
            <IndianRupee className="h-5 w-5 mr-2" />
            Confirm Bank Transfer Sent
          </div>
        </motion.button>
      ) : (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center">
            <Check className="h-5 w-5 text-green-600 mr-2" />
            <span className="text-green-800 font-medium">
              Transfer confirmation received! We'll verify payment and process your order.
            </span>
          </div>
        </div>
      )}

      {/* Processing Time */}
      <div className="flex items-center justify-center text-sm text-gray-500">
        <Clock className="h-4 w-4 mr-2" />
        <span>Expected verification time: 1-2 business days</span>
      </div>

      {/* Support Contact */}
      <div className="text-center text-sm text-gray-500">
        <p>
          Need assistance? WhatsApp us at{' '}
          <a href="https://wa.me/919876543210" className="text-green-600 hover:underline">
            +91 98765 43210
          </a>
        </p>
      </div>
    </div>
  )
}

export default BankTransferInstructions
