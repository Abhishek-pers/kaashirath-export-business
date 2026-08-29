import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { requireJwtSecret } from '@/lib/authSecret'

export const SESSION_COOKIE = 'auth-token'
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24

const BCRYPT_ROUNDS = 12

/**
 * Passwords are compared against this when no user exists, so that a missing
 * account and a wrong password take the same amount of time. Without it the
 * response time alone reveals which emails are registered.
 */
const DUMMY_HASH = '$2b$12$C6UzMDM.H6dfI/f/IKcEeO1Q9ZbYQ0BOxJ0nMHqFA8g1KLU2vBqPu'

export type SessionUser = {
  userId: string
  email: string
  role: string
  name: string
}

export const signupSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(120),
  email: z.string().trim().toLowerCase().email('Please enter a valid email address').max(200),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(200, 'Password is too long'),
  company: z.string().trim().max(200).optional().or(z.literal('')),
  phone: z.string().trim().max(40).optional().or(z.literal('')),
  marketingConsent: z.boolean().optional(),
})

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
})

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, BCRYPT_ROUNDS)
}

export async function verifyPassword(plain: string, hash: string | null): Promise<boolean> {
  // Always run a comparison so the timing does not leak whether the account
  // exists or was created through an OAuth provider (which has no password).
  return bcrypt.compare(plain, hash ?? DUMMY_HASH)
}

/**
 * Rejects the handful of passwords that dominate credential-stuffing lists,
 * plus anything containing the user's own email local-part.
 */
export function assessPasswordStrength(password: string, email: string): string | null {
  const lowered = password.toLowerCase()
  const common = [
    'password', '12345678', 'qwerty', 'letmein', 'welcome',
    'admin123', 'client123', 'supplier123', 'iloveyou', 'changeme',
  ]
  if (common.some((c) => lowered === c || lowered.includes(c))) {
    return 'That password is too common. Please choose something harder to guess.'
  }
  const localPart = email.split('@')[0]?.toLowerCase()
  if (localPart && localPart.length >= 3 && lowered.includes(localPart)) {
    return 'Your password must not contain your email address.'
  }
  return null
}

export function createSessionToken(user: SessionUser): string {
  return jwt.sign(user, requireJwtSecret(), { expiresIn: '24h' })
}

export function attachSession(response: NextResponse, user: SessionUser): NextResponse {
  response.cookies.set(SESSION_COOKIE, createSessionToken(user), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  })
  return response
}

export function clearSession(response: NextResponse): NextResponse {
  response.cookies.set(SESSION_COOKIE, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  })
  return response
}

/**
 * Shapes a database user for the client session. The role is lower-cased
 * because the Prisma enum is uppercase (ADMIN) while every UI comparison and
 * the supplier portal use lowercase; normalising once here keeps a single
 * casing on the wire instead of scattering toLowerCase() through components.
 */
export function toSessionUser(user: {
  id: string
  email: string
  role: string
  name: string
}): SessionUser {
  return { userId: user.id, email: user.email, role: user.role.toLowerCase(), name: user.name }
}

/**
 * Looks up an active user by email. Returns null for disabled accounts so a
 * deactivated user cannot sign in even with the correct password.
 */
export async function findActiveUserByEmail(email: string) {
  const user = await prisma.user.findUnique({
    where: { email: email.trim().toLowerCase() },
  })
  if (!user || !user.isActive) return null
  return user
}

export async function recordSuccessfulLogin(userId: string): Promise<void> {
  try {
    await prisma.user.update({
      where: { id: userId },
      data: { lastLoginAt: new Date() },
    })
  } catch {
    // Never block a valid sign-in because the audit stamp failed to write.
  }
}
