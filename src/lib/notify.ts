import nodemailer, { type Transporter } from 'nodemailer'
import type { CaptureResult } from './leadCapture'

/**
 * Best-effort notification. Every function here swallows its own errors.
 *
 * Nothing in this file may ever throw into a request handler: the lead is already
 * safely in the database by the time these run, and a misconfigured mailbox must
 * not turn a captured lead into an HTTP 500.
 */

let cachedTransporter: Transporter | null = null
let transporterResolved = false

function getTransporter(): Transporter | null {
  if (transporterResolved) return cachedTransporter
  transporterResolved = true

  const host = process.env.SMTP_HOST
  const user = process.env.SMTP_USER
  const pass = process.env.SMTP_PASS

  // Treat the shipped placeholders as "not configured" rather than trying to use them.
  const isPlaceholder = (v?: string) => !v || v.startsWith('your-') || v.startsWith('your_')

  if (isPlaceholder(host) || isPlaceholder(user) || isPlaceholder(pass)) {
    console.warn('[notify] SMTP not configured - skipping email. Leads are still saved to the database.')
    cachedTransporter = null
    return null
  }

  cachedTransporter = nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: Number(process.env.SMTP_PORT ?? 587) === 465,
    auth: { user, pass },
  })
  return cachedTransporter
}

async function send(to: string, subject: string, text: string): Promise<boolean> {
  try {
    const transporter = getTransporter()
    if (!transporter) return false
    await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to,
      subject,
      text,
    })
    return true
  } catch (err) {
    console.error('[notify] email send failed (lead is still saved):', (err as Error).message)
    return false
  }
}

export interface LeadNotification {
  name: string
  email: string
  phone?: string
  company?: string
  country?: string
  productInterest?: string
  productCategory?: string
  message: string
  expectedQuantity?: number
}

export async function notifyNewLead(lead: LeadNotification, result: CaptureResult): Promise<void> {
  const salesInbox =
    process.env.SALES_MANAGER_EMAIL || process.env.ADMIN_EMAIL || process.env.BUSINESS_EMAIL

  const internal = [
    `New enquiry ${result.inquiryId}`,
    `Priority: ${result.priority}`,
    `Follow up by: ${result.nextFollowUpDate.toISOString()}`,
    '',
    `Name:     ${lead.name}`,
    `Email:    ${lead.email}`,
    `Phone:    ${lead.phone || 'Not provided'}`,
    `Company:  ${lead.company || 'Not provided'}`,
    `Country:  ${lead.country || 'Not provided'}`,
    `Interest: ${lead.productInterest || lead.productCategory || 'General'}`,
    `Quantity: ${lead.expectedQuantity ?? 'Not specified'}`,
    '',
    'Message:',
    lead.message,
  ].join('\n')

  const customer = [
    `Dear ${lead.name},`,
    '',
    'Thank you for your enquiry with Kaashirath Enterprises.',
    '',
    `Your reference ID is: ${result.inquiryId}`,
    '',
    'Our sales team will get back to you shortly. Please quote this reference',
    'ID in any follow-up correspondence.',
    '',
    'Best regards,',
    'Kaashirath Enterprises',
  ].join('\n')

  // Run both concurrently; neither can reject because send() already catches.
  await Promise.all([
    salesInbox ? send(salesInbox, `[${result.priority}] New enquiry ${result.inquiryId}`, internal) : Promise.resolve(false),
    send(lead.email, `We received your enquiry (${result.inquiryId})`, customer),
  ])
}
