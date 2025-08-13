import { NextRequest, NextResponse } from 'next/server'
import Stripe from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-06-20'
})

export async function POST(request: NextRequest) {
  try {
    const { amount, currency, orderId, paymentMethodId, customerInfo } = await request.json()

    // Validate required fields
    if (!amount || !currency || !orderId || !customerInfo) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Create payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount), // Amount in smallest currency unit
      currency: currency.toLowerCase(),
      payment_method_types: ['card'],
      metadata: {
        orderId,
        customerName: customerInfo.name,
        customerEmail: customerInfo.email
      },
      receipt_email: customerInfo.email,
      description: `Order #${orderId} - Kaashirath Export Business`,
      shipping: {
        name: customerInfo.name,
        address: {
          line1: customerInfo.address.line1,
          city: customerInfo.address.city,
          state: customerInfo.address.state,
          postal_code: customerInfo.address.postalCode,
          country: customerInfo.address.country
        }
      }
    })

    // Log payment intent creation
    console.log('Stripe Payment Intent Created:', {
      intentId: paymentIntent.id,
      orderId,
      amount,
      currency
    })

    return NextResponse.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id
    })

  } catch (error: any) {
    console.error('Stripe Payment Intent Error:', error)
    
    return NextResponse.json(
      { 
        error: error.message || 'Failed to create payment intent',
        type: error.type || 'api_error'
      },
      { status: 500 }
    )
  }
}
