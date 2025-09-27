import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// Email validation function
function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

// Rate limiting store
const rateLimitStore = new Map<string, { count: number; resetTime: number }>()

function isRateLimited(clientId: string): boolean {
  const now = Date.now()
  const windowMs = 60 * 60 * 1000 // 1 hour
  const maxRequests = 10 // 10 requests per hour
  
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
    // Get client IP for rate limiting
    const clientIp = request.headers.get('x-forwarded-for') || 
                     request.headers.get('x-real-ip') || 
                     'unknown'
    
    // Rate limiting check
    if (isRateLimited(clientIp)) {
      return NextResponse.json(
        { error: 'Too many requests, please try again later' },
        { status: 429 }
      )
    }

    const body = await request.json()
    console.log('Contact form submission:', body)
    
    // Basic validation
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
    
    // Clean the data
    const contactData = {
      name: body.name.trim(),
      email: body.email.trim().toLowerCase(),
      phone: body.phone ? body.phone.trim() : '',
      company: body.company ? body.company.trim() : '',
      country: body.country ? body.country.trim() : '',
      productInterest: body.productInterest ? body.productInterest.trim() : '',
      message: body.message.trim(),
      clientIp
    }

    console.log('Processing contact data:', contactData)

    // Generate inquiry ID
    const inquiryId = `INQ-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

    // Save contact to database
    try {
      const contact = await prisma.contact.create({
        data: {
          inquiryId: inquiryId,
          name: contactData.name,
          email: contactData.email,
          phone: contactData.phone || null,
          company: contactData.company || null,
          country: contactData.country || null,
          productInterest: contactData.productInterest || null,
          message: contactData.message,
          source: 'WEBSITE',
          status: 'NEW',
          priority: contactData.productInterest ? 'HIGH' : 'MEDIUM',
          metadata: JSON.stringify({
            clientIp: clientIp,
            userAgent: request.headers.get('user-agent') || '',
            timestamp: new Date().toISOString()
          })
        }
      })

      console.log('Contact saved to database:', contact.id)

      // Create notification (simulate for now - you can implement real email later)
      console.log('✉️ Admin notification would be sent:', {
        from: contactData.name,
        email: contactData.email,
        country: contactData.country,
        inquiryId: inquiryId,
        subject: contactData.productInterest || 'General Inquiry'
      })

      // Simulate customer confirmation email
      console.log('✉️ Customer confirmation email would be sent to:', contactData.email)

      await prisma.$disconnect()

      return NextResponse.json({
        success: true,
        message: 'Thank you for your inquiry. We will contact you soon.',
        inquiryId: inquiryId,
        data: {
          name: contactData.name,
          email: contactData.email,
          timestamp: contact.createdAt
        }
      })

    } catch (dbError) {
      console.error('Database error:', dbError)
      await prisma.$disconnect()
      
      // Fallback to previous behavior if database fails
      console.log('Falling back to console logging due to database error')
      
      console.log('Creating admin notification for inquiry:', inquiryId)
      console.log('Admin will be notified about:', {
        from: contactData.name,
        email: contactData.email,
        country: contactData.country,
        subject: contactData.productInterest || 'General Inquiry'
      })
      
      return NextResponse.json({
        success: true,
        message: 'Thank you for your inquiry! We will get back to you within 24 hours.',
        inquiryId
      })
    }

  } catch (error) {
    console.error('Contact form error:', error)
    await prisma.$disconnect()
    return NextResponse.json(
      { error: 'Internal server error. Please try again later.' },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json({ message: 'Contact API is working' })
}
