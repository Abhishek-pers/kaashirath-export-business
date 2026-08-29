/**
 * Visitor analytics storage.
 *
 * This used to read and write data/*.json on the local filesystem. That had two
 * problems: on a serverless host the filesystem is ephemeral, so every deploy
 * silently discarded the analytics history, and the files were tracked in git,
 * which published visitor IP addresses and geolocation to a public repository.
 *
 * The storage is now the database. The exported API and the shape returned by
 * getAnalyticsData are unchanged, so the admin dashboard needs no edits.
 */
import { prisma } from '@/lib/prisma'

export interface EventData {
  id: string
  userId?: string
  userRole?: string
  sessionId: string
  event: string
  page: string
  data: any
  timestamp: string
  userAgent: string
  ipAddress: string
  location: { country: string; city: string; lat: number; lng: number }
  referrer: string | null
  device: { type: 'desktop' | 'mobile' | 'tablet'; browser: string; os: string }
  metadata: any
}

export interface SessionData {
  sessionId: string
  userId?: string
  startTime: string
  lastActivity: string
  pageViews: number
  totalTimeOnSite: number
  ipAddress: string
  location: { country: string; city: string; lat: number; lng: number }
  device: { type: 'desktop' | 'mobile' | 'tablet'; browser: string; os: string }
  referrer: string | null
  actions: string[]
  cartItems: any[]
  cartValue: number
  isConverted: boolean
  conversionValue: number
  engagementScore: number
  interests: string[]
  searchQueries: string[]
}

export interface ClientData {
  id: string
  email?: string
  name?: string
  role?: string
  registrationDate?: string
  lastLogin?: string
  totalSessions: number
  totalPageViews: number
  totalTimeOnSite: number
  averageSessionDuration: number
  totalCartValue: number
  totalOrders: number
  totalOrderValue: number
  preferredProducts: string[]
  location: { country: string; city: string; lat: number; lng: number }
  engagementLevel: 'low' | 'medium' | 'high' | 'very_high'
  isActive: boolean
  tags: string[]
  notes: string[]
  lastActivity: string
}

export interface CartAnalytics {
  sessionId: string
  userId?: string
  timestamp: string
  action:
    | 'add_to_cart'
    | 'remove_from_cart'
    | 'update_quantity'
    | 'clear_cart'
    | 'checkout_start'
    | 'checkout_complete'
    | 'cart_abandon'
  productId: string
  productName: string
  productCategory: string
  quantity: number
  unitPrice: number
  totalValue: number
  cartTotalValue: number
  cartItemCount: number
  location: { country: string; city: string; lat: number; lng: number }
}

export interface GeolocationData {
  timestamp: string
  ipAddress: string
  location: { country: string; city: string; lat: number; lng: number }
  sessionId: string
  userId?: string
  page: string
  duration: number
  isNewVisitor: boolean
  referrer: string | null
  businessPotential: 'low' | 'medium' | 'high' | 'very_high'
}

const UNKNOWN_LOCATION = { country: 'Unknown', city: 'Unknown', lat: 0, lng: 0 }

function parseUserAgent(userAgent: string): {
  type: 'desktop' | 'mobile' | 'tablet'
  browser: string
  os: string
} {
  const isMobile = /Mobile|Android|iPhone|iPad|iPod/i.test(userAgent)
  const isTablet = /iPad|Tablet/i.test(userAgent)

  let browser = 'Unknown'
  if (userAgent.includes('Chrome')) browser = 'Chrome'
  else if (userAgent.includes('Firefox')) browser = 'Firefox'
  else if (userAgent.includes('Safari')) browser = 'Safari'
  else if (userAgent.includes('Edge')) browser = 'Edge'

  let os = 'Unknown'
  if (userAgent.includes('Windows')) os = 'Windows'
  else if (userAgent.includes('Mac')) os = 'macOS'
  else if (userAgent.includes('Linux')) os = 'Linux'
  else if (userAgent.includes('Android')) os = 'Android'
  else if (userAgent.includes('iOS')) os = 'iOS'

  return { type: isTablet ? 'tablet' : isMobile ? 'mobile' : 'desktop', browser, os }
}

