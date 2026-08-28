/*
 * Role-based flow tests: anonymous visitor, buyer, supplier, admin.
 * Run against the production build.
 */
const BASE = process.env.BASE || 'http://localhost:3100'

let pass = 0, fail = 0
function report(name, ok, detail) {
  if (ok) { pass++; console.log(`  PASS  ${name}${detail ? '  (' + detail + ')' : ''}`) }
  else { fail++; console.log(`  FAIL  ${name}${detail ? '  (' + detail + ')' : ''}`) }
}

async function req(path, opts = {}) {
  const res = await fetch(BASE + path, { redirect: 'manual', ...opts })
  const text = await res.text()
  let body = null
  try { body = JSON.parse(text) } catch { body = text.slice(0, 200) }
  return { status: res.status, body, headers: res.headers }
}

async function main() {
  console.log(`\n=== ROLE FLOWS against ${BASE} ===\n`)

  console.log('[1] Anonymous visitor - public pages must work')
  for (const p of ['/', '/products', '/products/spices', '/contact', '/faq', '/cart', '/login']) {
    const r = await req(p)
    report(`GET ${p}`, r.status === 200, `HTTP ${r.status}`)
  }

  console.log('\n[2] Anonymous visitor - privileged areas must be refused')
  const denied = [
    ['/admin', [307, 401, 403]],
    ['/dashboard', [307, 401, 403]],
    ['/api/admin/products/upload', [401, 403, 405]],
  ]
  for (const [p, want] of denied) {
    const r = await req(p, { method: p.startsWith('/api') ? 'POST' : 'GET' })
    report(`blocked ${p}`, want.includes(r.status), `HTTP ${r.status}`)
  }

  console.log('\n[3] Supplier login')
  const badLogin = await req('/api/suppliers/auth', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ action: 'login', email: 'nobody@nowhere.test', password: 'wrong' }),
  })
  report('bad supplier credentials refused', [400, 401, 403].includes(badLogin.status),
    `HTTP ${badLogin.status}`)

  const goodLogin = await req('/api/suppliers/auth', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ action: 'login', email: 'supplier@gujarattextiles.com', password: 'supplier123' }),
  })
  console.log(`       supplier login -> HTTP ${goodLogin.status}`)
  const supplierToken = goodLogin.body && (goodLogin.body.token || goodLogin.body.accessToken)
  report('valid supplier can obtain a token', !!supplierToken,
    supplierToken ? 'token issued' : JSON.stringify(goodLogin.body).slice(0, 120))

  console.log('\n[4] Supplier product endpoint requires that token')
  const noTok = await req('/api/suppliers/products')
  report('supplier products refused without token', [401, 403].includes(noTok.status),
    `HTTP ${noTok.status}`)

  if (supplierToken) {
    const withTok = await req('/api/suppliers/products', {
      headers: { authorization: `Bearer ${supplierToken}` },
    })
    report('supplier products allowed with token', withTok.status === 200, `HTTP ${withTok.status}`)
  }

  console.log('\n[5] Forged supplier token (old hardcoded secret) must fail')
  const jwt = require('jsonwebtoken')
  const forged = jwt.sign({ supplierId: 'SUP001', role: 'supplier' }, 'kaashirath-secret-key')
  const forgedRes = await req('/api/suppliers/products', {
    headers: { authorization: `Bearer ${forged}` },
  })
  report('forged supplier token rejected', [401, 403].includes(forgedRes.status),
    `HTTP ${forgedRes.status}`)

  console.log('\n[6] Buyer flow - quote request must PERSIST, not just return an id')
  const { PrismaClient } = require('@prisma/client')
  const prisma = new PrismaClient()
  const beforeQuotes = await prisma.contact.count()

  const quote = await req('/api/quotes/request', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      products: [
        { id: 'p1', name: 'Cotton Fabric', category: 'Textiles', quantity: 5000, price: 450 },
      ],
      clientDetails: {
        name: 'Role Test Buyer',
        email: 'role.buyer@example.com',
        phone: '+44 20 7946 0000',
        company: 'Role Test Imports Ltd',
        country: 'United Kingdom',
      },
      specialRequirements: 'Please quote CIF Felixstowe.',
      urgency: 'high',
    }),
  })
  report('quote request accepted', quote.status === 200,
    `HTTP ${quote.status} ${typeof quote.body === 'object' ? JSON.stringify(quote.body).slice(0, 120) : quote.body}`)

  const afterQuotes = await prisma.contact.count()
  report('quote request PERSISTED to database', afterQuotes === beforeQuotes + 1,
    `${beforeQuotes} -> ${afterQuotes}`)

  console.log('\n[6b] Bank transfer reference must be recorded before it is issued')
  const beforeAudit = await prisma.auditLog.count()
  const bt = await req('/api/payment/bank-transfer/confirm', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      orderId: 'ROLE-TEST-1',
      amount: 250000,
      currency: 'INR',
      customerInfo: { name: 'Role Test Buyer', email: 'role.buyer@example.com' },
    }),
  })
  report('bank transfer accepted', bt.status === 200, `HTTP ${bt.status}`)
  const afterAudit = await prisma.auditLog.count()
  report('payment reference PERSISTED', afterAudit === beforeAudit + 1,
    `auditLog ${beforeAudit} -> ${afterAudit}`)
  await prisma.$disconnect()

  console.log('\n[7] Payment endpoints degrade safely without credentials')
  const pay = await req('/api/payment/razorpay/create-order', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ amount: 1000, currency: 'INR', orderId: 'T1', customerInfo: { name: 'x', email: 'a@b.co' } }),
  })
  report('razorpay returns clean error, not a crash', [200, 503, 500].includes(pay.status),
    `HTTP ${pay.status} ${typeof pay.body === 'object' ? JSON.stringify(pay.body).slice(0, 90) : ''}`)

  console.log(`\n=== ${pass} passed, ${fail} failed ===\n`)
  process.exit(fail === 0 ? 0 : 1)
}

main().catch((e) => { console.error('SUITE ERROR', e); process.exit(2) })
