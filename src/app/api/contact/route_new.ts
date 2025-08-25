import { NextRequest, NextResponse } from 'next/server'

// Email validation function
function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

// Rate limiting
const rateLimitStore = new Map<string, { count: number; resetTime: number }>()

function isRateLimited(clientId: string): boolean {
  const now = Date.now()
  const windowMs = 60 * 60 * 1000 // 1 hour
  const maxRequests = 10
  
  const clientData = rateLimitStore.get(clientId)
  
  if (!clientData || now > clientData.resetTime) {
    rateLimitStore.set(clientId, { count: 1, resetTime: now + windowMs })
    return false
  }
  
  if (clientData.count >= maxRequests) {
    return true
  }
  
  clientData.count++
  return false
}

export async function POST(request: NextRequest) {
  try {
    const clientIp = request.headers.get('x-forwarded-for') || 'unknown'
    
    if (isRateLimited(clientIp)) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again later.' },
        { status: 429 }
      )
    }

    const body = await request.json()
    console.log('Contact form submission:', body)
    
    // Validation
    const errors: string[] = []
    
    if (!body.name || body.name.trim().length < 2) {
      errors.push('Name must be at least 2 characters')
    }
    
    if (!body.email || !validateEmail(body.email)) {
      errors.push('Valid email address is required')
    }
    
    if (!body.message || body.message.trim().length < 5) {
      errors.push('Message must be at least 5 characters')
    }
    
    if (errors.length > 0) {
      return NextResponse.json(
        { error: 'Validation failed', details: errors },
        { status: 400 }
      )
    }
    
    // Process the data
    const contactData = {
      name: body.name.trim(),
      email: body.email.trim().toLowerCase(),
      phone: body.phone ? body.phone.trim() : '',
      country: body.country ? body.country.trim() : '',
      productInterest: body.productInterest ? body.productInterest.trim() : '',
      message: body.message.trim(),
      timestamp: new Date().toISOString(),
      clientIp
    }

    console.log('Processing contact data:', contactData)

    // Generate inquiry ID
    const inquiryId = `INQ-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

    // Simulate notifications
    console.log('Creating admin notification for inquiry:', inquiryId)
    console.log('✉️ Customer confirmation email would be sent to:', contactData.email)
    console.log('✉️ Admin notification email would be sent about inquiry:', inquiryId)

    return NextResponse.json({
      success: true,
      message: 'Thank you for your inquiry! We will get back to you within 24 hours.',
      inquiryId
    })

  } catch (error) {
    console.error('Contact form error:', error)
    return NextResponse.json(
      { error: 'Internal server error. Please try again later.' },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json({ message: 'Contact API is working' })
}
