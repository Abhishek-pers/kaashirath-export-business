import { z } from 'zod'
import { prisma } from './prisma'

/**
 * Durable lead capture.
 *
 * Rule: an enquiry is only ever reported as successful to the customer if it has
 * been committed to the database. Notification email is strictly best-effort and
 * runs *after* the write, so a broken SMTP config can never destroy a lead.
 *
 * The previous /api/inquiry implementation did the opposite: it emailed first and
 * never wrote to the database, so a bad SMTP password turned every enquiry into a
 * 500 and the lead was gone for good.
 */

export const leadSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(120),
  email: z.string().trim().toLowerCase().email('A valid email address is required').max(200),
  phone: z.string().trim().max(40).optional().or(z.literal('')),
  company: z.string().trim().max(200).optional().or(z.literal('')),
  country: z.string().trim().max(100).optional().or(z.literal('')),
  productInterest: z.string().trim().max(200).optional().or(z.literal('')),
  productCategory: z.string().trim().max(120).optional().or(z.literal('')),
  message: z.string().trim().min(5, 'Message must be at least 5 characters').max(5000),
  expectedQuantity: z.coerce.number().int().positive().max(100_000_000).optional(),
  expectedBudget: z.coerce.number().positive().max(1_000_000_000).optional(),
  urgency: z.enum(['low', 'standard', 'high', 'urgent']).default('standard'),
  source: z.enum(['WEBSITE', 'EMAIL', 'PHONE', 'REFERRAL', 'TRADE_SHOW', 'SOCIAL_MEDIA']).default('WEBSITE'),
})

export type LeadInput = z.infer<typeof leadSchema>

/** Urgent/high-value enquiries surface at the top of the admin queue. */
function derivePriority(lead: LeadInput): 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT' {
  if (lead.urgency === 'urgent') return 'URGENT'
  if (lead.urgency === 'high') return 'HIGH'
  if ((lead.expectedQuantity ?? 0) > 1000 || (lead.expectedBudget ?? 0) > 10000) return 'HIGH'
  if (lead.productInterest || lead.productCategory) return 'HIGH'
  return 'MEDIUM'
}

/** Follow-up SLA: the whole point of the funnel is that nothing sits untouched. */
function deriveFollowUpDate(priority: string): Date {
  const hours = priority === 'URGENT' ? 4 : priority === 'HIGH' ? 24 : 48
  return new Date(Date.now() + hours * 60 * 60 * 1000)
}

function generateInquiryId(): string {
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase()
  return `INQ-${Date.now()}-${rand}`
}

export interface CaptureContext {
  clientIp?: string
  userAgent?: string
}

export interface CaptureResult {
  inquiryId: string
  priority: string
  nextFollowUpDate: Date
  createdAt: Date
}

export async function captureLead(input: LeadInput, ctx: CaptureContext = {}): Promise<CaptureResult> {
  const priority = derivePriority(input)
  const nextFollowUpDate = deriveFollowUpDate(priority)
  const inquiryId = generateInquiryId()

  const contact = await prisma.contact.create({
    data: {
      inquiryId,
      name: input.name,
      email: input.email,
      phone: input.phone || null,
      company: input.company || null,
      country: input.country || null,
      productInterest: input.productInterest || null,
      productCategory: input.productCategory || null,
      message: input.message,
      expectedQuantity: input.expectedQuantity ?? null,
      expectedBudget: input.expectedBudget ?? null,
      urgency: input.urgency,
      source: input.source as never,
      status: 'NEW',
      priority: priority as never,
      nextFollowUpDate,
      metadata: JSON.stringify({
        clientIp: ctx.clientIp ?? null,
        userAgent: ctx.userAgent ?? null,
        capturedAt: new Date().toISOString(),
      }),
    },
  })

  return {
    inquiryId,
    priority,
    nextFollowUpDate,
    createdAt: contact.createdAt,
  }
}
