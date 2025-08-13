import fs from 'fs'
import path from 'path'

// Simple file-based storage for analytics data
const DATA_DIR = path.join(process.cwd(), 'data')
const EVENTS_FILE = path.join(DATA_DIR, 'events.json')
const SESSIONS_FILE = path.join(DATA_DIR, 'sessions.json')

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true })
}

// Initialize files if they don't exist
if (!fs.existsSync(EVENTS_FILE)) {
  fs.writeFileSync(EVENTS_FILE, JSON.stringify([]))
}
if (!fs.existsSync(SESSIONS_FILE)) {
  fs.writeFileSync(SESSIONS_FILE, JSON.stringify({}))
}

interface EventData {
  id: string
  sessionId: string
  userId?: string
  userRole?: string
  event: string
  page: string
  timestamp: string
  ipAddress: string
  userAgent: string
  referrer?: string
  location: {
    country: string
    city: string
    lat: number
    lng: number
  }
  metadata: any
}

interface SessionData {
  sessionId: string
  ipAddress: string
  country: string
  city: string
  latitude: number
  longitude: number
  firstVisit: string
  lastVisit: string
  pageViews: number
  cartActions: number
  timeOnSite: number
  interestScore: number
  contactAttempts: number
  interests: string[]
}

// Read data from files
function readEvents(): EventData[] {
  try {
    const data = fs.readFileSync(EVENTS_FILE, 'utf8')
    return JSON.parse(data)
  } catch (error) {
    return []
  }
}

function readSessions(): Record<string, SessionData> {
  try {
    const data = fs.readFileSync(SESSIONS_FILE, 'utf8')
    return JSON.parse(data)
  } catch (error) {
    return {}
  }
}

// Write data to files
function writeEvents(events: EventData[]) {
  fs.writeFileSync(EVENTS_FILE, JSON.stringify(events, null, 2))
}

function writeSessions(sessions: Record<string, SessionData>) {
  fs.writeFileSync(SESSIONS_FILE, JSON.stringify(sessions, null, 2))
}

// Insert tracking event
export async function insertTrackingEvent(eventData: EventData) {
  const events = readEvents()
  events.push(eventData)
  writeEvents(events)
  
  // Update or create customer session
  await updateCustomerSession(eventData)
}

// Update customer session data
async function updateCustomerSession(eventData: EventData) {
  const sessions = readSessions()
  
  if (sessions[eventData.sessionId]) {
    // Update existing session
    const session = sessions[eventData.sessionId]
    
    if (eventData.event === 'page_view') session.pageViews++
    if (eventData.event === 'add_to_cart') session.cartActions++
    
    // Calculate time on site
    const firstVisit = new Date(session.firstVisit)
    const lastVisit = new Date(eventData.timestamp)
    session.timeOnSite = Math.floor((lastVisit.getTime() - firstVisit.getTime()) / 1000)
    session.lastVisit = eventData.timestamp
    
    // Update interests
    if (eventData.page.includes('/products/')) {
      const category = eventData.page.split('/products/')[1]?.split('/')[0]
      if (category && !session.interests.includes(category)) {
        session.interests.push(category)
      }
    }
    
    // Calculate interest score
    let score = 0
    score += Math.min(session.pageViews * 10, 40)
    score += Math.min(session.cartActions * 25, 40)
    score += Math.min(session.timeOnSite / 60, 20)
    session.interestScore = Math.round(Math.min(score, 100))
    
  } else {
    // Create new session
    const interests = []
    if (eventData.page.includes('/products/')) {
      const category = eventData.page.split('/products/')[1]?.split('/')[0]
      if (category) interests.push(category)
    }
    
    sessions[eventData.sessionId] = {
      sessionId: eventData.sessionId,
      ipAddress: eventData.ipAddress,
      country: eventData.location.country,
      city: eventData.location.city,
      latitude: eventData.location.lat,
      longitude: eventData.location.lng,
      firstVisit: eventData.timestamp,
      lastVisit: eventData.timestamp,
      pageViews: eventData.event === 'page_view' ? 1 : 0,
      cartActions: eventData.event === 'add_to_cart' ? 1 : 0,
      timeOnSite: 0,
      interestScore: 10,
      contactAttempts: 0,
      interests
    }
  }
  
  writeSessions(sessions)
}

