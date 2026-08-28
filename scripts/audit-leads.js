/* Shows the newest leads with the funnel fields that drive follow-up. */
const { PrismaClient } = require('@prisma/client')
const prisma = new PrismaClient()

async function main() {
  const rows = await prisma.contact.findMany({
    orderBy: { createdAt: 'desc' },
    take: 5,
    select: {
      inquiryId: true, name: true, email: true, country: true,
      productCategory: true, expectedQuantity: true, urgency: true,
      status: true, priority: true, nextFollowUpDate: true, createdAt: true,
    },
  })
  console.log(JSON.stringify(rows, null, 2))
  console.log('total contacts:', await prisma.contact.count())
  await prisma.$disconnect()
}
main().catch(e => { console.error(e); process.exit(1) })
