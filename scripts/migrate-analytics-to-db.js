#!/usr/bin/env node
/**
 * One-time import of the legacy file-based analytics into the database.
 *
 * Reads data/{events,sessions,clients,cart_analytics,geolocation}.json and
 * writes them into the analytics tables. Safe to re-run: rows are keyed so an
 * import that is interrupted can simply be started again.
 */
const fs = require('fs')
const path = require('path')
const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()
const DATA_DIR = path.join(process.cwd(), 'data')

function readJson(file, fallback) {
  const full = path.join(DATA_DIR, file)
  if (!fs.existsSync(full)) return fallback
  try {
    return JSON.parse(fs.readFileSync(full, 'utf8'))
  } catch (e) {
    console.warn(`  ! ${file} could not be parsed (${e.message}) - skipping`)
    return fallback
  }
}

const asDate = (v, fallback) => {
  const d = v ? new Date(v) : null
  return d && !isNaN(d.getTime()) ? d : fallback
}
const loc = (o) => o?.location || {}
const str = (v) => (v === undefined || v === null ? null : String(v))

async function importEvents() {
  if ((await prisma.analyticsEvent.count()) > 0) return 'skipped (table not empty)'
  const events = readJson('events.json', [])
  if (!Array.isArray(events) || events.length === 0) return 0

  const rows = events.map((e) => ({
    id: str(e.id) || undefined,
    sessionId: str(e.sessionId) || 'unknown',
    userId: str(e.userId),
    userRole: str(e.userRole),
    event: str(e.event) || 'unknown',
    page: str(e.page) || '/',
    data: JSON.stringify(e.data ?? {}),
    timestamp: asDate(e.timestamp, new Date()),
    userAgent: str(e.userAgent),
    ipAddress: str(e.ipAddress),
    country: str(loc(e).country),
    city: str(loc(e).city),
    lat: loc(e).lat ?? null,
    lng: loc(e).lng ?? null,
    referrer: str(e.referrer),
    deviceType: str(e.device?.type),
    browser: str(e.device?.browser),
    os: str(e.device?.os),
    metadata: JSON.stringify(e.metadata ?? {}),
  }))

  const result = await prisma.analyticsEvent.createMany({ data: rows })
  return result.count
}

async function importSessions() {
  const sessions = readJson('sessions.json', {})
  const list = Object.values(sessions || {})
  let count = 0

  for (const s of list) {
    if (!s?.sessionId) continue
    const start = asDate(s.startTime, new Date())
    const fields = {
      userId: str(s.userId),
      startTime: start,
      lastActivity: asDate(s.lastActivity, start),
      pageViews: Number(s.pageViews) || 0,
      totalTimeOnSite: Number(s.totalTimeOnSite) || 0,
      ipAddress: str(s.ipAddress),
      country: str(loc(s).country),
      city: str(loc(s).city),
      lat: loc(s).lat ?? null,
      lng: loc(s).lng ?? null,
      deviceType: str(s.device?.type),
      browser: str(s.device?.browser),
      os: str(s.device?.os),
      referrer: str(s.referrer),
      cartItems: JSON.stringify(s.cartItems ?? []),
      cartValue: Number(s.cartValue) || 0,
      isConverted: !!s.isConverted,
      conversionValue: Number(s.conversionValue) || 0,
      engagementScore: Number(s.engagementScore) || 0,
      interests: JSON.stringify(s.interests ?? []),
      searchQueries: JSON.stringify(s.searchQueries ?? []),
      actions: JSON.stringify(s.actions ?? []),
    }
    await prisma.visitorSession.upsert({
      where: { sessionId: String(s.sessionId) },
      update: fields,
      create: { sessionId: String(s.sessionId), ...fields },
    })
    count++
  }
  return count
}

