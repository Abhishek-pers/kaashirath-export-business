import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'

const Razorpay = require('razorpay')

// The client used to be constructed at module scope, which runs during `next build`
// page-data collection. With no keys configured the Razorpay constructor throws and
// takes the entire build down. Constructing it lazily keeps the build independent of
// payment credentials and turns a missing key into a clean 503 at request time.
function getRazorpayClient() {
  const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID
  const keySecret = process.env.RAZORPAY_KEY_SECRET

  if (!keyId || !keySecret || keyId.startsWith('your_') || keySecret.startsWith('your_')) {
    return null
  }

  return new Razorpay({ key_id: keyId, key_secret: keySecret })
}

export async function POST(request: NextRequest) {
  try {
    const razorpay = getRazorpayClient()
    if (!razorpay) {
      return NextResponse.json(
        { error: 'Online payment is not configured. Please contact us to complete your order.' },
        { status: 503 }
      )
    }

    const { amount, currency, orderId, customerInfo } = await request.json()

    // Validate required fields
    if (!amount || !currency || !orderId || !customerInfo) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Create Razorpay order
    const options = {
      amount: Math.round(amount), // Amount in paise
      currency: currency.toUpperCase(),
      receipt: `receipt_${orderId}`,
      notes: {
        orderId,
        customerName: customerInfo.name,
        customerEmail: customerInfo.email
      }
    }

    const order = await razorpay.orders.create(options)

    // Log order creation
    console.log('Razorpay Order Created:', {
      razorpayOrderId: order.id,
      orderId,
      amount,
      currency
    })

    return NextResponse.json({
      id: order.id,
      amount: order.amount,
      currency: order.currency,
      receipt: order.receipt
    })

  } catch (error: any) {
    console.error('Razorpay Order Creation Error:', error)
    
    return NextResponse.json(
      { 
        error: error.message || 'Failed to create Razorpay order'
      },
      { status: 500 }
    )
  }
}
