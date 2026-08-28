import { prisma } from './prisma'

/**
 * Durable business-event sink.
 *
 * Several routes in this codebase generated a customer-facing reference number
 * (bank transfer references, order numbers, quote IDs), returned it as success, and
 * then only `console.log`'d the payload with a comment such as "In a real
 * implementation, save to database". The customer was left holding a reference the
 * business had no record of - the worst kind of data loss, because both sides
 * believe the transaction exists.
 *
 * This writes those events to the AuditLog table, which is the only existing model
 * with no mandatory relations. It is deliberately a durable record of *intent*, not
 * a replacement for a real Order/Payment implementation - see the audit report.
 *
 * Failures are surfaced to the caller so a route can decide whether to report
 * success. Nothing here is silently swallowed.
 */
export async function recordBusinessEvent(params: {
  action: string
  entityType: string
  entityId: string
  payload: unknown
  metadata?: Record<string, unknown>
}): Promise<void> {
  await prisma.auditLog.create({
    data: {
      action: params.action,
      entityType: params.entityType,
      entityId: params.entityId,
      changes: JSON.stringify(params.payload ?? {}),
      metadata: JSON.stringify({
        recordedAt: new Date().toISOString(),
        ...(params.metadata ?? {}),
      }),
    },
  })
}
