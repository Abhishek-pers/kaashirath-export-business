import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import { googleOAuthConfig, OAUTH_STATE_COOKIE } from '@/lib/googleOAuth'

export async function GET(request: NextRequest) {
  const config = googleOAuthConfig(request)
  if (!config) {
    return NextResponse.json(
      { error: 'Google sign-in is not configured on this deployment.' },
      { status: 503 }
    )
  }

  // Signed into a cookie and compared on the way back, so a third party cannot
  // hand the user a callback URL for an account they control (login CSRF).
  const state = crypto.randomBytes(32).toString('base64url')

  const authorizeUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth')
  authorizeUrl.searchParams.set('client_id', config.clientId)
  authorizeUrl.searchParams.set('redirect_uri', config.redirectUri)
  authorizeUrl.searchParams.set('response_type', 'code')
  authorizeUrl.searchParams.set('scope', 'openid email profile')
  authorizeUrl.searchParams.set('state', state)
  authorizeUrl.searchParams.set('prompt', 'select_account')

  const response = NextResponse.redirect(authorizeUrl.toString())
  response.cookies.set(OAUTH_STATE_COOKIE, state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 600,
  })
  return response
}
