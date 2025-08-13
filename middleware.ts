import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Advanced rate limiting with Redis-like memory store
const requestCounts = new Map<string, { count: number; resetTime: number }>()

// IP-based rate limiting
function rateLimit(ip: string, maxRequests: number, windowMs: number): boolean {
  const now = Date.now()
  const requestData = requestCounts.get(ip)

  if (!requestData || now > requestData.resetTime) {
    requestCounts.set(ip, { count: 1, resetTime: now + windowMs })
    return false
  }

  if (requestData.count >= maxRequests) {
    return true // Rate limited
  }

  requestData.count++
  return false
}

// Security middleware
export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const ip = request.headers.get('x-forwarded-for') || 
            request.headers.get('x-real-ip') || 
            'unknown'
  
  // Enhanced security headers
  const securityHeaders = new Headers({
    'X-DNS-Prefetch-Control': 'off',
    'X-Frame-Options': 'DENY',
    'X-Content-Type-Options': 'nosniff',
    'X-XSS-Protection': '1; mode=block',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
    'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
    'Content-Security-Policy': [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: https:",
      "font-src 'self' data:",
      "connect-src 'self' https:",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'"
    ].join('; ')
  })

  // API route protection with enhanced rate limiting
  if (pathname.startsWith('/api/')) {
    // Different rate limits for different endpoints
    let maxRequests = 100 // Default
    let windowMs = 60 * 1000 // 1 minute

    if (pathname.includes('/contact') || pathname.includes('/inquiry')) {
      maxRequests = 10
      windowMs = 60 * 60 * 1000 // 1 hour
    } else if (pathname.includes('/payment')) {
      maxRequests = 5
      windowMs = 15 * 60 * 1000 // 15 minutes
    } else if (pathname.includes('/upload')) {
      maxRequests = 20
      windowMs = 60 * 60 * 1000 // 1 hour
    } else if (pathname.includes('/admin')) {
      maxRequests = 50
      windowMs = 60 * 60 * 1000 // 1 hour
    }

    // Apply rate limiting
    if (rateLimit(ip, maxRequests, windowMs)) {
      return new NextResponse(
        JSON.stringify({ error: 'Too many requests' }),
        { 
          status: 429, 
          headers: {
            ...Object.fromEntries(securityHeaders.entries()),
            'Content-Type': 'application/json',
            'Retry-After': '300'
          }
        }
      )
    }

    // Block suspicious requests
    const userAgent = request.headers.get('user-agent') || ''
    const suspiciousPatterns = [
      /bot/i, /crawl/i, /spider/i, /scrape/i,
      /curl/i, /wget/i, /python/i, /php/i
    ]
    
    if (suspiciousPatterns.some(pattern => pattern.test(userAgent))) {
      return new NextResponse(
        JSON.stringify({ error: 'Access denied' }),
        { 
          status: 403, 
          headers: {
            ...Object.fromEntries(securityHeaders.entries()),
            'Content-Type': 'application/json'
          }
        }
      )
    }
  }

  // Admin route protection
  if (pathname.startsWith('/admin') || pathname.startsWith('/dashboard')) {
    const authToken = request.cookies.get('auth-token')?.value
    
    if (!authToken) {
      return NextResponse.redirect(new URL('/login', request.url))
    }
  }

  // Apply security headers to all responses
  const response = NextResponse.next()
  securityHeaders.forEach((value, key) => {
    response.headers.set(key, value)
  })

  return response
}

// Configure middleware matcher
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|public/).*)',
  ],
}
