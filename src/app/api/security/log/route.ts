import { NextRequest, NextResponse } from 'next/server'

// Security event logging endpoint
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate the security event structure
    if (!body.type || !body.details || !body.timestamp) {
      return NextResponse.json(
        { error: 'Invalid security event format' },
        { status: 400 }
      )
    }
    
    // Get client information
    const clientIP = request.headers.get('x-forwarded-for')?.split(',')[0] || 
                    request.headers.get('x-real-ip') || 
                    'unknown'
    
    const securityEvent = {
      ...body,
      ip: clientIP,
      url: request.headers.get('referer') || 'unknown',
      timestamp: new Date(body.timestamp).toISOString()
    }
    
    // Log the security event
    console.warn('Security Event Logged:', securityEvent)
    
    // In production, you would:
    // 1. Store in database
    // 2. Send alerts for critical events
    // 3. Update threat intelligence
    // 4. Trigger automated responses
    
    // Example: Critical event handling
    if (body.type === 'bot_detected' || body.type === 'suspicious_activity') {
      // Could trigger IP blocking or additional verification
      console.error('Critical security event:', securityEvent)
    }
    
    return NextResponse.json({ success: true })
    
  } catch (error) {
    console.error('Error logging security event:', error)
    return NextResponse.json(
      { error: 'Failed to log security event' },
      { status: 500 }
    )
  }
}

// Block non-POST requests
export async function GET() {
  return NextResponse.json({ error: 'Method not allowed' }, { status: 405 })
}

export async function PUT() {
  return NextResponse.json({ error: 'Method not allowed' }, { status: 405 })
}

export async function DELETE() {
  return NextResponse.json({ error: 'Method not allowed' }, { status: 405 })
}
