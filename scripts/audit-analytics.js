/**
 * Verifies that visitor analytics are written to and read from the database,
 * and that nothing touches the filesystem any more.
 */
const fs = require('fs')
const path = require('path')
const { PrismaClient } = require('@prisma/client')

const BASE = process.env.BASE_URL || 'http://localhost:3100'
const prisma = new PrismaClient()

let passed = 0
let failed = 0

function check(name, condition, detail) {
  if (condition) {
    passed++
    console.log(`  PASS  ${name}`)
  } else {
    failed++
    console.log(`  FAIL  ${name}${detail ? ' -> ' + detail : ''}`)
  }
}

async function main() {
  console.log(`\nAnalytics persistence (${BASE})\n`)

  const sessionId = `verify_${Date.now()}`

  const before = {
    events: await prisma.analyticsEvent.count(),
    geo: await prisma.geoVisit.count(),
    sessions: await prisma.visitorSession.count(),
    cart: await prisma.cartEvent.count(),
  }

  console.log('History survived the migration')
  check('events were imported', before.events > 0, `count=${before.events}`)
  check('sessions were imported', before.sessions > 0, `count=${before.sessions}`)
  check('geo visits were imported', before.geo > 0, `count=${before.geo}`)

  console.log('\nWriting a new event through the API')
  const dataFilesBefore = snapshotDataFiles()

  // The route derives the session from the session_id cookie or the
  // x-session-id header and ignores any sessionId in the body, so the header
  // is the only way to tie this event to a known session.
  const res = await fetch(BASE + '/api/analytics/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-session-id': sessionId },
    body: JSON.stringify({
      sessionId,
      event: 'page_view',
      page: '/products/spices',
      data: { source: 'analytics-verification' },
    }),
  })
  check('track endpoint accepts the event', res.ok, `status ${res.status}`)

  // The route responds before the write settles in some paths, so allow a moment.
  await new Promise((r) => setTimeout(r, 1500))

  const after = {
    events: await prisma.analyticsEvent.count(),
    geo: await prisma.geoVisit.count(),
    sessions: await prisma.visitorSession.count(),
  }

  check('a row was added to analytics_events', after.events > before.events,
    `${before.events} -> ${after.events}`)
  check('a row was added to geo_visits', after.geo > before.geo,
    `${before.geo} -> ${after.geo}`)

  const session = await prisma.visitorSession.findUnique({ where: { sessionId } })
  check('a visitor session row was created', !!session, 'not found')
  check('page view was counted on the session', (session?.pageViews ?? 0) >= 1,
    `pageViews=${session?.pageViews}`)

  console.log('\nFilesystem is no longer used as storage')
  const dataFilesAfter = snapshotDataFiles()
  const changed = Object.keys(dataFilesAfter).filter(
    (f) => dataFilesAfter[f] !== dataFilesBefore[f]
  )
  check('no analytics JSON file was modified', changed.length === 0, changed.join(', '))

  console.log('\nAdmin dashboard still gets its data')
  const admin = await fetch(BASE + '/api/admin/analytics?timeRange=30d', { redirect: 'manual' })
  check('analytics endpoint is protected or serves data',
    [200, 401, 307, 302].includes(admin.status), `status ${admin.status}`)

  if (admin.status === 200) {
    const body = await admin.json().catch(() => ({}))
    const payload = body.data ?? body
    check('response keeps the overview shape', !!payload.overview,
      JSON.stringify(Object.keys(payload)).slice(0, 120))
  }

  console.log(`\n${passed} passed, ${failed} failed\n`)
  process.exitCode = failed === 0 ? 0 : 1
}

function snapshotDataFiles() {
  const dir = path.join(process.cwd(), 'data')
  const files = ['events.json', 'sessions.json', 'clients.json', 'cart_analytics.json', 'geolocation.json']
  const out = {}
  for (const f of files) {
    const full = path.join(dir, f)
    out[f] = fs.existsSync(full) ? fs.statSync(full).mtimeMs + ':' + fs.statSync(full).size : 'absent'
  }
  return out
}

main()
  .catch((e) => {
    console.error('Harness error:', e.message)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
