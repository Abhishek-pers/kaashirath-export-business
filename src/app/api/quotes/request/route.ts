import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'

export async function POST(request: NextRequest) {
  try {
    // Verify client authentication (optional - can allow guest quotes)
    const token = request.cookies.get('auth-token')?.value
    let clientInfo = null

    if (token) {
      try {
        clientInfo = jwt.verify(token, process.env.JWT_SECRET || 'kaashirath-secret-key') as any
      } catch (error) {
        // Continue without auth - allow guest quotes
      }
    }

    const quoteData = await request.json()
    const {
      products,
      clientDetails,
      specialRequirements,
      urgency,
      expectedDelivery,
      shippingAddress
    } = quoteData

    // Validate quote data
    if (!products || products.length === 0) {
      return NextResponse.json({ error: 'No products in quote request' }, { status: 400 })
    }

    if (!clientDetails || !clientDetails.email) {
      return NextResponse.json({ error: 'Client email is required' }, { status: 400 })
    }

    // Generate quote ID
    const quoteId = `QT-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`

    // Calculate estimated totals
    const subtotal = products.reduce((sum: number, item: any) => sum + (item.price * item.quantity), 0)
    const estimatedShipping = subtotal * 0.08 // 8% of subtotal for shipping
    const total = subtotal + estimatedShipping

    // Create quote request object
    const quoteRequest = {
      quoteId,
      clientId: clientInfo?.userId || null,
      clientDetails: {
        name: clientDetails.name,
        email: clientDetails.email,
        company: clientDetails.company,
        phone: clientDetails.phone,
        country: clientDetails.country
      },
      products: products.map((product: any) => ({
        productId: product.id,
        productName: product.name,
        category: product.category,
        quantity: product.quantity,
        unitPrice: product.price,
        totalPrice: product.price * product.quantity,
        supplier: product.supplier || 'TBD'
      })),
      subtotal,
      estimatedShipping,
      estimatedTotal: total,
      specialRequirements,
      urgency: urgency || 'standard',
      expectedDelivery,
      shippingAddress,
      status: 'pending',
      createdAt: new Date().toISOString(),
      notifications: {
        clientNotified: false,
        adminNotified: false
      }
    }

    // In a real implementation, save to database
    console.log('Quote Request Created:', quoteRequest)

    // Create admin notification
    const adminNotification = {
      id: `qn-${Date.now()}`,
      type: 'quote_request',
      title: 'New Quote Request',
      message: `${clientDetails.name} from ${clientDetails.country} requested quote for ${products.length} products`,
      timestamp: new Date().toISOString(),
      isRead: false,
      actionUrl: `/admin/quotes/${quoteId}`,
      quoteId: quoteId,
      data: {
        clientName: clientDetails.name,
        clientCompany: clientDetails.company,
        clientCountry: clientDetails.country,
        productCount: products.length,
        estimatedValue: total,
        urgency: urgency || 'standard'
      }
    }

    // In a real implementation, save notification to database and send real-time notification
    console.log('Admin Notification Created:', adminNotification)

    // Send acknowledgment email to client
    const clientEmailContent = `
      Dear ${clientDetails.name},

      Thank you for your quote request (${quoteId}). We have received your inquiry for the following products:

      ${products.map((p: any) => `• ${p.name} - Quantity: ${p.quantity}`).join('\n')}

      Our team will review your requirements and send you a detailed proforma invoice within 24-48 hours.

      If you have any urgent questions, please contact us directly.

      Best regards,
      Kaashirath Export Team
    `

    // In a real implementation, send actual email
    console.log('Client Email:', {
      to: clientDetails.email,
      subject: `Quote Request Received - ${quoteId}`,
      content: clientEmailContent
    })

    return NextResponse.json({
      success: true,
      message: 'Quote request submitted successfully',
      quoteId,
      estimatedTotal: total,
      data: quoteRequest
    })

  } catch (error) {
    console.error('Quote request error:', error)
    return NextResponse.json({
      error: 'Failed to process quote request'
    }, { status: 500 })
  }
}
