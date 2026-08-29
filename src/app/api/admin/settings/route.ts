import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import { requireJwtSecret } from '@/lib/authSecret'
import { isAdminRole } from '@/lib/authEdge'
import { prisma } from '@/lib/prisma'
import {
  SALES_NOTIFICATION_EMAIL,
  getSalesInbox,
  getSetting,
  normaliseEmailList,
  setSetting,
} from '@/lib/settings'

/**
 * Lets an administrator change where new enquiries are emailed, without a
 * redeploy. Previously the recipient was hardcoded across several routes, so
 * changing it meant editing source code.
 */

type AdminCheck =
  | { ok: true; email: string; userId?: string }
  | { ok: false; response: NextResponse }

function requireAdmin(request: NextRequest): AdminCheck {
  const token =
    request.cookies.get('auth-token')?.value ?? request.cookies.get('auth_token')?.value

  if (!token) {
    return { ok: false, response: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) }
  }

  try {
    const decoded = jwt.verify(token, requireJwtSecret()) as {
      role?: string
      email?: string
      userId?: string
    }
    if (!isAdminRole(decoded.role)) {
      return {
        ok: false,
        response: NextResponse.json({ error: 'Admin access required' }, { status: 403 }),
      }
    }
    return { ok: true, email: decoded.email || 'unknown', userId: decoded.userId }
  } catch {
    return { ok: false, response: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) }
  }
}

export async function GET(request: NextRequest) {
  const auth = requireAdmin(request)
  if (!auth.ok) return auth.response

  try {
    const configured = await getSetting(SALES_NOTIFICATION_EMAIL)
    const effective = await getSalesInbox()

    return NextResponse.json({
      salesNotificationEmail: configured,
      // What the app would actually use right now, including fallbacks. Shown
      // so an admin can tell "set here" apart from "inherited from elsewhere".
      effectiveRecipient: effective,
      usingFallback: !configured && !!effective,
    })
  } catch (error) {
    console.error('[admin/settings] read failed:', error)
    return NextResponse.json({ error: 'Could not read settings.' }, { status: 500 })
  }
}

export async function PUT(request: NextRequest) {
  const auth = requireAdmin(request)
  if (!auth.ok) return auth.response

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request body.' }, { status: 400 })
  }

  const raw = (body as { salesNotificationEmail?: unknown })?.salesNotificationEmail
  if (typeof raw !== 'string') {
    return NextResponse.json({ error: 'salesNotificationEmail is required.' }, { status: 400 })
  }

  const cleaned = normaliseEmailList(raw)
  if (!cleaned) {
    return NextResponse.json(
      { error: 'Enter one valid email address, or several separated by commas.' },
      { status: 400 }
    )
  }

  try {
    const previous = await getSetting(SALES_NOTIFICATION_EMAIL)
    await setSetting(
      SALES_NOTIFICATION_EMAIL,
      cleaned,
      'Mailbox that receives new customer enquiries'
    )

    // Redirecting enquiries is a business-critical change, so it is recorded.
    await prisma.auditLog
      .create({
        data: {
          action: 'UPDATE_SALES_NOTIFICATION_EMAIL',
          entityType: 'SystemSetting',
          entityId: SALES_NOTIFICATION_EMAIL,
          changes: JSON.stringify({ from: previous, to: cleaned }),
          userId: auth.userId,
          metadata: JSON.stringify({ changedBy: auth.email }),
        },
      })
      .catch((err) => console.error('[admin/settings] audit log failed:', err.message))

    return NextResponse.json({ success: true, salesNotificationEmail: cleaned })
  } catch (error) {
    console.error('[admin/settings] write failed:', error)
    return NextResponse.json({ error: 'Could not save settings.' }, { status: 500 })
  }
}
