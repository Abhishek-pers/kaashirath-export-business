#!/usr/bin/env node
/**
 * Exports every table to a single JSON file so the data can be loaded into a
 * different database engine.
 *
 * The local database is SQLite, which a hosted platform cannot use: its
 * filesystem is ephemeral, so the file is discarded on every deploy and all
 * customer enquiries with it. Moving to Postgres therefore needs a portable
 * copy of the data that does not depend on the SQLite file format.
 *
 * Usage:
 *   node scripts/export-data.js [outfile]
 */
const fs = require('fs')
const path = require('path')
const { PrismaClient, Prisma } = require('@prisma/client')

const prisma = new PrismaClient()

// Ordered so that parents are written before the rows that reference them;
// the importer replays this list top to bottom to satisfy foreign keys.
const MODELS = [
  'user',
  'userSession',
  'passwordResetToken',
  'productCategory',
  'supplier',
  'product',
  'productSpecification',
  'productVariant',
  'contact',
  'contactFollowUp',
  'quote',
  'quoteItem',
  'order',
  'orderItem',
  'payment',
  'securityLog',
  'auditLog',
  'notificationTemplate',
  'notification',
  'systemSetting',
  'analyticsEvent',
  'visitorSession',
  'visitorProfile',
  'cartEvent',
  'geoVisit',
]

/**
 * Refuses to export a partial copy. An earlier version of this list was written
 * by hand and silently omitted suppliers, follow-ups, security logs and cart
 * events, which would have been lost on the move to Postgres without any error
 * being raised. Comparing against the schema makes that failure impossible.
 */
function assertCoversSchema() {
  const inSchema = Prisma.dmmf.datamodel.models.map(
    (m) => m.name.charAt(0).toLowerCase() + m.name.slice(1)
  )
  const listed = new Set(MODELS)
  const missing = inSchema.filter((m) => !listed.has(m))
  const unknown = MODELS.filter((m) => !inSchema.includes(m))

  if (missing.length || unknown.length) {
    if (missing.length) {
      console.error('These models exist in the schema but are not exported:')
      missing.forEach((m) => console.error('  - ' + m))
    }
    if (unknown.length) {
      console.error('These models are listed but do not exist in the schema:')
      unknown.forEach((m) => console.error('  - ' + m))
    }
    console.error('\nUpdate MODELS in scripts/export-data.js. Refusing to write a partial export.')
    process.exit(1)
  }
}

async function main() {
  assertCoversSchema()

  const outfile = process.argv[2] || path.join(process.cwd(), 'data-export.json')
  const dump = { exportedAt: new Date().toISOString(), tables: {} }
  const summary = []

  for (const model of MODELS) {
    const rows = await prisma[model].findMany()
    dump.tables[model] = rows
    summary.push([model, String(rows.length)])
  }

  fs.writeFileSync(
    outfile,
    // Dates need to survive the round trip; JSON.stringify already emits ISO
    // strings and the importer hands them back to Prisma, which parses them.
    JSON.stringify(dump, null, 2)
  )

  console.log(`Exported to ${outfile}\n`)
  let total = 0
  for (const [model, count] of summary) {
    console.log(`  ${model.padEnd(22)} ${count}`)
    total += Number(count)
  }
  console.log(`\n  ${'TOTAL'.padEnd(22)} ${total} rows`)
}

main()
  .catch((e) => {
    console.error('Export failed:', e)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
