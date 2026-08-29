import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import { prisma } from '@/lib/prisma'
import { attachSession, toSessionUser } from '@/lib/auth'
import {
  exchangeCodeForProfile,
  googleOAuthConfig,
  OAUTH_STATE_COOKIE,
} from '@/lib/googleOAuth'

function failureRedirect(request: NextRequest, reason: string) {
  const url = new URL('/login', request.nextUrl.origin)
  url.searchParams.set('error', reason)
  const response = NextResponse.redirect(url)
  response.cookies.set(OAUTH_STATE_COOKIE, '', { path: '/', maxAge: 0 })
  return response
}

export async function GET(request: NextRequest) {
  const config = googleOAuthConfig(request)
  if (!config) return failureRedirect(request, 'google_unavailable')

  const code = request.nextUrl.searchParams.get('code')
  const returnedState = request.nextUrl.searchParams.get('state')
  const expectedState = request.cookies.get(OAUTH_STATE_COOKIE)?.value

  if (!code || !returnedState || !expectedState) {
    return failureRedirect(request, 'google_failed')
  }

  // Constant-time compare, and a length check first because timingSafeEqual
  // throws on mismatched buffer lengths.
  const a = Buffer.from(returnedState)
  const b = Buffer.from(expectedState)
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return failureRedirect(request, 'google_failed')
  }

  try {
    const profile = await exchangeCodeForProfile(code, config)

    // An unverified Google address could belong to somebody else; linking it to
    // an existing account would be an account takeover.
    if (!profile.emailVerified) {
      return failureRedirect(request, 'google_email_unverified')
    }

    const existing = await prisma.user.findUnique({ where: { email: profile.email } })

    if (existing && !existing.isActive) {
      return failureRedirect(request, 'account_disabled')
    }

    const user = existing
      ? await prisma.user.update({
          where: { id: existing.id },
          data: {
            googleId: existing.googleId ?? profile.sub,
            image: existing.image ?? profile.picture ?? null,
            emailVerified: true,
            emailVerifiedAt: existing.emailVerifiedAt ?? new Date(),
            lastLoginAt: new Date(),
          },
        })
      : await prisma.user.create({
          data: {
            email: profile.email,
            name: profile.name,
            password: null,
            googleId: profile.sub,
            image: profile.picture ?? null,
            role: 'USER',
            authProvider: 'google',
            emailVerified: true,
            emailVerifiedAt: new Date(),
            lastLoginAt: new Date(),
            marketingConsent: false,
            signupSource: 'google-oauth',
          },
        })

    const response = NextResponse.redirect(new URL('/', request.nextUrl.origin))
    response.cookies.set(OAUTH_STATE_COOKIE, '', { path: '/', maxAge: 0 })
    return attachSession(response, toSessionUser(user))
  } catch (error) {
    console.error('[auth/google/callback] failed:', error)
    return failureRedirect(request, 'google_failed')
  }
}