async function importClients() {
  const clients = readJson('clients.json', {})
  const list = Object.values(clients || {})
  let count = 0

  for (const c of list) {
    if (c?.id === undefined || c?.id === null) continue
    const fields = {
      email: str(c.email),
      name: str(c.name),
      role: str(c.role),
      registrationDate: asDate(c.registrationDate, null),
      lastLogin: asDate(c.lastLogin, null),
      totalSessions: Number(c.totalSessions) || 0,
      totalPageViews: Number(c.totalPageViews) || 0,
      totalTimeOnSite: Number(c.totalTimeOnSite) || 0,
      averageSessionDuration: Number(c.averageSessionDuration) || 0,
      totalCartValue: Number(c.totalCartValue) || 0,
      totalOrders: Number(c.totalOrders) || 0,
      totalOrderValue: Number(c.totalOrderValue) || 0,
      preferredProducts: JSON.stringify(c.preferredProducts ?? []),
      country: str(loc(c).country),
      city: str(loc(c).city),
      lat: loc(c).lat ?? null,
      lng: loc(c).lng ?? null,
      engagementLevel: str(c.engagementLevel) || 'low',
      isActive: c.isActive !== false,
      tags: JSON.stringify(c.tags ?? []),
      notes: JSON.stringify(c.notes ?? []),
      lastActivity: asDate(c.lastActivity, new Date()),
    }
    await prisma.visitorProfile.upsert({
      where: { id: String(c.id) },
      update: fields,
      create: { id: String(c.id), ...fields },
    })
    count++
  }
  return count
}

async function importCart() {
  if ((await prisma.cartEvent.count()) > 0) return 'skipped (table not empty)'
  const carts = readJson('cart_analytics.json', [])
  if (!Array.isArray(carts) || carts.length === 0) return 0

  const rows = carts.map((c) => ({
    sessionId: str(c.sessionId) || 'unknown',
    userId: str(c.userId),
    timestamp: asDate(c.timestamp, new Date()),
    action: str(c.action) || 'add_to_cart',
    productId: str(c.productId) || 'unknown',
    productName: str(c.productName) || 'Unknown',
    productCategory: str(c.productCategory),
    quantity: Number(c.quantity) || 0,
    unitPrice: Number(c.unitPrice) || 0,
    totalValue: Number(c.totalValue) || 0,
    cartTotalValue: Number(c.cartTotalValue) || 0,
    cartItemCount: Number(c.cartItemCount) || 0,
    country: str(loc(c).country),
    city: str(loc(c).city),
    lat: loc(c).lat ?? null,
    lng: loc(c).lng ?? null,
  }))

  const result = await prisma.cartEvent.createMany({ data: rows })
  return result.count
}

async function importGeo() {
  if ((await prisma.geoVisit.count()) > 0) return 'skipped (table not empty)'
  const geo = readJson('geolocation.json', [])
  if (!Array.isArray(geo) || geo.length === 0) return 0

  const rows = geo.map((g) => ({
    timestamp: asDate(g.timestamp, new Date()),
    ipAddress: str(g.ipAddress),
    country: str(loc(g).country),
    city: str(loc(g).city),
    lat: loc(g).lat ?? null,
    lng: loc(g).lng ?? null,
    sessionId: str(g.sessionId) || 'unknown',
    userId: str(g.userId),
    page: str(g.page) || '/',
    duration: Number(g.duration) || 0,
    isNewVisitor: g.isNewVisitor !== false,
    referrer: str(g.referrer),
    businessPotential: str(g.businessPotential) || 'low',
  }))

  const result = await prisma.geoVisit.createMany({ data: rows })
  return result.count
}

async function main() {
  console.log('\nImporting file-based analytics into the database\n')

  console.log('  events        ...'); const e = await importEvents()
  console.log(`  events        ${e}`)
  console.log('  sessions      ...'); const s = await importSessions()
  console.log(`  sessions      ${s}`)
  console.log('  profiles      ...'); const c = await importClients()
  console.log(`  profiles      ${c}`)
  console.log('  cart events   ...'); const ca = await importCart()
  console.log(`  cart events   ${ca}`)
  console.log('  geo visits    ...'); const g = await importGeo()
  console.log(`  geo visits    ${g}`)

  console.log('\nDatabase totals after import:')
  console.log('  analytics_events  ', await prisma.analyticsEvent.count())
  console.log('  visitor_sessions  ', await prisma.visitorSession.count())
  console.log('  visitor_profiles  ', await prisma.visitorProfile.count())
  console.log('  cart_events       ', await prisma.cartEvent.count())
  console.log('  geo_visits        ', await prisma.geoVisit.count())
  console.log('')
}

main()
  .catch((e) => {
    console.error('Import failed:', e)
    process.exitCode = 1
  })
  .finally(() => prisma.$disconnect())
