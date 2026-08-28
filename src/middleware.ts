import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { verifyAuthToken, isAdmin } from '@/lib/authEdge'
import { getClientIp } from '@/lib/requestContext'

/**
 * Edge middleware: security headers, rate limiting, and admin authorisation.
 *
 * Note there used to be a second copy of this file at the repository root. When a
 * `src/` directory exists Next.js only loads `src/middleware.ts`, so the root copy
 * (which held the only admin route check) never executed and `/admin` was publicly
 * reachable. The root file has been removed; this is the single source of truth.
 */

const rateLimitStore = new Map<string, { count: number; resetTime: number }>()

const RATE_LIMITS = {
  auth: { requests: 10, window: 60_000 },
  contact: { requests: 5, window: 60_000 },
  upload: { requests: 3, window: 300_000 },
  api: { requests: 100, window: 60_000 },
} as const

/**
 * Genuinely abusive clients. Search-engine crawlers are deliberately NOT here:
 * the previous list contained a bare "bot", which returned 403 to Googlebot and
 * would have removed the site from search results - fatal for a business whose
 * leads arrive through organic discovery.
 */
const BLOCKED_USER_AGENTS = [
  'sqlmap', 'nikto', 'nmap', 'masscan', 'zgrab', 'nessus',
  'acunetix', 'wpscan', 'dirbuster', 'gobuster', 'havij',
]

const SEARCH_ENGINE_UAS = [
  'googlebot', 'bingbot', 'slurp', 'duckduckbot', 'baiduspider',
  'yandexbot', 'applebot', 'linkedinbot', 'twitterbot', 'facebookexternalhit',
]

/** Paths that must never be served to anyone without a valid admin token. */
const ADMIN_PATH_PREFIXES = ['/admin', '/dashboard']
const ADMIN_API_PREFIX = '/api/admin'

/** Auth endpoints must stay reachable so an admin can actually log in. */
const AUTH_EXEMPT = ['/api/auth/login', '/api/auth/logout']

function isRateLimited(key: string, limit: { requests: number; window: number }): boolean {
  const now = Date.now()

  // Opportunistic eviction - the map previously grew without bound, which is a
  // slow memory leak on a long-lived server.
  if (rateLimitStore.size > 10_000) {
    for (const [k, v] of Array.from(rateLimitStore.entries())) {
      if (now > v.resetTime) rateLimitStore.delete(k)
    }
  }

  const entry = rateLimitStore.get(key)
  if (!entry || now > entry.resetTime) {
    rateLimitStore.set(key, { count: 1, resetTime: now + limit.window })
    return false
  }
  if (entry.count >= limit.requests) return true
  entry.count++
  return false
}

function addSecurityHeaders(response: NextResponse): NextResponse {
  const h = response.headers
  h.set(
    'Content-Security-Policy',
    [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline' https://js.stripe.com https://www.paypal.com https://checkout.razorpay.com",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com",
      "img-src 'self' data: https:",
      "connect-src 'self' https://api.stripe.com https://www.paypal.com https://api.razorpay.com",
      "frame-src https://js.stripe.com https://www.paypal.com https://api.razorpay.com",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
    ].join('; ')
  )
  h.set('X-Frame-Options', 'DENY')
  h.set('X-Content-Type-Options', 'nosniff')
  h.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  h.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
  h.set('X-XSS-Protection', '0')
  if (process.env.NODE_ENV === 'production') {
    h.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains')
  }
  return response
}

function deny(status: number, message: string): NextResponse {
  return addSecurityHeaders(
    new NextResponse(JSON.stringify({ error: message }), {
      status,
      headers: { 'Content-Type': 'application/json' },
    })
  )
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const userAgent = (request.headers.get('user-agent') || '').toLowerCase()
  const clientIP = getClientIp(request)

  if (BLOCKED_USER_AGENTS.some((b) => userAgent.includes(b))) {
    return deny(403, 'Access denied')
  }

  const isCrawler = SEARCH_ENGINE_UAS.some((b) => userAgent.includes(b))

  // ---- Admin authorisation -------------------------------------------------
  const isAdminPage = ADMIN_PATH_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(p + '/')
  )
  const isAdminApi = pathname.startsWith(ADMIN_API_PREFIX)
  const isAuthExempt = AUTH_EXEMPT.some((p) => pathname.startsWith(p))

  if ((isAdminPage || isAdminApi) && !isAuthExempt) {
    const claims = await verifyAuthToken(request.cookies.get('auth-token')?.value)
    if (!isAdmin(claims)) {
      if (isAdminApi) return deny(401, 'Unauthorized')
      const loginUrl = new URL('/login', request.url)
      loginUrl.searchParams.set('next', pathname)
      return addSecurityHeaders(NextResponse.redirect(loginUrl))
    }
  }

  // ---- Rate limiting -------------------------------------------------------
  if (!isCrawler) {
    let bucket: keyof typeof RATE_LIMITS = 'api'
    if (pathname.startsWith('/api/auth/') || pathname.startsWith('/api/admin/auth')) bucket = 'auth'
    else if (pathname.startsWith('/api/contact') || pathname.startsWith('/api/inquiry')) bucket = 'contact'
    else if (pathname.includes('upload')) bucket = 'upload'

    if (pathname.startsWith('/api/') || request.method !== 'GET') {
      if (isRateLimited(`${clientIP}:${bucket}`, RATE_LIMITS[bucket])) {
        const res = deny(429, 'Too many requests. Please try again shortly.')
        res.headers.set('Retry-After', '60')
        return res
      }
    }
  }

  return addSecurityHeaders(NextResponse.next())
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
