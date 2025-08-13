import { loadStripe } from '@stripe/stripe-js'

// Payment Gateway Configuration
export const PAYMENT_CONFIG = {
  stripe: {
    publicKey: process.env.NEXT_PUBLIC_STRIPE_PUBLIC_KEY || '',
    secretKey: process.env.STRIPE_SECRET_KEY || '',
    webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || ''
  },
  paypal: {
    clientId: process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID || '',
    clientSecret: process.env.PAYPAL_CLIENT_SECRET || '',
    environment: process.env.PAYPAL_ENVIRONMENT || 'sandbox'
  },
  razorpay: {
    keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '',
    keySecret: process.env.RAZORPAY_KEY_SECRET || ''
  },
  swift: {
    bankCode: process.env.SWIFT_BANK_CODE || '',
    accountNumber: process.env.SWIFT_ACCOUNT_NUMBER || '',
    bankName: process.env.SWIFT_BANK_NAME || '',
    branchAddress: process.env.SWIFT_BRANCH_ADDRESS || ''
  },
  currencies: {
    default: process.env.DEFAULT_CURRENCY || 'USD',
    supported: (process.env.SUPPORTED_CURRENCIES || 'USD,EUR,GBP,INR').split(',')
  }
}

// Initialize Stripe
export const stripePromise = loadStripe(PAYMENT_CONFIG.stripe.publicKey)

// Payment Method Types
export interface PaymentMethod {
  id: string
  name: string
  description: string
  type: 'card' | 'paypal' | 'bank_transfer' | 'crypto' | 'wire'
  currencies: string[]
  fees: {
    percentage: number
    fixed: number
    currency: string
  }
  processingTime: string
  icon: string
  enabled: boolean
}

// Available Payment Methods
export const PAYMENT_METHODS: PaymentMethod[] = [
  {
    id: 'stripe_card',
    name: 'Credit/Debit Card',
    description: 'Visa, Mastercard, American Express',
    type: 'card',
    currencies: ['USD', 'EUR', 'GBP', 'CAD', 'AUD'],
    fees: { percentage: 2.9, fixed: 0.30, currency: 'USD' },
    processingTime: 'Instant',
    icon: '💳',
    enabled: true
  },
  {
    id: 'paypal',
    name: 'PayPal',
    description: 'Pay with your PayPal account or card',
    type: 'paypal',
    currencies: ['USD', 'EUR', 'GBP', 'CAD', 'AUD'],
    fees: { percentage: 3.49, fixed: 0.49, currency: 'USD' },
    processingTime: 'Instant',
    icon: '🅿️',
    enabled: true
  },
  {
    id: 'razorpay',
    name: 'UPI / Indian Cards',
    description: 'UPI, Net Banking, Indian Debit/Credit Cards',
    type: 'card',
    currencies: ['INR'],
    fees: { percentage: 2.0, fixed: 0, currency: 'INR' },
    processingTime: 'Instant',
    icon: '🇮🇳',
    enabled: true
  },
  {
    id: 'wire_transfer',
    name: 'Wire Transfer (SWIFT)',
    description: 'International bank transfer',
    type: 'wire',
    currencies: ['USD', 'EUR', 'GBP', 'INR'],
    fees: { percentage: 0, fixed: 25, currency: 'USD' },
    processingTime: '3-5 business days',
    icon: '🏦',
    enabled: true
  },
  {
    id: 'bank_transfer',
    name: 'Direct Bank Transfer',
    description: 'Local bank transfer (India)',
    type: 'bank_transfer',
    currencies: ['INR'],
    fees: { percentage: 0, fixed: 0, currency: 'INR' },
    processingTime: '1-2 business days',
    icon: '🏛️',
    enabled: true
  }
]

// Currency Exchange Rates (in production, fetch from API)
export const EXCHANGE_RATES: Record<string, number> = {
  'USD': 1.0,
  'EUR': 0.85,
  'GBP': 0.73,
  'INR': 83.50,
  'CAD': 1.25,
  'AUD': 1.35
}

// Payment Utilities
export class PaymentUtils {
  static convertCurrency(amount: number, fromCurrency: string, toCurrency: string): number {
    if (fromCurrency === toCurrency) return amount
    
    const fromRate = EXCHANGE_RATES[fromCurrency] || 1
    const toRate = EXCHANGE_RATES[toCurrency] || 1
    
    // Convert to USD first, then to target currency
    const usdAmount = amount / fromRate
    return usdAmount * toRate
  }

  static formatCurrency(amount: number, currency: string): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2
    }).format(amount)
  }

  static calculateFees(amount: number, paymentMethod: PaymentMethod, currency: string): number {
    const convertedAmount = this.convertCurrency(amount, currency, paymentMethod.fees.currency)
    const percentageFee = convertedAmount * (paymentMethod.fees.percentage / 100)
    const totalFee = percentageFee + paymentMethod.fees.fixed
    
    // Convert back to original currency
    return this.convertCurrency(totalFee, paymentMethod.fees.currency, currency)
  }

  static getAvailableMethodsForCurrency(currency: string): PaymentMethod[] {
    return PAYMENT_METHODS.filter(method => 
      method.enabled && method.currencies.includes(currency)
    )
  }

  static generateOrderId(): string {
    const timestamp = Date.now()
    const random = Math.random().toString(36).substr(2, 9)
    return `KE_${timestamp}_${random}`
  }

  static validateAmount(amount: number, currency: string): boolean {
    const minAmounts: Record<string, number> = {
      'USD': 10,
      'EUR': 10,
      'GBP': 8,
      'INR': 500,
      'CAD': 15,
      'AUD': 15
    }
    
    return amount >= (minAmounts[currency] || 10)
  }
}

// Payment Intent Interface
export interface PaymentIntent {
  id: string
  orderId: string
  amount: number
  currency: string
  paymentMethodId: string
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
  items: Array<{
    id: string
    name: string
    quantity: number
    price: number
    category: string
  }>
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled'
  createdAt: Date
  updatedAt: Date
  metadata?: Record<string, any>
}

export default PaymentUtils
