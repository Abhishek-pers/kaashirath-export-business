import { NextRequest, NextResponse } from 'next/server'
import { captureLead, leadSchema } from '@/lib/leadCapture'
import { notifyNewLead } from '@/lib/notify'
import { getClientIp } from '@/lib/requestContext'

/**
 * Customer enquiry intake.
 *
 * Order of operations is deliberate: validate -> persist -> notify. The enquiry is
 * committed to the database before any email is attempted, so an SMTP outage can
 * never lose a lead. Email failures are logged, not surfaced as request failures.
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
    // The lead is NOT saved. Do not pretend otherwise - tell the customer to retry
    // and give them a direct channel so the enquiry is not silently dropped.
    console.error('[inquiry] failed to persist lead:', err)
    return NextResponse.json(
      {
        error:
          'We could not record your enquiry right now. Please try again shortly, or email us directly at kaashirathenterprises@gmail.com.',
      },
      { status: 503 }
    )
  }

  // Best-effort; notifyNewLead never throws.
  await notifyNewLead(parsed.data, result)

  return NextResponse.json({
    success: true,
    inquiryId: result.inquiryId,
    message: 'Enquiry received. Our sales team will contact you shortly.',
  })
}

export async function GET() {
  return NextResponse.json({ status: 'ok', endpoint: 'inquiry' })
}
