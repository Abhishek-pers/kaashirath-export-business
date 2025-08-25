import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// Rate limiting store (in production, use Redis)
const rateLimitStore = new Map<string, { count: number; resetTime: number }>()

// Security configuration
const SECURITY_CONFIG = {
  // Rate limits per endpoint type
  rateLimits: {
    api: { requests: 100, window: 60000 }, // 100 requests per minute
    auth: { requests: 10, window: 60000 }, // 10 requests per minute
    contact: { requests: 5, window: 60000 }, // 5 requests per minute
    search: { requests: 50, window: 60000 }, // 50 requests per minute
    upload: { requests: 3, window: 300000 }, // 3 requests per 5 minutes
  },
  // Blocked user agents (bots, scrapers)
  blockedUserAgents: [
    'bot', 'crawler', 'spider', 'scraper', 'headless', 'phantom', 'selenium',
    'curl', 'wget', 'python-requests', 'go-http-client', 'java/',
  ],
  // Suspicious patterns
  suspiciousPatterns: [
    'union select', 'drop table', 'exec(', 'javascript:', 'vbscript:',
    '<script', 'onload=', 'onerror=', 'prompt(', 'alert(',
  ],
}

function getClientIP(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for')
  const realIP = request.headers.get('x-real-ip')
  
  if (forwarded) {
    return forwarded.split(',')[0].trim()
  }
  if (realIP) {
    return realIP
  }
  return request.ip || 'unknown'
}

function isRateLimited(key: string, limit: { requests: number; window: number }): boolean {
  const now = Date.now()
  const entry = rateLimitStore.get(key)
  
  if (!entry || now > entry.resetTime) {
    rateLimitStore.set(key, { count: 1, resetTime: now + limit.window })
    return false
  }
  
  if (entry.count >= limit.requests) {
    return true
  }
  
  entry.count++
  return false
}

function isSuspiciousUserAgent(userAgent: string): boolean {
  const ua = userAgent.toLowerCase()
  return SECURITY_CONFIG.blockedUserAgents.some(blocked => ua.includes(blocked))
}

function containsSuspiciousContent(content: string): boolean {
  const lowerContent = content.toLowerCase()
  return SECURITY_CONFIG.suspiciousPatterns.some(pattern => 
    lowerContent.includes(pattern)
  )
}

function addSecurityHeaders(response: NextResponse): NextResponse {
  // Content Security Policy
  response.headers.set(
    'Content-Security-Policy',
    "default-src 'self'; " +
    "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://js.stripe.com https://www.paypal.com https://checkout.razorpay.com; " +
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; " +
    "font-src 'self' https://fonts.gstatic.com; " +
    "img-src 'self' data: https:; " +
    "connect-src 'self' https://api.stripe.com https://www.paypal.com https://api.razorpay.com; " +
    "frame-src https://js.stripe.com https://www.paypal.com https://api.razorpay.com; " +
    "object-src 'none'; " +
    "base-uri 'self'; " +
    "form-action 'self';"
  )
  
  // Security headers
  response.headers.set('X-Frame-Options', 'DENY')
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  response.headers.set('X-XSS-Protection', '1; mode=block')
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
  
  // HSTS (only in production with HTTPS)
  if (process.env.NODE_ENV === 'production') {
    response.headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains')
  }
  
  return response
}

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  const userAgent = request.headers.get('user-agent') || ''
  const clientIP = getClientIP(request)
  const method = request.method
  
  // Block suspicious user agents
  if (isSuspiciousUserAgent(userAgent)) {
    console.warn(`Blocked suspicious user agent: ${userAgent} from IP: ${clientIP}`)
    return new NextResponse('Access Denied', { status: 403 })
  }
  
  // Check for suspicious content in URL
  if (containsSuspiciousContent(pathname + search)) {
    console.warn(`Blocked suspicious URL: ${pathname}${search} from IP: ${clientIP}`)
    return new NextResponse('Bad Request', { status: 400 })
  }
  
  // Rate limiting based on endpoint type
  let rateLimitKey = `${clientIP}:general`
  let rateLimit = SECURITY_CONFIG.rateLimits.api
  
  if (pathname.startsWith('/api/auth/') || pathname.startsWith('/api/admin/auth/')) {
    rateLimitKey = `${clientIP}:auth`
    rateLimit = SECURITY_CONFIG.rateLimits.auth
  } else if (pathname.startsWith('/api/contact') || pathname.startsWith('/api/inquiry')) {
    rateLimitKey = `${clientIP}:contact`
    rateLimit = SECURITY_CONFIG.rateLimits.contact
  } else if (pathname.includes('upload')) {
    rateLimitKey = `${clientIP}:upload`
    rateLimit = SECURITY_CONFIG.rateLimits.upload
  } else if (pathname.startsWith('/api/') || method === 'POST') {
    rateLimitKey = `${clientIP}:api`
    rateLimit = SECURITY_CONFIG.rateLimits.api
  }
  
  // Apply rate limiting
  if (isRateLimited(rateLimitKey, rateLimit)) {
    console.warn(`Rate limit exceeded for ${rateLimitKey} from IP: ${clientIP}`)
    return new NextResponse('Too Many Requests', { 
      status: 429,
      headers: {
        'Retry-After': '60'
      }
    })
  }
  
  // Log suspicious activity
  if (method === 'POST' || method === 'PUT' || method === 'DELETE') {
    console.log(`${method} request to ${pathname} from IP: ${clientIP}, UA: ${userAgent}`)
  }
  
  // Continue with the request
  const response = NextResponse.next()
  
  // Add security headers to all responses
  return addSecurityHeaders(response)
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
}
