import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import nodemailer from 'nodemailer'
import { requireJwtSecret } from '@/lib/authSecret'
import { recordBusinessEvent } from '@/lib/businessEvents'

export async function POST(request: NextRequest) {
  try {
    // Verify client authentication
    const token = request.cookies.get('auth-token')?.value
    if (!token) {
      return NextResponse.json({ error: 'Please login to place orders' }, { status: 401 })
    }

    const decoded = jwt.verify(token, requireJwtSecret()) as any

    const orderData = await request.json()
    const {
      items,
      shippingAddress,
      billingAddress,
      paymentMethod,
      specialRequirements,
      urgency,
      expectedDelivery
    } = orderData

    // Validate order data
    if (!items || items.length === 0) {
      return NextResponse.json({ error: 'No items in order' }, { status: 400 })
    }

    if (!shippingAddress || !shippingAddress.country) {
      return NextResponse.json({ error: 'Shipping address is required' }, { status: 400 })
    }

    // Generate order ID
    const orderId = `KE-${Date.now()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`

    // Calculate totals
    const subtotal = items.reduce((sum: number, item: any) => sum + (item.price * item.quantity), 0)
    const estimatedShipping = subtotal * 0.1 // 10% of subtotal
    const total = subtotal + estimatedShipping

    // Create order object
    const order = {
      orderId,
      clientId: decoded.userId,
      clientName: decoded.name,
      clientEmail: decoded.email,
      items,
      subtotal,
      estimatedShipping,
      total,
      shippingAddress,
      billingAddress: billingAddress || shippingAddress,
      paymentMethod,
      specialRequirements,
      urgency: urgency || 'standard',
      expectedDelivery,
      status: 'pending_review',
      createdAt: new Date().toISOString(),
      trackingData: {
        orderPlaced: new Date().toISOString(),
        clientIP: request.headers.get('x-forwarded-for') || 'unknown',
        userAgent: request.headers.get('user-agent') || 'unknown'
      }
    }

    // Persist the order before any email is attempted. The route previously built
    // this object, sent email, and returned the orderId to the customer without ever
    // storing it - and because the email step could throw, a customer could receive a
    // 500 for an order the business had no trace of.
    try {
      await recordBusinessEvent({
        action: 'ORDER_PLACED',
        entityType: 'order',
        entityId: orderId,
        payload: order,
        metadata: {
          clientId: decoded.userId,
          total,
          paymentMethod,
          status: 'pending_review',
        },
      })
    } catch (dbError) {
      console.error('Order persistence failed:', dbError)
      return NextResponse.json(
        { error: 'We could not record your order. Please try again or contact us directly.' },
        { status: 503 }
      )
    }

    // Create email transporter
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.SMTP_USER || 'kaashirathenterprises@gmail.com',
        pass: process.env.SMTP_PASS || 'your-app-password'
      }
    })

    // Generate order summary HTML
    const orderItemsHTML = items.map((item: any) => `
      <tr>
        <td style="padding: 8px; border-bottom: 1px solid #eee;">${item.name}</td>
        <td style="padding: 8px; border-bottom: 1px solid #eee;">${item.quantity} ${item.unit}</td>
        <td style="padding: 8px; border-bottom: 1px solid #eee;">₹${item.price.toLocaleString()}</td>
        <td style="padding: 8px; border-bottom: 1px solid #eee;">₹${(item.price * item.quantity).toLocaleString()}</td>
      </tr>
    `).join('')

    // Send email to business
    const businessEmailHTML = `
      <div style="font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #800000, #A0522D); color: white; padding: 20px; text-align: center;">
          <h1 style="margin: 0; font-size: 28px;">🛍️ New Export Order Received</h1>
          <p style="margin: 10px 0 0 0; font-size: 16px;">Kaashirath Enterprises - Order #${orderId}</p>
        </div>
        
        <div style="padding: 30px; background: #f9f9f9;">
          <h2 style="color: #800000; margin-bottom: 20px;">Order Details</h2>
          
          <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
            <h3 style="color: #800000; margin-top: 0;">Client Information</h3>
            <p><strong>Name:</strong> ${decoded.name}</p>
            <p><strong>Email:</strong> ${decoded.email}</p>
            <p><strong>Order Date:</strong> ${new Date().toLocaleDateString('en-IN')}</p>
            <p><strong>Urgency:</strong> ${urgency || 'Standard'}</p>
          </div>
          
          <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
            <h3 style="color: #800000; margin-top: 0;">Order Items</h3>
            <table style="width: 100%; border-collapse: collapse;">
              <thead>
                <tr style="background: #800000; color: white;">
                  <th style="padding: 10px; text-align: left;">Product</th>
                  <th style="padding: 10px; text-align: left;">Quantity</th>
                  <th style="padding: 10px; text-align: left;">Unit Price</th>
                  <th style="padding: 10px; text-align: left;">Total</th>
                </tr>
              </thead>
              <tbody>
                ${orderItemsHTML}
                <tr style="background: #f0f0f0; font-weight: bold;">
                  <td colspan="3" style="padding: 10px;">Subtotal:</td>
                  <td style="padding: 10px;">₹${subtotal.toLocaleString()}</td>
                </tr>
                <tr style="background: #f0f0f0;">
                  <td colspan="3" style="padding: 10px;">Estimated Shipping:</td>
                  <td style="padding: 10px;">₹${estimatedShipping.toLocaleString()}</td>
                </tr>
                <tr style="background: #800000; color: white; font-weight: bold;">
                  <td colspan="3" style="padding: 10px;">Total Amount:</td>
                  <td style="padding: 10px;">₹${total.toLocaleString()}</td>
                </tr>
              </tbody>
            </table>
          </div>
          
          <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
            <h3 style="color: #800000; margin-top: 0;">Shipping Address</h3>
            <p>${shippingAddress.company || ''}</p>
            <p>${shippingAddress.street}</p>
            <p>${shippingAddress.city}, ${shippingAddress.state} ${shippingAddress.zipCode}</p>
            <p>${shippingAddress.country}</p>
          </div>
          
          ${specialRequirements ? `
          <div style="background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
            <h3 style="color: #800000; margin-top: 0;">Special Requirements</h3>
            <p>${specialRequirements}</p>
          </div>
          ` : ''}
          
          <div style="background: #fff3cd; border: 1px solid #ffeaa7; padding: 15px; border-radius: 8px;">
            <h4 style="color: #856404; margin-top: 0;">Next Steps:</h4>
            <ul style="color: #856404;">
              <li>Review order details and pricing</li>
              <li>Confirm product availability</li>
              <li>Send quotation with final pricing and delivery timeline</li>
              <li>Arrange payment terms and logistics</li>
            </ul>
          </div>
        </div>
      </div>
    `

    // Send email to client
    const clientEmailHTML = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <div style="background: linear-gradient(135deg, #800000, #A0522D); color: white; padding: 20px; text-align: center;">
          <h1 style="margin: 0; font-size: 24px;">Order Confirmation</h1>
          <p style="margin: 10px 0 0 0;">Kaashirath Enterprises</p>
        </div>
        
        <div style="padding: 20px; background: #f9f9f9;">
          <p>Dear ${decoded.name},</p>
          
          <p>Thank you for your order! We have received your purchase request and our team will review it shortly.</p>
          
          <div style="background: white; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #800000; margin-top: 0;">Order Summary</h3>
            <p><strong>Order ID:</strong> ${orderId}</p>
            <p><strong>Order Date:</strong> ${new Date().toLocaleDateString('en-IN')}</p>
            <p><strong>Total Items:</strong> ${items.length}</p>
            <p><strong>Estimated Total:</strong> ₹${total.toLocaleString()}</p>
          </div>
          
          <p><strong>What happens next?</strong></p>
          <ul>
            <li>Our team will review your order within 24 hours</li>
            <li>We'll send you a detailed quotation with final pricing</li>
            <li>Upon confirmation, we'll arrange payment and shipping</li>
            <li>You'll receive tracking information once shipped</li>
          </ul>
          
          <p>For any questions, please contact us at kaashirathenterprises@gmail.com or +91-9811130661.</p>
          
          <p>Best regards,<br>Kaashirath Enterprises Team<br>Varanasi-Kashi, Uttar Pradesh</p>
        </div>
      </div>
    `

    // Send emails
    await Promise.all([
      transporter.sendMail({
        from: 'kaashirathenterprises@gmail.com',
        to: 'kaashirathenterprises@gmail.com',
        subject: `🛍️ New Export Order #${orderId} - ₹${total.toLocaleString()}`,
        html: businessEmailHTML
      }),
      transporter.sendMail({
        from: 'kaashirathenterprises@gmail.com',
        to: decoded.email,
        subject: `Order Confirmation #${orderId} - Kaashirath Enterprises`,
        html: clientEmailHTML
      })
    ])

    // Log the order activity for tracking
    const activityLog = {
      orderId,
      clientId: decoded.userId,
      action: 'order_placed',
      timestamp: new Date().toISOString(),
      metadata: {
        itemCount: items.length,
        totalValue: total,
        country: shippingAddress.country,
        urgency: urgency || 'standard'
      }
    }

    // In a real application, save order and activity log to database

    return NextResponse.json({
      success: true,
      orderId,
      message: 'Order placed successfully! You will receive a detailed quotation within 24 hours.',
      orderSummary: {
        orderId,
        itemCount: items.length,
        estimatedTotal: total,
        status: 'pending_review',
        expectedResponse: '24 hours'
      }
    })

  } catch (error: any) {
    console.error('Order placement error:', error)
    return NextResponse.json({
      error: 'Failed to place order',
      details: error.message
    }, { status: 500 })
  }
}
