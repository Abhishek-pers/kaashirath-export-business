import { PrismaClient } from '@prisma/client'

/**
 * Single shared Prisma client.
 *
 * Route handlers previously did `new PrismaClient()` at module scope and then
 * called `$disconnect()` at the end of each request. That tears down the pool
 * the *other* in-flight requests are still using, which surfaces as intermittent
 * "Engine is not yet connected" / "Response from the Engine was empty" errors
 * under concurrency. Next.js also re-evaluates modules on hot reload, so the old
 * pattern leaked a new connection pool on every edit in dev.
 *
 * Never call $disconnect() on this client from a request handler.
 */
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient }

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  })

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}

export default prisma
