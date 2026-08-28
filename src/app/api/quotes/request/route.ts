import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import { requireJwtSecret } from '@/lib/authSecret'
import { captureLead, leadSchema } from '@/lib/leadCapture'
import { notifyNewLead } from '@/lib/notify'
import { getClientIp } from '@/lib/requestContext'

export async function POST(request: NextRequest) {
  try {
    // Verify client authentication (optional - can allow guest quotes)
    const token = request.cookies.get('auth-token')?.value
    let clientInfo = null

    if (token) {
      try {
        clientInfo = jwt.verify(token, requireJwtSecret()) as any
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

    // Persist the quote request before telling the buyer it succeeded.
    //
    // This route previously built a `quoteRequest` object, console.log'd it with the
    // comment "In a real implementation, save to database", and returned success.
    // Every buyer quote request was therefore lost the moment the process recycled.
    // Quote requests are now captured into the same Contact funnel as other leads so
    // they inherit priority and a follow-up SLA. The `Quote` model is deliberately not
    // used here: it models an *issued* quotation and requires a userId, shipping ports
    // and a validity window that an anonymous buyer never supplies.
    const productLines = products
      .map((p: any) => `• ${p.name ?? p.productName ?? 'Unnamed'} — qty ${p.quantity ?? 'n/a'}`)
      .join('\n')

    const summary = [
      `Quote request ${quoteId}`,
      '',
      'Products:',
      productLines,
      '',
      `Estimated subtotal: ${subtotal}`,
      `Estimated total (incl. shipping): ${total}`,
      specialRequirements ? `Special requirements: ${specialRequirements}` : null,
      expectedDelivery ? `Expected delivery: ${expectedDelivery}` : null,
      shippingAddress ? `Shipping address: ${typeof shippingAddress === 'string' ? shippingAddress : JSON.stringify(shippingAddress)}` : null,
    ]
      .filter(Boolean)
      .join('\n')

    const parsedLead = leadSchema.safeParse({
      name: clientDetails.name || 'Quote requester',
      email: clientDetails.email,
      phone: clientDetails.phone,
      company: clientDetails.company,
      country: clientDetails.country,
      productInterest: products.map((p: any) => p.name ?? p.productName).filter(Boolean).join(', ').slice(0, 200),
      message: summary,
      // A quote request is a stronger buying signal than a general enquiry, so it
      // never enters the queue below "high".
      urgency: urgency === 'urgent' ? 'urgent' : 'high',
      source: 'WEBSITE',
    })

    if (!parsedLead.success) {
      return NextResponse.json(
        {
          error: 'Validation failed',
          details: parsedLead.error.issues.map((i) => `${i.path.join('.') || 'body'}: ${i.message}`),
        },
        { status: 400 }
      )
    }

    let captured
    try {
      captured = await captureLead(parsedLead.data, {
        clientIp: getClientIp(request),
        userAgent: request.headers.get('user-agent') ?? undefined,
      })
    } catch (dbError) {
      // Never report success for something that was not stored.
      console.error('Quote request persistence failed:', dbError)
      return NextResponse.json(
        { error: 'We could not record your quote request. Please try again or email us directly.' },
        { status: 503 }
      )
    }

    // Notification is best-effort and deliberately cannot fail the request.
    await notifyNewLead(parsedLead.data, captured)

    return NextResponse.json({
      success: true,
      message: 'Quote request submitted successfully',
      quoteId,
      inquiryId: captured.inquiryId,
      estimatedTotal: total,
    })

  } catch (error) {
    console.error('Quote request error:', error)
    return NextResponse.json({
      error: 'Failed to process quote request'
    }, { status: 500 })
  }
}
