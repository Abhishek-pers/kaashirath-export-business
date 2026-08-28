import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { requireJwtSecret } from '@/lib/authSecret'

// In a real application, this would be stored in a database
const users = [
  {
    id: 1,
    email: 'admin@kaashirath.com',
    password: '$2b$10$PRMoTF8a5wNf.lPz49axVednm1LQlJRPi7wy6eqeGeNZ9M1t0bD2y', // admin123
    role: 'admin',
    name: 'Admin User'
  },
  {
    id: 2,
    email: 'client@example.com',
    password: '$2b$10$MgPJ0jo3A390WqiB0ZaiXePHauLQgGdnR1kOXskSYsdiS8RUHJgpm', // client123
    role: 'client',
    name: 'Client User'
  }
]

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    console.log('Login attempt:', { email, passwordLength: password?.length })

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      )
    }

    // Find user
    const user = users.find(u => u.email === email)
    if (!user) {
      console.log('User not found:', email)
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      )
    }

    // Verify password
    const isValid = await bcrypt.compare(password, user.password)
    console.log('Password validation:', { email, isValid })
    
    if (!isValid) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      )
    }

    // Create JWT token
    const token = jwt.sign(
      { 
        userId: user.id, 
        email: user.email, 
        role: user.role,
        name: user.name 
      },
      requireJwtSecret(),
      { expiresIn: '24h' }
    )

    // Set cookie
    const response = NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        role: user.role,
        name: user.name
      }
    })

    response.cookies.set('auth-token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 86400 // 24 hours
    })

    return response

  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
