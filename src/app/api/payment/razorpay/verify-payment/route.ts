import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'

export async function POST(request: NextRequest) {
  try {
    const { 
      razorpay_order_id, 
      razorpay_payment_id, 
      razorpay_signature,
      orderId 
    } = await request.json()

    // Validate required fields
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !orderId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Verify payment signature
    const body = razorpay_order_id + '|' + razorpay_payment_id
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
      .update(body.toString())
      .digest('hex')

    if (expectedSignature !== razorpay_signature) {
      return NextResponse.json(
        { error: 'Invalid payment signature' },
        { status: 400 }
      )
    }

    // Payment is verified - Log successful verification
    console.log('Razorpay Payment Verified:', {
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      orderId
    })

    // Here you would typically:
    // 1. Update order status in database
    // 2. Send confirmation emails
    // 3. Update inventory
    // 4. Create shipping labels

    return NextResponse.json({
      success: true,
      verified: true,
      orderId,
      razorpayPaymentId: razorpay_payment_id,
      razorpayOrderId: razorpay_order_id
    })

  } catch (error: any) {
    console.error('Razorpay Verification Error:', error)
    
    return NextResponse.json(
      { 
        error: error.message || 'Failed to verify Razorpay payment'
      },
      { status: 500 }
    )
  }
}
