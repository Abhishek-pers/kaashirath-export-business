// Imported via the narrow subpath so the bundler does not pull in jose's JWE
// decrypt path, which references CompressionStream and warns under Edge runtime.
import { jwtVerify } from 'jose/jwt/verify'

/**
 * Edge-safe JWT verification, used by middleware.
 *
 * `jsonwebtoken` depends on Node crypto and cannot run in the Edge runtime that
 * Next.js middleware uses, so middleware previously did nothing more than check
 * that an `auth-token` cookie was present - or, in the active middleware, did not
 * check admin routes at all. `jose` verifies the same HS256 tokens that
 * /api/auth/login issues, so the signature is actually validated at the edge.
 */

const INSECURE_DEFAULTS = new Set([
  'kaashirath-secret-key',
  'your-secret-key',
  'change-me',
  'secret',
])

export function getJwtSecret(): Uint8Array | null {
  const secret = process.env.JWT_SECRET
  if (!secret || secret.length < 32 || INSECURE_DEFAULTS.has(secret)) {
    // Refuse to validate against a weak or missing secret: treating everyone as
    // unauthenticated is safe, silently accepting forged tokens is not.
    console.error(
      '[auth] JWT_SECRET is missing, too short (<32 chars), or a known default. All authenticated routes will deny access until it is set.'
    )
    return null
  }
  return new TextEncoder().encode(secret)
}

export interface AuthClaims {
  userId?: string
  email?: string
  role?: string
  [k: string]: unknown
}

export async function verifyAuthToken(token: string | undefined): Promise<AuthClaims | null> {
  if (!token) return null
  const secret = getJwtSecret()
  if (!secret) return null
  try {
    const { payload } = await jwtVerify(token, secret, { algorithms: ['HS256'] })
    return payload as AuthClaims
  } catch {
    return null
  }
}

const ADMIN_ROLES = new Set(['admin', 'super_admin'])

/**
 * Case-insensitive because roles reach this code from two sources that disagree
 * on casing: the database enum is uppercase (ADMIN) while the supplier portal
 * and older tokens use lowercase. Comparing against a single casing silently
 * locked real admins out of every admin API.
 */
export function isAdminRole(role: unknown): boolean {
  return typeof role === 'string' && ADMIN_ROLES.has(role.trim().toLowerCase())
}

export function isAdmin(claims: AuthClaims | null): boolean {
  return !!claims && isAdminRole(claims.role)
}
