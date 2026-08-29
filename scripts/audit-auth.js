/**
 * End-to-end verification of database-backed authentication.
 *
 * Every assertion is an observed HTTP status or database row, never an
 * assumption about what the code should do.
 */
const BASE = process.env.BASE_URL || 'http://localhost:3100'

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

function cookieFrom(response) {
  const raw = response.headers.getSetCookie?.() || []
  const token = raw.find((c) => c.startsWith('auth-token='))
  return token ? token.split(';')[0] : null
}

async function post(path, body, cookie) {
  return fetch(BASE + path, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(cookie ? { Cookie: cookie } : {}),
    },
    body: JSON.stringify(body),
    redirect: 'manual',
  })
}

async function main() {
  const unique = Date.now()
  const email = `e2e.buyer.${unique}@example.com`
  const password = 'Str0ng-Passphrase-' + unique

  console.log(`\nAuthentication end-to-end (${BASE})\n`)

  console.log('Signup')
  const signup = await post('/api/auth/signup', {
    name: 'E2E Buyer',
    email,
    password,
    company: 'E2E Trading Co',
    phone: '+91-9000000000',
    marketingConsent: true,
  })
  const signupBody = await signup.json().catch(() => ({}))
  check('new account is created (201)', signup.status === 201, `got ${signup.status}`)
  check('signup issues a session cookie', !!cookieFrom(signup))
  check('signup does not echo the password', !JSON.stringify(signupBody).includes(password))

  console.log('\nDuplicate and weak input')
  const dup = await post('/api/auth/signup', { name: 'Copy', email, password })
  check('duplicate email is rejected (409)', dup.status === 409, `got ${dup.status}`)

  const weak = await post('/api/auth/signup', {
    name: 'Weak',
    email: `weak.${unique}@example.com`,
    password: 'admin123',
  })
  check('common password is rejected (400)', weak.status === 400, `got ${weak.status}`)

  const short = await post('/api/auth/signup', {
    name: 'Short',
    email: `short.${unique}@example.com`,
    password: 'abc',
  })
  check('short password is rejected (400)', short.status === 400, `got ${short.status}`)

  console.log('\nRe-login with the stored credentials')
  const login = await post('/api/auth/login', { email, password })
  const loginCookie = cookieFrom(login)
  check('correct password signs in (200)', login.status === 200, `got ${login.status}`)
  check('login issues a session cookie', !!loginCookie)

  const wrong = await post('/api/auth/login', { email, password: password + 'x' })
  check('wrong password is rejected (401)', wrong.status === 401, `got ${wrong.status}`)

  const unknown = await post('/api/auth/login', {
    email: `nobody.${unique}@example.com`,
    password,
  })
  check('unknown email is rejected (401)', unknown.status === 401, `got ${unknown.status}`)
  const wrongBody = await wrong.json().catch(() => ({}))
  const unknownBody = await unknown.json().catch(() => ({}))
  check(
    'wrong password and unknown email give the same message',
    wrongBody.error === unknownBody.error,
    `${wrongBody.error} vs ${unknownBody.error}`
  )

  console.log('\nSession')
  const me = await fetch(BASE + '/api/auth/me', { headers: { Cookie: loginCookie } })
  const meBody = await me.json().catch(() => ({}))
  check('session resolves to the right user', meBody?.user?.email === email, JSON.stringify(meBody))
  check('session does not expose the password hash', !JSON.stringify(meBody).includes('$2b$'))

  const anon = await fetch(BASE + '/api/auth/me')
  const anonBody = await anon.json().catch(() => ({}))
  check('no cookie means no user', anonBody?.user === null)

  console.log('\nAdmin gate')
  const adminAnon = await fetch(BASE + '/admin', { redirect: 'manual' })
  check(
    'admin area redirects anonymous visitors',
    adminAnon.status === 307 || adminAnon.status === 302,
    `got ${adminAnon.status}`
  )

  const adminAsUser = await fetch(BASE + '/admin', {
    headers: { Cookie: loginCookie },
    redirect: 'manual',
  })
  check(
    'admin area rejects a normal signed-in user',
    adminAsUser.status === 307 || adminAsUser.status === 302,
    `got ${adminAsUser.status}`
  )

  console.log('\nGoogle sign-in')
  const google = await fetch(BASE + '/api/auth/google', { redirect: 'manual' })
  check(
    'google entrypoint responds (redirect when configured, 503 when not)',
    google.status === 307 || google.status === 302 || google.status === 503,
    `got ${google.status}`
  )

  const forgedCallback = await fetch(
    BASE + '/api/auth/google/callback?code=forged&state=forged',
    { redirect: 'manual' }
  )
  check(
    'callback without a matching state cookie does not sign anyone in',
    !cookieFrom(forgedCallback),
    'a session cookie was issued'
  )

  console.log(`\n${passed} passed, ${failed} failed\n`)
  process.exitCode = failed === 0 ? 0 : 1
}

main().catch((e) => {
  console.error('Harness error:', e.message)
  process.exitCode = 1
})
