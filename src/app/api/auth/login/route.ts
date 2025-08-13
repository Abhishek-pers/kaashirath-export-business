import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

// In a real application, this would be stored in a database
const users = [
  {
    id: 1,
    email: 'admin@kaashirath.com',
    password: '$2a$12$LQv3c1yqBwEHxv03/tH5KOXqDpvV6UKgkJeOJcGcUNwjJQqQ4s.', // admin123
    role: 'admin',
    name: 'Admin User'
  },
  {
    id: 2,
    email: 'client@example.com',
    password: '$2a$12$LQv3c1yqBwEHxv03/tH5KOXqDpvV6UKgkJeOJcGcUNwjJQqQ4s.', // client123
    role: 'client',
    name: 'Client User'
  }
]

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json()

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      )
    }

    // Find user
    const user = users.find(u => u.email === email)
    if (!user) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      )
    }

    // Verify password
    const isValid = await bcrypt.compare(password, user.password)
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
      process.env.JWT_SECRET || 'kaashirath-secret-key',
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
