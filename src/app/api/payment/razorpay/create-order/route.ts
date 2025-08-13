import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'

const Razorpay = require('razorpay')

const razorpay = new Razorpay({
  key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!
})

export async function POST(request: NextRequest) {
  try {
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
