/**
 * Verifies that a real database admin (whose role enum is uppercase "ADMIN")
 * can actually reach the admin APIs.
 *
 * This exists because moving authentication onto the database changed the role
 * casing on the token: the old hardcoded login issued role "admin" while the
 * Prisma enum issues "ADMIN". Several routes compared with `role !== 'admin'`,
 * which silently locked genuine admins out of the analytics dashboard, the
 * customer targeting API and the Excel product upload.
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
  console.log(`Admin API access (${BASE})\n`)

  console.log('Role casing in the database')
  const admin = await prisma.user.findUnique({
    where: { email: ADMIN_EMAIL },
    select: { role: true, isActive: true },
  })
  check('an admin account exists', !!admin, `email=${ADMIN_EMAIL}`)
  check('the account is active', !!admin && admin.isActive)
  // The whole point of the fix: the stored role is NOT lowercase 'admin'.
  check(
    'stored role is the uppercase enum',
    !!admin && admin.role === 'ADMIN',
    `role=${admin && admin.role}`
  )

  console.log('\nSigning in')
  const login = await fetch(BASE + '/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: ADMIN_EMAIL, password: ADMIN_PASSWORD }),
  })
  check('admin can sign in', login.status === 200, `status ${login.status}`)

  const rawCookie = login.headers.get('set-cookie') || ''
  const token = /auth-token=([^;]+)/.exec(rawCookie)
  check('a session cookie was issued', !!token)
  if (!token) {
    await prisma.$disconnect()
    return report()
  }
  const cookie = `auth-token=${token[1]}`

  const body = await login.json().catch(() => ({}))
  const sessionRole = body && body.user && body.user.role
  // Normalised on the way out so every UI comparison sees one casing.
  check('session role is normalised to lowercase', sessionRole === 'admin', `role=${sessionRole}`)

  console.log('\nAdmin endpoints accept the admin session')
  const endpoints = [
    ['/api/admin/analytics?timeRange=7d', 'analytics dashboard data'],
    ['/api/analytics/track', 'analytics track summary'],
    ['/api/admin/target-customer', 'customer targeting campaigns'],
  ]
  for (const [path, label] of endpoints) {
    const res = await fetch(BASE + path, { headers: { cookie } })
    // 403 is the specific failure this audit guards against.
    check(`${label} is not forbidden`, res.status !== 403, `status ${res.status}`)
    check(`${label} responds OK`, res.status === 200, `status ${res.status}`)
  }

  console.log('\nNon-admins are still refused')
  const anon = await fetch(BASE + '/api/admin/analytics?timeRange=7d')
  check('anonymous request is refused', anon.status === 401 || anon.status === 403, `status ${anon.status}`)

  const forged = await fetch(BASE + '/api/admin/target-customer', {
    headers: { cookie: 'auth-token=not-a-real-token' },
  })
  check('a forged token is refused', forged.status >= 400, `status ${forged.status}`)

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
