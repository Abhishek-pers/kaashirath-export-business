import { NextRequest, NextResponse } from 'next/server'
import {
  attachSession,
  findActiveUserByEmail,
  loginSchema,
  recordSuccessfulLogin,
  toSessionUser,
  verifyPassword,
} from '@/lib/auth'

const INVALID_CREDENTIALS = 'Invalid email or password.'

export async function POST(request: NextRequest) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 })
  }

  const parsed = loginSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: INVALID_CREDENTIALS }, { status: 400 })
  }

  const { email, password } = parsed.data

  try {
    const user = await findActiveUserByEmail(email)

    // Runs even when the user is missing so that an unknown email and a wrong
    // password cannot be told apart by response timing.
    const passwordMatches = await verifyPassword(password, user?.password ?? null)

    if (!user || !passwordMatches) {
      return NextResponse.json({ error: INVALID_CREDENTIALS }, { status: 401 })
    }

    if (!user.password) {
      // Registered through Google, so there is no password to check against.
      return NextResponse.json(
        { error: 'This account uses Google sign-in. Please continue with Google.' },
        { status: 401 }
      )
    }

    await recordSuccessfulLogin(user.id)

    return attachSession(
      NextResponse.json({
        success: true,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: toSessionUser(user).role,
        },
      }),
      toSessionUser(user)
    )
  } catch (error) {
    console.error('[auth/login] failed:', error)
    return NextResponse.json(
      { error: 'We could not sign you in right now. Please try again shortly.' },
      { status: 500 }
    )
  }
}