/** Tolerates null, empty and malformed values so one bad row cannot break a dashboard. */
function parseJsonArray<T = any>(raw: string | null | undefined): T[] {
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function parseJsonObject(raw: string | null | undefined): any {
  if (!raw) return {}
  try {
    return JSON.parse(raw) ?? {}
  } catch {
    return {}
  }
}

function calculateEngagementScore(session: {
  pageViews: number
  totalTimeOnSite: number
  cartItems: any[]
  cartValue: number
  isConverted: boolean
  searchQueries: string[]
  interests: string[]
}): number {
  let score = 0
  score += session.pageViews || 0
  score += Math.floor((session.totalTimeOnSite || 0) / 60000)
  score += (session.cartItems?.length || 0) * 5
  score += Math.floor((session.cartValue || 0) / 1000)
  if (session.isConverted) score += 50
  score += (session.searchQueries?.length || 0) * 2
  score += (session.interests?.length || 0) * 3
  return Math.min(score, 100)
}

function businessPotentialFor(cartValue: number): 'low' | 'medium' | 'high' | 'very_high' {
  if (cartValue > 100000) return 'very_high'
  if (cartValue > 50000) return 'high'
  if (cartValue > 0) return 'medium'
  return 'low'
}

function engagementLevelFor(score: number): 'low' | 'medium' | 'high' | 'very_high' {
  if (score >= 75) return 'very_high'
  if (score >= 50) return 'high'
  if (score >= 25) return 'medium'
  return 'low'
}

export async function insertTrackingEvent(eventData: Partial<EventData>): Promise<void> {
  const sessionId = eventData.sessionId || 'unknown'
  const timestamp = eventData.timestamp ? new Date(eventData.timestamp) : new Date()
  const location = eventData.location || UNKNOWN_LOCATION
  const device = parseUserAgent(eventData.userAgent || '')
  const data = eventData.data || {}
  const event = eventData.event || 'unknown'
  const page = eventData.page || '/'

  try {
    const created = await prisma.analyticsEvent.create({
      data: {
        sessionId,
        userId: eventData.userId ?? null,
        userRole: eventData.userRole ?? null,
        event,
        page,
        data: JSON.stringify(data),
        timestamp,
        userAgent: eventData.userAgent ?? null,
        ipAddress: eventData.ipAddress ?? null,
        country: location.country,
        city: location.city,
        lat: location.lat,
        lng: location.lng,
        referrer: eventData.referrer ?? null,
        deviceType: device.type,
        browser: device.browser,
        os: device.os,
        metadata: JSON.stringify(eventData.metadata || {}),
      },
    })

    const existing = await prisma.visitorSession.findUnique({ where: { sessionId } })
    const isNewSession = !existing

    const actions = parseJsonArray<string>(existing?.actions)
    const interests = parseJsonArray<string>(existing?.interests)
    const searchQueries = parseJsonArray<string>(existing?.searchQueries)
    const cartItems = parseJsonArray<any>(existing?.cartItems)

    let pageViews = existing?.pageViews ?? 0
    let cartValue = existing?.cartValue ?? 0
    let isConverted = existing?.isConverted ?? false
    let conversionValue = existing?.conversionValue ?? 0

    actions.push(created.id)

    if (event === 'page_view') {
      pageViews += 1
    } else if (event === 'search') {
      if (data.query) searchQueries.push(data.query)
    } else if (event === 'product_view') {
      const category = data.category || page.split('/')[2]
      if (category && !interests.includes(category)) interests.push(category)
    } else if (event === 'add_to_cart') {
      cartValue += (data.price || 0) * (data.quantity || 1)
      cartItems.push({
        productId: data.productId,
        name: data.product,
        quantity: data.quantity,
        price: data.price,
      })
    } else if (event === 'order_placed') {
      isConverted = true
      conversionValue = data.orderValue || 0
    }

    const startTime = existing?.startTime ?? timestamp
    const totalTimeOnSite = Math.max(0, timestamp.getTime() - startTime.getTime())

    const engagementScore = calculateEngagementScore({
      pageViews,
      totalTimeOnSite,
      cartItems,
      cartValue,
      isConverted,
      searchQueries,
      interests,
    })

    const sessionFields = {
      userId: eventData.userId ?? null,
      lastActivity: timestamp,
      pageViews,
      totalTimeOnSite,
      ipAddress: eventData.ipAddress ?? null,
      country: location.country,
      city: location.city,
      lat: location.lat,
      lng: location.lng,
      deviceType: device.type,
      browser: device.browser,
      os: device.os,
      referrer: eventData.referrer ?? null,
      cartItems: JSON.stringify(cartItems),
      cartValue,
      isConverted,
      conversionValue,
      engagementScore,
      interests: JSON.stringify(interests),
      searchQueries: JSON.stringify(searchQueries),
      actions: JSON.stringify(actions),
    }

    await prisma.visitorSession.upsert({
      where: { sessionId },
      update: sessionFields,
      create: { sessionId, startTime: timestamp, ...sessionFields },
    })

    if (eventData.userId) {
      const profile = await prisma.visitorProfile.findUnique({ where: { id: eventData.userId } })
      const totalPageViews = (profile?.totalPageViews ?? 0) + (event === 'page_view' ? 1 : 0)
      const totalSessions = (profile?.totalSessions ?? 0) + (isNewSession ? 1 : 0)
      const totalTime = (profile?.totalTimeOnSite ?? 0) + (isNewSession ? 0 : 0)

      const profileFields = {
        email: data.email ?? profile?.email ?? null,
        name: data.name ?? profile?.name ?? null,
        role: eventData.userRole ?? profile?.role ?? null,
        lastLogin: timestamp,
        totalSessions,
        totalPageViews,
        totalTimeOnSite: totalTime,
        averageSessionDuration: totalSessions > 0 ? totalTime / totalSessions : 0,
        totalCartValue: (profile?.totalCartValue ?? 0) + (event === 'add_to_cart' ? cartValue : 0),
        totalOrders: (profile?.totalOrders ?? 0) + (event === 'order_placed' ? 1 : 0),
        totalOrderValue: (profile?.totalOrderValue ?? 0) + (event === 'order_placed' ? conversionValue : 0),
        country: location.country,
        city: location.city,
        lat: location.lat,
        lng: location.lng,
        engagementLevel: engagementLevelFor(engagementScore),
        isActive: true,
        lastActivity: timestamp,
      }

      await prisma.visitorProfile.upsert({
        where: { id: eventData.userId },
        update: profileFields,
        create: {
          id: eventData.userId,
          registrationDate: timestamp,
          preferredProducts: JSON.stringify([]),
          tags: JSON.stringify([]),
          notes: JSON.stringify([]),
          ...profileFields,
        },
      })
    }

    await prisma.geoVisit.create({
      data: {
        timestamp,
        ipAddress: eventData.ipAddress ?? null,
        country: location.country,
        city: location.city,
        lat: location.lat,
        lng: location.lng,
        sessionId,
        userId: eventData.userId ?? null,
        page,
        duration: totalTimeOnSite,
        isNewVisitor: isNewSession,
        referrer: eventData.referrer ?? null,
        businessPotential: businessPotentialFor(cartValue),
      },
    })
  } catch (error) {
    // Analytics must never break the page the visitor is on.
    console.error('[analytics] failed to record event:', error)
  }
}

export async function insertCartAnalytics(cartData: Partial<CartAnalytics>): Promise<void> {
  const location = cartData.location || UNKNOWN_LOCATION
  try {
    await prisma.cartEvent.create({
      data: {
        sessionId: cartData.sessionId || 'unknown',
        userId: cartData.userId ?? null,
        timestamp: cartData.timestamp ? new Date(cartData.timestamp) : new Date(),
        action: cartData.action || 'add_to_cart',
        productId: cartData.productId || 'unknown',
        productName: cartData.productName || 'Unknown',
        productCategory: cartData.productCategory ?? null,
        quantity: cartData.quantity ?? 0,
        unitPrice: cartData.unitPrice ?? 0,
        totalValue: cartData.totalValue ?? 0,
        cartTotalValue: cartData.cartTotalValue ?? 0,
        cartItemCount: cartData.cartItemCount ?? 0,
        country: location.country,
        city: location.city,
        lat: location.lat,
        lng: location.lng,
      },
    })
  } catch (error) {
    console.error('[analytics] failed to record cart event:', error)
  }
}

export async function getAnalyticsData(timeRange: string = '7d'): Promise<any> {
  const daysBack = timeRange === '24h' ? 1 : timeRange === '30d' ? 30 : timeRange === '7d' ? 7 : 7
  const startDate = new Date(Date.now() - daysBack * 24 * 60 * 60 * 1000)

  const [recentEvents, recentSessions, recentGeo, cartEvents, profiles] = await Promise.all([
    prisma.analyticsEvent.findMany({ where: { timestamp: { gte: startDate } } }),
    prisma.visitorSession.findMany({ where: { lastActivity: { gte: startDate } } }),
    prisma.geoVisit.findMany({ where: { timestamp: { gte: startDate } } }),
    prisma.cartEvent.findMany({ where: { timestamp: { gte: startDate } } }),
    prisma.visitorProfile.findMany(),
  ])

  const totalSessions = recentSessions.length
  const totalPageViews = recentEvents.filter((e) => e.event === 'page_view').length
  const uniqueUsers = new Set(recentEvents.filter((e) => e.userId).map((e) => e.userId)).size
  const totalCartValue = recentSessions.reduce((sum, s) => sum + s.cartValue, 0)
  const averageCartValue = totalSessions > 0 ? totalCartValue / totalSessions : 0
  const convertedSessions = recentSessions.filter((s) => s.isConverted).length
  const conversionRate = totalSessions > 0 ? (convertedSessions / totalSessions) * 100 : 0

  const liveTraffic = recentGeo.reduce((acc, geo) => {
    const key = `${geo.country}-${geo.city}`
    if (!acc[key]) {
      acc[key] = {
        country: geo.country,
        city: geo.city,
        lat: geo.lat,
        lng: geo.lng,
        visitors: 0,
        newVisitors: 0,
        averageDuration: 0,
        businessPotential: geo.businessPotential,
        lastActivity: geo.timestamp.toISOString(),
      }
    }
    acc[key].visitors++
    if (geo.isNewVisitor) acc[key].newVisitors++
    acc[key].averageDuration = Math.max(acc[key].averageDuration, geo.duration)
    const stamp = geo.timestamp.toISOString()
    if (stamp > acc[key].lastActivity) acc[key].lastActivity = stamp
    return acc
  }, {} as any)

  const productInterest: Record<string, number> = {}
  recentEvents
    .filter((e) => e.event === 'product_view')
    .forEach((e) => {
      const product = parseJsonObject(e.data).product || 'Unknown'
      productInterest[product] = (productInterest[product] || 0) + 1
    })

  const searchQueries = recentEvents
    .filter((e) => e.event === 'search')
    .map((e) => parseJsonObject(e.data).query)
    .filter((q: unknown): q is string => typeof q === 'string' && q.length > 0)

  const topSearches = searchQueries.reduce((acc: Record<string, number>, query) => {
    acc[query] = (acc[query] || 0) + 1
    return acc
  }, {})

  const prospects = recentSessions
    .filter((s) => !s.isConverted && s.engagementScore > 50)
    .map((s) => ({
      sessionId: s.sessionId,
      location: { country: s.country, city: s.city, lat: s.lat, lng: s.lng },
      engagementScore: s.engagementScore,
      cartValue: s.cartValue,
      interests: parseJsonArray<string>(s.interests),
      lastActivity: s.lastActivity.toISOString(),
      pageViews: s.pageViews,
      timeOnSite: Math.floor(s.totalTimeOnSite / 60000),
      businessPotential: businessPotentialFor(s.cartValue),
    }))
    .sort((a, b) => b.engagementScore - a.engagementScore)
    .slice(0, 10)

  const topCartProducts = Object.entries(
    cartEvents.reduce((acc: Record<string, number>, cart) => {
      acc[cart.productName] = (acc[cart.productName] || 0) + cart.quantity
      return acc
    }, {})
  )
    .sort(([, a], [, b]) => (b as number) - (a as number))
    .slice(0, 5)
    .map(([product, quantity]) => ({ product, quantity }))

  return {
    overview: {
      totalSessions,
      totalPageViews,
      uniqueUsers,
      totalCartValue,
      averageCartValue,
      conversionRate: parseFloat(conversionRate.toFixed(2)),
      totalClients: profiles.length,
      activeClients: profiles.filter((c) => c.isActive).length,
      highValueClients: profiles.filter((c) => c.engagementLevel === 'very_high').length,
    },
    liveTraffic: Object.values(liveTraffic),
    prospects,
    topProducts: Object.entries(productInterest)
      .sort(([, a], [, b]) => (b as number) - (a as number))
      .slice(0, 10)
      .map(([product, views]) => ({ product, views })),
    searchAnalytics: {
      totalSearches: searchQueries.length,
      topQueries: Object.entries(topSearches)
        .sort(([, a], [, b]) => (b as number) - (a as number))
        .slice(0, 10)
        .map(([query, count]) => ({ query, count })),
    },
    cartAnalytics: {
      totalCartActions: cartEvents.length,
      averageCartSize: averageCartValue,
      abandonmentRate:
        totalSessions > 0 ? ((totalSessions - convertedSessions) / totalSessions) * 100 : 0,
      topCartProducts,
    },
    engagementMetrics: {
      averageSessionDuration:
        totalSessions > 0
          ? recentSessions.reduce((sum, s) => sum + s.totalTimeOnSite, 0) / totalSessions / 60000
          : 0,
      averagePageViews: totalSessions > 0 ? totalPageViews / totalSessions : 0,
      bounceRate:
        totalSessions > 0
          ? (recentSessions.filter((s) => s.pageViews === 1).length / totalSessions) * 100
          : 0,
    },
  }
}

/**
 * Retained so the admin analytics route keeps compiling. Seeding fabricated
 * traffic into a live analytics store would misrepresent real visitor numbers,
 * so this is intentionally a no-op.
 */
export async function seedSampleData(): Promise<void> {
  return
}
