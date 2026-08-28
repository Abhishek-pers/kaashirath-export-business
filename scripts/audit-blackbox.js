/* Black-box probe against the running dev server. Read/write to local sqlite only. */
const BASE = 'http://localhost:3000'
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/125 Safari/537.36'

const results = []
function log(name, detail) { results.push({ name, ...detail }) }

async function req(path, opts = {}) {
  const headers = { 'User-Agent': UA, ...(opts.headers || {}) }
  try {
    const r = await fetch(BASE + path, { ...opts, headers, redirect: 'manual' })
    const text = await r.text()
    return { status: r.status, body: text.slice(0, 300), loc: r.headers.get('location') }
  } catch (e) { return { status: 'FETCH_ERR', body: e.message } }
}

async function main() {
  const stamp = Date.now()

  // 1. Contact form - the primary lead capture
  const contact = await req('/api/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Probe Buyer', email: `probe${stamp}@example.com`, phone: '+1-555-0100',
      company: 'Probe Imports LLC', subject: 'Bulk turmeric enquiry',
      message: 'We want to import 5 tonnes of organic turmeric. Please send a quotation.',
      country: 'United States', productInterest: 'Spices',
    }),
  })
  log('POST /api/contact', contact)

  // 2. Inquiry endpoint - suspected email-only, no persistence
  const inquiry = await req('/api/inquiry', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Probe Buyer2', email: `probe2${stamp}@example.com`, phone: '+1-555-0101',
      company: 'Probe Foods', message: 'Need quotation for basmati rice, 20 containers.',
      productCategory: 'Grains', urgency: 'High',
    }),
  })
  log('POST /api/inquiry', inquiry)

  // 3. Unauthenticated Excel upload
  const XLSX = require('xlsx')
  const ws = XLSX.utils.aoa_to_sheet([
    ['Product Name', 'Category', 'Base Price (INR)', 'MOQ', 'Unit'],
    ['ANON UPLOAD PROOF', 'Textiles', 999, 10, 'kg'],
  ])
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1')
  const buf = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })
  const anonUpload = await req('/api/products/upload', {
    method: 'POST',
    headers: { 'Content-Type': 'application/octet-stream', 'x-filename': 'anon.xlsx' },
    body: buf,
  })
  log('POST /api/products/upload (NO AUTH)', anonUpload)

  // 4. Admin page with a forged cookie
  const forged = await req('/admin', { headers: { Cookie: 'auth-token=totally-fake-not-a-jwt' } })
  log('GET /admin (forged cookie)', forged)
  const noCookie = await req('/admin')
  log('GET /admin (no cookie)', noCookie)

  // 5. Public credentials page
  const creds = await req('/test-credentials')
  log('GET /test-credentials (public)', {
    status: creds.status,
    body: creds.body.includes('supplier123') ? 'CONTAINS PLAINTEXT PASSWORD supplier123' : 'no password in first chunk',
  })

  // 6. Googlebot blocked? (SEO impact for a business site)
  const bot = await req('/api/products', { headers: { 'User-Agent': 'Googlebot/2.1 (+http://www.google.com/bot.html)' } })
  log('GET /api/products as Googlebot', bot)

  // 7. Rate-limit bypass via spoofed X-Forwarded-For
  let limited = 0, ok = 0
  for (let i = 0; i < 14; i++) {
    const r = await req('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Forwarded-For': `10.0.0.${i}` },
      body: JSON.stringify({ name: 'RL', email: `rl${i}${stamp}@example.com`, subject: 'x', message: 'ratelimit probe message body' }),
    })
    if (r.status === 429) limited++; else ok++
  }
  log('Rate limit w/ rotating X-Forwarded-For (14 posts, limit is 10/hr)', { status: `${ok} accepted, ${limited} blocked` })

  console.log(JSON.stringify(results, null, 2))
}
main()
