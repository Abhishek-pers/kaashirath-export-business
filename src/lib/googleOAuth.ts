import type { NextRequest } from 'next/server'

export const OAUTH_STATE_COOKIE = 'google-oauth-state'

export type GoogleOAuthConfig = {
  clientId: string
  clientSecret: string
  redirectUri: string
}

/**
 * Returns null when Google sign-in has not been configured, so the rest of the
 * site keeps working with email/password alone rather than failing at boot.
 */
export function googleOAuthConfig(request: NextRequest): GoogleOAuthConfig | null {
  const clientId = process.env.GOOGLE_CLIENT_ID
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET
  if (!clientId || !clientSecret) return null

  // NEXT_PUBLIC_SITE_URL is authoritative in production. Falling back to the
  // request origin keeps local development working without extra configuration,
  // but it must never win in production: an attacker-controlled Host header
  // would otherwise redirect the OAuth code to their own domain.
  const configuredOrigin = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '')
  const origin =
    configuredOrigin || (process.env.NODE_ENV === 'production' ? null : request.nextUrl.origin)

  if (!origin) return null

  return {
    clientId,
    clientSecret,
    redirectUri: `${origin}/api/auth/google/callback`,
  }
}

export type GoogleProfile = {
  sub: string
  email: string
  emailVerified: boolean
  name: string
  picture?: string
}

export async function exchangeCodeForProfile(
  code: string,
  config: GoogleOAuthConfig
): Promise<GoogleProfile> {
  const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: config.clientId,
      client_secret: config.clientSecret,
      redirect_uri: config.redirectUri,
      grant_type: 'authorization_code',
    }),
  })

  if (!tokenResponse.ok) {
    throw new Error(`Google token exchange failed with status ${tokenResponse.status}`)
  }

  const tokens = (await tokenResponse.json()) as { access_token?: string }
  if (!tokens.access_token) {
    throw new Error('Google token exchange returned no access token')
  }

  const profileResponse = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
    headers: { Authorization: `Bearer ${tokens.access_token}` },
  })

  if (!profileResponse.ok) {
    throw new Error(`Google profile lookup failed with status ${profileResponse.status}`)
  }

  const profile = (await profileResponse.json()) as {
    sub?: string
    email?: string
    email_verified?: boolean
    name?: string
    picture?: string
  }

  if (!profile.sub || !profile.email) {
    throw new Error('Google profile was missing a subject or email')
  }

  return {
    sub: profile.sub,
    email: profile.email.trim().toLowerCase(),
    emailVerified: profile.email_verified === true,
    name: profile.name?.trim() || profile.email.split('@')[0],
    picture: profile.picture,
  }
}
