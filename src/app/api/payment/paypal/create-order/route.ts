import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { orderId, amount, currency, items, customerInfo } = await request.json()

    // Validate required fields
    if (!orderId || !amount || !currency || !items || !customerInfo) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Prepare PayPal API request
    const accessToken = await getPayPalAccessToken()
    
    const orderData = {
      intent: 'CAPTURE',
      purchase_units: [{
        reference_id: orderId,
        amount: {
          currency_code: currency,
          value: amount.toString()
        },
        description: `Order #${orderId} - Kaashirath Export Business`,
        items: items.map((item: any) => ({
          name: item.name,
          unit_amount: {
            currency_code: currency,
            value: item.price.toString()
          },
          quantity: item.quantity.toString(),
          category: 'PHYSICAL_GOODS'
        })),
        shipping: {
          name: {
            full_name: customerInfo.name
          },
          address: {
            address_line_1: customerInfo.address.line1,
            admin_area_2: customerInfo.address.city,
            admin_area_1: customerInfo.address.state,
            postal_code: customerInfo.address.postalCode,
            country_code: customerInfo.address.country
          }
        }
      }],
      payer: {
        name: {
          given_name: customerInfo.name.split(' ')[0],
          surname: customerInfo.name.split(' ').slice(1).join(' ')
        },
        email_address: customerInfo.email,
        address: {
          address_line_1: customerInfo.address.line1,
          admin_area_2: customerInfo.address.city,
          admin_area_1: customerInfo.address.state,
          postal_code: customerInfo.address.postalCode,
          country_code: customerInfo.address.country
        }
      }
    }

    // Create PayPal order
    const response = await fetch(`${getPayPalBaseURL()}/v2/checkout/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`
      },
      body: JSON.stringify(orderData)
    })

    const order = await response.json()

    if (!response.ok) {
      throw new Error(order.message || 'Failed to create PayPal order')
    }

    // Log order creation
    console.log('PayPal Order Created:', {
      orderId: order.id,
      referenceId: orderId,
      amount,
      currency
    })

    return NextResponse.json(order)

  } catch (error: any) {
    console.error('PayPal Order Creation Error:', error)
    
    return NextResponse.json(
      { 
        error: error.message || 'Failed to create PayPal order'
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
