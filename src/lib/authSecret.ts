/**
 * Single place that resolves the JWT signing secret for Node-runtime routes.
 *
 * Fourteen call sites previously used `process.env.JWT_SECRET || 'kaashirath-secret-key'`.
 * If the environment variable were ever missing in production, every one of them would
 * silently fall back to a secret that is committed to the repository, letting anyone
 * mint a valid admin token. Failing loudly is the only safe behaviour.
 */

const INSECURE_DEFAULTS = new Set([
  'kaashirath-secret-key',
  'your-secret-key',
  'change-me',
  'secret',
])

export function requireJwtSecret(): string {
  const secret = process.env.JWT_SECRET
  if (!secret || secret.length < 32 || INSECURE_DEFAULTS.has(secret)) {
    throw new Error(
      'JWT_SECRET is missing, shorter than 32 characters, or set to a known default. Refusing to sign or verify tokens.'
    )
  }
  return secret
}
