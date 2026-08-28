import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import { requireJwtSecret } from '@/lib/authSecret'

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value

    if (!token) {
      return NextResponse.json({ user: null })
    }

    const decoded = jwt.verify(token, requireJwtSecret()) as any

    return NextResponse.json({
      user: {
        id: decoded.userId,
        email: decoded.email,
        role: decoded.role,
        name: decoded.name
      }
    })

  } catch (error) {
    return NextResponse.json({ user: null })
  }
}
