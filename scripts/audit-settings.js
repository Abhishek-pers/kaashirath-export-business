/**
 * Verifies that the enquiry notification address can be changed at runtime by
 * an administrator, and only by an administrator.
 *
 * The address used to be hardcoded in several route handlers, so redirecting
 * enquiries meant editing source and redeploying. This audit proves the new
 * setting is readable, writable, validated, access-controlled, audited, and
 * that it actually changes where notifications would be delivered.
 */
const { PrismaClient } = require('@prisma/client')

const BASE = process.env.BASE_URL || 'http://localhost:3100'
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@kaashirath.com'
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD

let passed = 0
let failed = 0

function check(label, ok, detail) {
  if (ok) {
    passed++
    console.log(`  PASS  ${label}`)
  } else {
    failed++
    console.log(`  FAIL  ${label}${detail ? ` -> ${detail}` : ''}`)
  }
}

async function main() {
  if (!ADMIN_PASSWORD) {
    console.error('Set ADMIN_PASSWORD before running this audit.')
    process.exit(2)
  }
  const prisma = new PrismaClient()
  console.log(`Enquiry notification settings (${BASE})\n`)

  console.log('Access control')
  const anon = await fetch(BASE + '/api/admin/settings')
  check('anonymous cannot read the setting', anon.status === 401, `status ${anon.status}`)

  const anonWrite = await fetch(BASE + '/api/admin/settings', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ salesNotificationEmail: 'attacker@evil.test' }),
  })
  check('anonymous cannot redirect enquiries', anonWrite.status === 401, `status ${anonWrite.status}`)

  const login = await fetch(BASE + '/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
  })
  const m = /auth-token=([^;]+)/.exec(login.headers.get('set-cookie') || '')
  check('admin signed in', login.status === 200 && !!m, `status ${login.status}`)
  if (!m) {
    await prisma.$disconnect()
    return report()
  }
  const cookie = `auth-token=${m[1]}`

  console.log('\nReading the current value')
  const before = await fetch(BASE + '/api/admin/settings', { headers: { cookie } })
  check('admin can read the setting', before.status === 200, `status ${before.status}`)
  const beforeBody = await before.json().catch(() => ({}))
  const original = beforeBody.salesNotificationEmail
  console.log(`        effective recipient: ${beforeBody.effectiveRecipient || '(none configured)'}`)

  console.log('\nValidation')
  for (const bad of ['not-an-email', '', 'a@b.com, broken']) {
    const res = await fetch(BASE + '/api/admin/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', cookie },
      body: JSON.stringify({ salesNotificationEmail: bad }),
    })
    check(`rejects ${JSON.stringify(bad)}`, res.status === 400, `status ${res.status}`)
  }

  console.log('\nChanging the address')
  const target = 'enquiries-test@kaashirath.com'
  const put = await fetch(BASE + '/api/admin/settings', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', cookie },
    body: JSON.stringify({ salesNotificationEmail: target }),
  })
  check('admin can save a new address', put.status === 200, `status ${put.status}`)

  const stored = await prisma.systemSetting.findUnique({
    where: { key: 'sales_notification_email' },
  })
  check('the new address is persisted', !!stored && stored.value === target, `stored=${stored && stored.value}`)

  const after = await fetch(BASE + '/api/admin/settings', { headers: { cookie } })
  const afterBody = await after.json().catch(() => ({}))
  check(
    'the change is what the app would now use',
    afterBody.effectiveRecipient === target,
    `effective=${afterBody.effectiveRecipient}`
  )

  console.log('\nA comma separated team address works')
  const team = 'a@kaashirath.com, b@kaashirath.com'
  const putTeam = await fetch(BASE + '/api/admin/settings', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', cookie },
    body: JSON.stringify({ salesNotificationEmail: team }),
  })
  check('multiple recipients are accepted', putTeam.status === 200, `status ${putTeam.status}`)

  console.log('\nThe change is audited')
  const log = await prisma.auditLog.findFirst({
    where: { action: 'UPDATE_SALES_NOTIFICATION_EMAIL' },
    orderBy: { timestamp: 'desc' },
  })
  check('an audit entry was written', !!log)
  check(
    'the audit entry records the new address',
    !!log && log.changes.includes('@kaashirath.com'),
    log && log.changes
  )

  // Leave the environment as it was found.
  if (original) {
    await fetch(BASE + '/api/admin/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', cookie },
      body: JSON.stringify({ salesNotificationEmail: original }),
    })
  } else {
    await prisma.systemSetting
      .delete({ where: { key: 'sales_notification_email' } })
      .catch(() => {})
  }
  console.log('\n  (restored the original setting)')

  await prisma.$disconnect()
  report()
}

function report() {
  console.log(`\n${passed} passed, ${failed} failed`)
  process.exit(failed === 0 ? 0 : 1)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
