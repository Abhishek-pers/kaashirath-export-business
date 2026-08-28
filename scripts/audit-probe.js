/* Read-only probe: counts rows in the tables that matter for the customer funnel. */
const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  const out = {}
  const tables = {
    contacts: () => prisma.contact.count(),
    quotes: () => prisma.quote.count(),
    quoteItems: () => prisma.quoteItem.count(),
    users: () => prisma.user.count(),
    products: () => prisma.product.count(),
    suppliers: () => prisma.supplier.count(),
    orders: () => prisma.order.count(),
    notifications: () => prisma.notification.count(),
    securityLogs: () => prisma.securityLog.count(),
    auditLogs: () => prisma.auditLog.count(),
    followUps: () => prisma.contactFollowUp.count(),
  }
  for (const [k, fn] of Object.entries(tables)) {
    try { out[k] = await fn() } catch (e) { out[k] = 'ERR: ' + e.message.split('\n')[0] }
  }
  console.log(JSON.stringify(out, null, 2))
  await prisma.$disconnect()
}
main().catch(e => { console.error(e); process.exit(1) })