// Get analytics data for admin dashboard
export async function getAnalyticsData(timeRange: string = '7d') {
  const events = readEvents()
  const sessions = readSessions()
  
  // Calculate time range
  const timeRangeMs = {
    '1d': 24 * 60 * 60 * 1000,
    '7d': 7 * 24 * 60 * 60 * 1000,
    '30d': 30 * 24 * 60 * 60 * 1000,
    '90d': 90 * 24 * 60 * 60 * 1000
  }[timeRange] || 7 * 24 * 60 * 60 * 1000
  
  const cutoffTime = new Date(Date.now() - timeRangeMs)
  
  // Filter events by time range
  const recentEvents = events.filter(event => 
    new Date(event.timestamp) > cutoffTime
  )
  
  // Filter sessions by time range
  const recentSessions = Object.values(sessions).filter(session => 
    new Date(session.lastVisit) > cutoffTime
  )
  
  // Calculate insights
  const totalSessions = recentSessions.length
  const uniqueVisitors = recentSessions.length
  const avgTimeOnSite = recentSessions.reduce((sum: number, s: any) => sum + s.timeOnSite, 0) / recentSessions.length || 0
  
  // Top pages
  const pageViews: Record<string, number> = {}
  recentEvents.forEach(event => {
    if (event.event === 'page_view') {
      pageViews[event.page] = (pageViews[event.page] || 0) + 1
    }
  })
  
  const topPages = Object.entries(pageViews)
    .map(([page, views]) => ({ page, views }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 10)
  
  // Top countries
  const countries: Record<string, number> = {}
  recentSessions.forEach(session => {
    countries[session.country] = (countries[session.country] || 0) + 1
  })
  
  const topCountries = Object.entries(countries)
    .map(([country, visitors]) => ({ country, visitors }))
    .sort((a, b) => b.visitors - a.visitors)
    .slice(0, 10)
  
  // Conversion metrics
  const cartEvents = recentEvents.filter(event => event.event === 'add_to_cart').length
  const conversionRate = totalSessions > 0 ? (cartEvents / totalSessions) : 0
  const cartAbandonmentRate = cartEvents > 0 ? 0.65 : 0 // Mock abandonment rate
  
  // Format customer data for frontend
  const formattedCustomers = recentSessions.map((session: any) => ({
    sessionId: session.sessionId,
    ipAddress: session.ipAddress,
    location: {
      country: session.country,
      city: session.city,
      lat: session.latitude,
      lng: session.longitude
    },
    pageViews: session.pageViews,
    cartActions: session.cartActions,
    timeOnSite: session.timeOnSite,
    lastVisit: session.lastVisit,
    interests: session.interests,
    score: session.interestScore,
    contactAttempts: session.contactAttempts
  }))
  
  return {
    clickstream: recentEvents,
    customers: formattedCustomers,
    insights: {
      totalSessions,
      uniqueVisitors,
      avgTimeOnSite: Math.round(avgTimeOnSite),
      topPages,
      topCountries,
      conversionRate,
      cartAbandonmentRate
    }
  }
}

// Seed with sample data if no data exists
export async function seedSampleData() {
  const events = readEvents()
  if (events.length > 0) return // Data already exists
  
  const sampleEvents: EventData[] = [
    {
      id: 'event_001',
      sessionId: 'sess_001',
      event: 'page_view',
      page: '/',
      timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
      ipAddress: '203.192.12.45',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      referrer: 'google.com',
      location: { country: 'United States', city: 'New York', lat: 40.7128, lng: -74.0060 },
      metadata: { referrer: 'google.com' }
    },
    {
      id: 'event_002',
      sessionId: 'sess_001',
      event: 'page_view',
      page: '/products/textiles',
      timestamp: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
      ipAddress: '203.192.12.45',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      location: { country: 'United States', city: 'New York', lat: 40.7128, lng: -74.0060 },
      metadata: {}
    },
    {
      id: 'event_003',
      sessionId: 'sess_001',
      event: 'add_to_cart',
      page: '/products/textiles',
      timestamp: new Date(Date.now() - 1000 * 60 * 20).toISOString(),
      ipAddress: '203.192.12.45',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      location: { country: 'United States', city: 'New York', lat: 40.7128, lng: -74.0060 },
      metadata: { product: 'Silk Sarees', quantity: 50, value: 125000 }
    },
    {
      id: 'event_004',
      sessionId: 'sess_002',
      event: 'page_view',
      page: '/products/spices',
      timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
      ipAddress: '87.120.45.123',
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
      location: { country: 'Germany', city: 'Berlin', lat: 52.5200, lng: 13.4050 },
      metadata: {}
    },
    {
      id: 'event_005',
      sessionId: 'sess_002',
      event: 'add_to_cart',
      page: '/products/spices',
      timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
      ipAddress: '87.120.45.123',
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
      location: { country: 'Germany', city: 'Berlin', lat: 52.5200, lng: 13.4050 },
      metadata: { product: 'Turmeric Powder', quantity: 1000, value: 85000 }
    },
    {
      id: 'event_006',
      sessionId: 'sess_003',
      event: 'page_view',
      page: '/products/grains',
      timestamp: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
      ipAddress: '202.54.12.89',
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_6 like Mac OS X)',
      location: { country: 'India', city: 'Mumbai', lat: 19.0760, lng: 72.8777 },
      metadata: {}
    }
  ]
  
  for (const event of sampleEvents) {
    await insertTrackingEvent(event)
  }
  
  console.log('Sample analytics data seeded successfully!')
}
