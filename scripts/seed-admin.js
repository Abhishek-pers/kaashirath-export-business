#!/usr/bin/env node
/**
 * Creates or updates the administrator account.
 *
 * Credentials come from the environment, never from source, so that nothing
 * usable against a live deployment is ever committed:
 *
 *   ADMIN_EMAIL     defaults to admin@kaashirath.com
 *   ADMIN_PASSWORD  if unset, a strong random password is generated and printed
 *                   once - it cannot be recovered afterwards, only reset.
 *
 * Usage:
 *   node scripts/seed-admin.js
 *   $env:ADMIN_PASSWORD="..."; node scripts/seed-admin.js
 */
const crypto = require('crypto')
const bcrypt = require('bcryptjs')
const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

function generatePassword() {
  // Avoids look-alike characters so the printed password can be typed reliably.
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*'
  const bytes = crypto.randomBytes(24)
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('')
}

async function main() {
  const email = (process.env.ADMIN_EMAIL || 'admin@kaashirath.com').trim().toLowerCase()
  const name = process.env.ADMIN_NAME || 'Administrator'

  const provided = process.env.ADMIN_PASSWORD
  const password = provided || generatePassword()

  if (provided) {
    // Mirrors the rules the signup route applies, so the seeded administrator
    // cannot be weaker than an ordinary self-registered account.
    if (provided.length < 12) {
      console.error('ADMIN_PASSWORD must be at least 12 characters. Aborting.')
      process.exitCode = 1
      return
    }
    const lowered = provided.toLowerCase()
    const common = [
      'password', '12345678', 'qwerty', 'letmein', 'welcome',
      'admin123', 'client123', 'supplier123', 'iloveyou', 'changeme',
    ]
    if (common.some((c) => lowered.includes(c))) {
      console.error('ADMIN_PASSWORD is too common. Choose something harder to guess. Aborting.')
      process.exitCode = 1
      return
    }
    const localPart = email.split('@')[0]
    if (localPart && localPart.length >= 3 && lowered.includes(localPart.toLowerCase())) {
      console.error('ADMIN_PASSWORD must not contain the email address. Aborting.')
      process.exitCode = 1
      return
    }
  }

  const passwordHash = await bcrypt.hash(password, 12)

  const user = await prisma.user.upsert({
    where: { email },
    update: {
      password: passwordHash,
      role: 'ADMIN',
      isActive: true,
      authProvider: 'credentials',
    },
    create: {
      email,
      name,
      password: passwordHash,
      role: 'ADMIN',
      isActive: true,
      emailVerified: true,
      authProvider: 'credentials',
      signupSource: 'seed-script',
    },
  })

  console.log('\nAdministrator account ready')
  console.log('  email : ' + user.email)
  if (provided) {
    console.log('  password : (taken from ADMIN_PASSWORD)')
  } else {
    console.log('  password : ' + password)
    console.log('\n  Store this now - it is hashed in the database and cannot be read back.')
  }
  console.log('')
}

main()
  .catch((e) => {
    console.error('Seeding the administrator failed:', e.message)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
