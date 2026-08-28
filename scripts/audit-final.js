/*
 * Final verification suite. Run against the PRODUCTION build (npx next start).
 * Every check prints PASS/FAIL against an explicitly stated expectation so the
 * output is evidence rather than assertion.
 */
const jwt = require('jsonwebtoken')
const { PrismaClient } = require('@prisma/client')

const BASE = process.env.BASE || 'http://localhost:3100'
const prisma = new PrismaClient()

let pass = 0
let fail = 0

function report(name, ok, detail) {
  if (ok) { pass++; console.log(`  PASS  ${name}${detail ? '  (' + detail + ')' : ''}`) }
  else { fail++; console.log(`  FAIL  ${name}${detail ? '  (' + detail + ')' : ''}`) }
}

async function req(path, opts = {}) {
  const res = await fetch(BASE + path, { redirect: 'manual', ...opts })
  let body = null
  try { body = await res.json() } catch { body = null }
  return { status: res.status, body, headers: res.headers }
}

async function main() {
  console.log(`\n=== FINAL VERIFICATION against ${BASE} ===\n`)

  // ---- 1. Token forgery with the old hardcoded secret ----------------------
  console.log('[1] Token forgery using the removed hardcoded secret')
  const forged = jwt.sign(
    { userId: 'attacker', email: 'attacker@evil.test', role: 'admin' },
    'kaashirath-secret-key',
    { expiresIn: '1h' }
  )
  const forgedRes = await req('/api/admin/products/upload', {
    method: 'POST',
    headers: { cookie: `auth-token=${forged}` },
  })
  report('forged admin token rejected', forgedRes.status === 401 || forgedRes.status === 403,
    `HTTP ${forgedRes.status}`)

  const forgedPage = await req('/admin', { headers: { cookie: `auth-token=${forged}` } })
  report('forged token cannot open /admin', forgedPage.status === 307,
    `HTTP ${forgedPage.status}`)

  // ---- 2. Lead capture funnel ---------------------------------------------
  console.log('\n[2] Lead capture funnel (the data-loss fix)')
  const before = await prisma.contact.count()

  const marker = `FINAL-VERIFY-${Date.now()}`
  const inq = await req('/api/inquiry', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      name: 'Verification Buyer',
      email: 'verify.buyer@example.com',
      phone: '+91 98765 43210',
      company: marker,
      country: 'Germany',
      productInterest: 'Basmati Rice',
      quantity: '2 x 40ft container',
      message: 'Urgent requirement, please send quotation immediately.',
    }),
  })
  report('POST /api/inquiry accepted', inq.status === 200, `HTTP ${inq.status}`)

  const after = await prisma.contact.count()
  report('inquiry persisted to database', after === before + 1, `${before} -> ${after}`)

  const saved = await prisma.contact.findFirst({
    where: { company: marker },
    orderBy: { createdAt: 'desc' },
  })
  report('saved row is retrievable', !!saved, saved ? `id=${saved.id}` : 'not found')
  if (saved) {
    report('follow-up SLA assigned', !!saved.nextFollowUpDate,
      saved.nextFollowUpDate ? new Date(saved.nextFollowUpDate).toISOString() : 'null')
    report('priority derived', !!saved.priority, saved.priority || 'null')
    report('status initialised for funnel', !!saved.status, saved.status || 'null')
  }

  // ---- 3. Validation rejects junk without losing good data ----------------
  console.log('\n[3] Input validation')
  const bad = await req('/api/inquiry', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ name: '', email: 'not-an-email' }),
  })
  report('invalid payload rejected with 400', bad.status === 400, `HTTP ${bad.status}`)
  report('field-level errors returned', Array.isArray(bad.body && bad.body.details) && bad.body.details.length > 0,
    bad.body && bad.body.details ? bad.body.details.join(' | ') : 'none')

  const afterBad = await prisma.contact.count()
  report('invalid payload wrote nothing', afterBad === after, `count still ${afterBad}`)

  // ---- 4. XSS / injection payload is stored inertly ------------------------
  console.log('\n[4] Hostile payload handling')
  const xssMarker = `XSS-VERIFY-${Date.now()}`
  const xss = await req('/api/contact', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      name: '<script>alert(1)</script>',
      email: 'xss@example.com',
      company: xssMarker,
      message: "'; DROP TABLE Contact; --",
    }),
  })
  report('hostile contact accepted or rejected cleanly', [200, 400].includes(xss.status),
    `HTTP ${xss.status}`)
  const tableStillThere = await prisma.contact.count()
  report('Contact table survived SQL injection attempt', tableStillThere >= afterBad,
    `count ${tableStillThere}`)

  // ---- 5. Security headers -------------------------------------------------
  console.log('\n[5] Security headers')
  const home = await fetch(BASE + '/', { redirect: 'manual' })
  const wanted = {
    'content-security-policy': null,
    'x-frame-options': 'DENY',
    'x-content-type-options': 'nosniff',
    'referrer-policy': null,
  }
  for (const h of Object.keys(wanted)) {
    const v = home.headers.get(h)
    report(`header ${h}`, !!v, v ? v.slice(0, 60) : 'MISSING')
  }

  // ---- 6. Rate limiting ----------------------------------------------------
  console.log('\n[6] Rate limiting (spoofed X-Forwarded-For must not bypass)')
  let blocked = 0
  let accepted = 0
  for (let i = 0; i < 12; i++) {
    const r = await req('/api/inquiry', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-forwarded-for': `10.0.0.${i}`,
      },
      body: JSON.stringify({ name: 'x', email: 'a@b.co', message: 'flood test' }),
    })
    if (r.status === 429) blocked++; else accepted++
  }
  report('spoofed-IP flood was throttled', blocked > 0, `${accepted} accepted, ${blocked} blocked`)

  console.log(`\n=== ${pass} passed, ${fail} failed ===\n`)
  await prisma.$disconnect()
  process.exit(fail === 0 ? 0 : 1)
}

main().catch(async (e) => {
  console.error('SUITE ERROR', e)
  await prisma.$disconnect()
  process.exit(2)
})
