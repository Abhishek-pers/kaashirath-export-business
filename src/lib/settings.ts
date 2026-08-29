import { prisma } from './prisma'

/**
 * Runtime-editable configuration backed by the SystemSetting table.
 *
 * Values that a business owner needs to change - most importantly the mailbox
 * that new enquiries are sent to - must not live in environment variables,
 * because changing those requires a redeploy and access to the hosting
 * dashboard. Storing them in the database lets the owner change them from the
 * admin screen while the site keeps running.
 */

export const SALES_NOTIFICATION_EMAIL = 'sales_notification_email'
export const COMPANY_EMAIL = 'company_email'

// Short cache so a burst of enquiries does not hit the database for every send,
// while an edit still takes effect within seconds without a restart.
const CACHE_TTL_MS = 30_000
const cache = new Map<string, { value: string | null; expires: number }>()

export function invalidateSettingsCache(key?: string): void {
  if (key) cache.delete(key)
  else cache.clear()
}

export async function getSetting(key: string): Promise<string | null> {
  const hit = cache.get(key)
  if (hit && hit.expires > Date.now()) return hit.value

  try {
    const row = await prisma.systemSetting.findUnique({ where: { key } })
    const value = row && row.isActive ? row.value : null
    cache.set(key, { value, expires: Date.now() + CACHE_TTL_MS })
    return value
  } catch (err) {
    // A settings lookup must never break the request that triggered it; the
    // caller falls back to its environment default.
    console.error(`[settings] failed to read "${key}":`, (err as Error).message)
    return null
  }
}

export async function setSetting(
  key: string,
  value: string,
  description?: string
): Promise<void> {
  await prisma.systemSetting.upsert({
    where: { key },
    update: { value, isActive: true },
    create: { key, value, description, category: 'notifications', isActive: true },
  })
  invalidateSettingsCache(key)
}

/**
 * Accepts a single address or a comma-separated list, so enquiries can be sent
 * to a whole sales team. Returns null when nothing usable is configured.
 */
export function normaliseEmailList(input: string): string | null {
  const parts = input
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean)

  if (parts.length === 0) return null

  const pattern = /^[^\s@]+@[^\s@,]+\.[^\s@,]+$/
  for (const part of parts) {
    if (!pattern.test(part)) return null
  }
  return parts.join(', ')
}

/**
 * Where new enquiry notifications go. The database setting wins so the owner
 * can redirect enquiries without a deploy; the environment variables remain as
 * the fallback for a fresh install that has never visited the admin screen.
 */
export async function getSalesInbox(): Promise<string | null> {
  const configured = await getSetting(SALES_NOTIFICATION_EMAIL)
  if (configured) {
    const valid = normaliseEmailList(configured)
    if (valid) return valid
    console.warn('[settings] sales_notification_email is not a valid address list; ignoring it.')
  }

  const fromEnv =
    process.env.SALES_MANAGER_EMAIL ||
    process.env.ADMIN_EMAIL ||
    process.env.BUSINESS_EMAIL

  if (fromEnv) {
    const valid = normaliseEmailList(fromEnv)
    if (valid) return valid
  }

  return await getSetting(COMPANY_EMAIL)
}
