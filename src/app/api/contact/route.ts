import { NextRequest, NextResponse } from 'next/server'
import { captureLead, leadSchema } from '@/lib/leadCapture'
import { notifyNewLead } from '@/lib/notify'
import { getClientIp } from '@/lib/requestContext'

/**
 * Contact form intake. Shares the same durable capture path as /api/inquiry.
 *
 * Previous behaviour returned `success: true` from the database-error branch, so a
 * failed write told the customer "we will contact you soon" while the enquiry was
 * discarded. A lead is now only acknowledged once it is committed.
 */
export async function POST(request: NextRequest) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const parsed = leadSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'Validation failed',
        details: parsed.error.issues.map((i) => `${i.path.join('.') || 'body'}: ${i.message}`),
      },
      { status: 400 }
    )
  }

  let result
  try {
    result = await captureLead(parsed.data, {
      clientIp: getClientIp(request),
      userAgent: request.headers.get('user-agent') ?? undefined,
    })
  } catch (err) {
    console.error('[contact] failed to persist lead:', err)
    return NextResponse.json(
      {
        error:
          'We could not record your enquiry right now. Please try again shortly, or email us directly at kaashirathenterprises@gmail.com.',
      },
      { status: 503 }
    )
  }

  await notifyNewLead(parsed.data, result)

  return NextResponse.json({
    success: true,
    inquiryId: result.inquiryId,
    message: 'Thank you for your enquiry. Our team will contact you shortly.',
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      timestamp: result.createdAt,
    },
  })
}

export async function GET() {
  return NextResponse.json({ status: 'ok', endpoint: 'contact' })
}
