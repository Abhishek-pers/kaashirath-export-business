import type { NextRequest } from 'next/server'

/**
 * Client IP resolution for rate limiting and audit metadata.
 *
 * X-Forwarded-For is attacker-controlled unless you are behind a proxy you trust
 * and you read the correct position in the chain. Blindly taking the first value
 * (the previous behaviour) let anyone bypass every rate limit by rotating a header:
 * 14 posts with rotating XFF were all accepted against a 5/min limit.
 *
 * TRUST_PROXY_HOPS says how many proxies sit in front of the app:
 *   0 (default) - not behind a trusted proxy; ignore XFF entirely.
 *   1           - one trusted proxy (typical Vercel / single nginx / Cloudflare).
 *   n           - n trusted proxies.
 *
 * With n hops the client IP is the nth entry counted from the RIGHT, because the
 * rightmost entries are the ones appended by infrastructure we control. Anything a
 * client injects ends up on the left and is therefore ignored.
 */
function trustedHops(): number {
  const raw = Number(process.env.TRUST_PROXY_HOPS ?? 0)
  return Number.isFinite(raw) && raw > 0 ? Math.floor(raw) : 0
}

export function getClientIp(request: NextRequest): string {
  const hops = trustedHops()

  // Platform-provided headers are set by infrastructure, not the client.
  const platformIp =
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-vercel-forwarded-for') ||
    request.headers.get('x-real-ip')

  if (hops === 0) {
    // Not behind a trusted proxy: never believe a client-supplied chain.
    return platformIp || 'unknown'
  }

  const forwarded = request.headers.get('x-forwarded-for')
  if (forwarded) {
    const chain = forwarded.split(',').map((s) => s.trim()).filter(Boolean)
    // Count from the right: chain[len - hops] is the address the outermost
    // trusted proxy actually observed.
    const idx = chain.length - hops
    if (idx >= 0 && idx < chain.length) return chain[idx]
    if (chain.length > 0) return chain[0]
  }

  return platformIp || 'unknown'
}
