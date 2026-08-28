/*
 * Excel upload guard tests.
 *
 * These exercise src/lib/uploadGuard.ts directly rather than over HTTP, because the
 * HTTP route sits behind admin auth and a rate limiter - testing the guard in
 * isolation proves the control itself works regardless of who reaches it.
 */
const XLSX = require('xlsx')
const path = require('path')

let pass = 0, fail = 0
function report(name, ok, detail) {
  if (ok) { pass++; console.log(`  PASS  ${name}${detail ? '  (' + detail + ')' : ''}`) }
  else { fail++; console.log(`  FAIL  ${name}${detail ? '  (' + detail + ')' : ''}`) }
}

// The guard is TypeScript; require the compiled behaviour by re-implementing the
// call through ts via the Next build is impractical, so we test the pure helpers by
// importing the source through a tiny ts transpile step.
const fs = require('fs')
const ts = require('typescript')

const guardSrc = fs.readFileSync(
  path.join(__dirname, '..', 'src', 'lib', 'uploadGuard.ts'),
  'utf8'
)
const js = ts.transpileModule(guardSrc, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText

const Module = require('module')
const m = new Module('uploadGuard')
m.paths = Module._nodeModulePaths(path.join(__dirname, '..', 'src', 'lib'))
m._compile(js, path.join(__dirname, '..', 'src', 'lib', 'uploadGuard.js'))
const guard = m.exports

/** Builds a real multipart Request so the guard is exercised exactly as in production. */
function makeRequest(buf, name, type) {
  const fd = new FormData()
  fd.append('file', new File([buf], name, { type }), name)
  return new Request('http://localhost/upload', { method: 'POST', body: fd })
}

async function main() {
  console.log('\n=== EXCEL UPLOAD GUARD ===\n')

  console.log('[A] CSV formula injection neutralisation')
  const payloads = [
    '=cmd|\' /C calc\'!A0',
    '+1+1',
    '-1+1',
    '@SUM(1+1)',
    '\t=1+1',
    'Normal Product Name',
  ]
  for (const p of payloads) {
    const out = guard.neutralizeFormula(p)
    const dangerous = /^[=+\-@\t\r]/.test(String(out))
    const expectSafe = p === 'Normal Product Name'
    if (expectSafe) {
      report(`plain text preserved: "${p}"`, out === p, `-> "${out}"`)
    } else {
      report(`neutralised: ${JSON.stringify(p)}`, !dangerous, `-> ${JSON.stringify(out)}`)
    }
  }

  console.log('\n[B] Oversized file rejected')
  const big = Buffer.alloc(6 * 1024 * 1024, 0x41)
  try {
    await guard.extractUpload(makeRequest(big, 'big.xlsx',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'))
    report('6MB file rejected', false, 'guard accepted it')
  } catch (e) {
    report('6MB file rejected', e.name === 'UploadRejected' || /size|large/i.test(e.message),
      e.message)
  }

  console.log('\n[C] Disguised executable rejected (magic-byte sniffing)')
  // MZ header = Windows PE executable, renamed to .xlsx
  const exe = Buffer.concat([Buffer.from([0x4d, 0x5a, 0x90, 0x00]), Buffer.alloc(2048)])
  try {
    await guard.extractUpload(makeRequest(exe, 'payload.xlsx',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'))
    report('renamed .exe rejected', false, 'guard accepted it')
  } catch (e) {
    report('renamed .exe rejected', true, e.message)
  }

  console.log('\n[D] Legitimate spreadsheet accepted')
  const ws = XLSX.utils.json_to_sheet([
    { name: 'Basmati Rice', category: 'Grains', price: 1200 },
    { name: 'Turmeric', category: 'Spices', price: 280 },
  ])
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Products')
  const good = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })
  try {
    const { buffer: buf } = await guard.extractUpload(makeRequest(good, 'products.xlsx',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'))
    const rows = guard.parseWorkbookRows(buf)
    report('valid xlsx accepted and parsed', rows.length === 2, `${rows.length} rows`)
  } catch (e) {
    report('valid xlsx accepted and parsed', false, e.message)
  }

  console.log('\n[E] Formula-bearing spreadsheet is defanged')
  const ws2 = XLSX.utils.aoa_to_sheet([
    ['name', 'category', 'price'],
    ['=HYPERLINK("http://evil.test","click")', 'Grains', 100],
  ])
  const wb2 = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb2, ws2, 'Products')
  const evil = XLSX.write(wb2, { type: 'buffer', bookType: 'xlsx' })
  try {
    const { buffer: buf } = await guard.extractUpload(makeRequest(evil, 'evil.xlsx',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'))
    const rows = guard.parseWorkbookRows(buf)
    const nameVal = String(rows[0] && (rows[0].name ?? Object.values(rows[0])[0]))
    report('formula cell does not start with =', !nameVal.startsWith('='),
      JSON.stringify(nameVal))
  } catch (e) {
    report('formula cell does not start with =', false, e.message)
  }

  console.log(`\n=== ${pass} passed, ${fail} failed ===\n`)
  process.exit(fail === 0 ? 0 : 1)
}

main().catch((e) => { console.error('SUITE ERROR', e); process.exit(2) })
