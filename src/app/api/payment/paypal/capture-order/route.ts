import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { orderID, orderId } = await request.json()

    // Validate required fields
    if (!orderID || !orderId) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Get PayPal access token
    const accessToken = await getPayPalAccessToken()
    
    // Capture the order
    const response = await fetch(`${getPayPalBaseURL()}/v2/checkout/orders/${orderID}/capture`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`
      }
    })

    const captureData = await response.json()

    if (!response.ok) {
      throw new Error(captureData.message || 'Failed to capture PayPal payment')
    }

    // Verify payment status
    if (captureData.status !== 'COMPLETED') {
      throw new Error('Payment was not completed successfully')
    }

    // Log successful capture
    console.log('PayPal Payment Captured:', {
      paypalOrderId: orderID,
      orderId,
      status: captureData.status,
      captureId: captureData.purchase_units[0]?.payments?.captures[0]?.id
    })

    // Here you would typically:
    // 1. Update order status in database
    // 2. Send confirmation emails
    // 3. Update inventory
    // 4. Create shipping labels

    return NextResponse.json({
      success: true,
      captureData,
      orderId,
      transactionId: captureData.purchase_units[0]?.payments?.captures[0]?.id
    })

  } catch (error: any) {
    console.error('PayPal Capture Error:', error)
    
    return NextResponse.json(
      { 
        error: error.message || 'Failed to capture PayPal payment'
      },
      { status: 500 }
    )
  }
}

async function getPayPalAccessToken(): Promise<string> {
  const clientId = process.env.NEXT_PUBLIC_PAYPAL_CLIENT_ID!
  const clientSecret = process.env.PAYPAL_CLIENT_SECRET!
  
  const response = await fetch(`${getPayPalBaseURL()}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      'Authorization': `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`
    },
    body: 'grant_type=client_credentials'
  })

  const data = await response.json()
  
  if (!response.ok) {
    throw new Error('Failed to get PayPal access token')
  }

  return data.access_token
}

function getPayPalBaseURL(): string {
  const environment = process.env.PAYPAL_ENVIRONMENT || 'sandbox'
  return environment === 'production' 
    ? 'https://api-m.paypal.com'
    : 'https://api-m.sandbox.paypal.com'
}
