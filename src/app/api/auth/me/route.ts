import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyAuthToken } from '@/lib/authEdge'
import { SESSION_COOKIE } from '@/lib/auth'

export async function GET(request: NextRequest) {
  const claims = await verifyAuthToken(request.cookies.get(SESSION_COOKIE)?.value)
  if (!claims?.userId) {
    return NextResponse.json({ user: null })
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: String(claims.userId) },
      select: { id: true, email: true, name: true, role: true, isActive: true, image: true },
    })

    // A signed token outlives changes to the account it names, so the account is
    // re-checked on every call: a deleted or deactivated user is signed out
    // immediately instead of at token expiry.
    if (!user || !user.isActive) {
      return NextResponse.json({ user: null })
    }

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        role: user.role.toLowerCase(),
        name: user.name,
        image: user.image,
      },
    })
  } catch (error) {
    console.error('[auth/me] failed:', error)
    return NextResponse.json({ user: null })
  }
}
