import { NextRequest, NextResponse } from 'next/server'
import { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import {
  assessPasswordStrength,
  attachSession,
  hashPassword,
  signupSchema,
  toSessionUser,
} from '@/lib/auth'
import { getClientIp } from '@/lib/requestContext'

export async function POST(request: NextRequest) {
  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 })
  }

  const parsed = signupSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? 'Please check the details you entered.' },
      { status: 400 }
    )
  }

  const { name, email, password, company, phone, marketingConsent } = parsed.data

  const weakPassword = assessPasswordStrength(password, email)
  if (weakPassword) {
    return NextResponse.json({ error: weakPassword }, { status: 400 })
  }

  try {
    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: await hashPassword(password),
        role: 'USER',
        authProvider: 'credentials',
        marketingConsent: marketingConsent ?? false,
        signupSource: 'website-signup',
        metadata: JSON.stringify({
          company: company || null,
          phone: phone || null,
          signupIp: getClientIp(request),
          signedUpAt: new Date().toISOString(),
        }),
      },
    })

    return attachSession(
      NextResponse.json(
        {
          success: true,
          user: { id: user.id, email: user.email, name: user.name, role: toSessionUser(user).role },
        },
        { status: 201 }
      ),
      toSessionUser(user)
    )
  } catch (error) {
    // P2002 is the unique-constraint violation on email.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return NextResponse.json(
        { error: 'An account with this email already exists. Please sign in instead.' },
        { status: 409 }
      )
    }
    console.error('[auth/signup] failed:', error)
    return NextResponse.json(
      { error: 'We could not create your account right now. Please try again shortly.' },
      { status: 500 }
    )
  }
}
