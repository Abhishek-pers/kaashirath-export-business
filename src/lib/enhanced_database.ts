import fs from 'fs'
import path from 'path'

// Enhanced file-based storage for comprehensive business analytics
const DATA_DIR = path.join(process.cwd(), 'data')
const EVENTS_FILE = path.join(DATA_DIR, 'events.json')
const SESSIONS_FILE = path.join(DATA_DIR, 'sessions.json')
const CLIENTS_FILE = path.join(DATA_DIR, 'clients.json')
const CART_ANALYTICS_FILE = path.join(DATA_DIR, 'cart_analytics.json')
const GEOLOCATION_FILE = path.join(DATA_DIR, 'geolocation.json')

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true })
}

// Initialize files if they don't exist
const initializeFiles = () => {
  if (!fs.existsSync(EVENTS_FILE)) {
    fs.writeFileSync(EVENTS_FILE, JSON.stringify([]))
  }
  if (!fs.existsSync(SESSIONS_FILE)) {
    fs.writeFileSync(SESSIONS_FILE, JSON.stringify({}))
  }
  if (!fs.existsSync(CLIENTS_FILE)) {
    fs.writeFileSync(CLIENTS_FILE, JSON.stringify({}))
  }
  if (!fs.existsSync(CART_ANALYTICS_FILE)) {
    fs.writeFileSync(CART_ANALYTICS_FILE, JSON.stringify([]))
  }
  if (!fs.existsSync(GEOLOCATION_FILE)) {
    fs.writeFileSync(GEOLOCATION_FILE, JSON.stringify([]))
  }
}

// Enhanced interfaces for comprehensive business analytics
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
  location: {
    country: string
    city: string
    lat: number
    lng: number
  }
  referrer: string | null
  device: {
    type: 'desktop' | 'mobile' | 'tablet'
    browser: string
    os: string
  }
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
  location: {
    country: string
    city: string
    lat: number
    lng: number
  }
  device: {
    type: 'desktop' | 'mobile' | 'tablet'
    browser: string
    os: string
  }
  referrer: string | null
  actions: string[] // Event IDs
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
  location: {
    country: string
    city: string
    lat: number
    lng: number
  }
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
  action: 'add_to_cart' | 'remove_from_cart' | 'update_quantity' | 'clear_cart' | 'checkout_start' | 'checkout_complete' | 'cart_abandon'
  productId: string
  productName: string
  productCategory: string
  quantity: number
  unitPrice: number
  totalValue: number
  cartTotalValue: number
  cartItemCount: number
  location: {
    country: string
    city: string
    lat: number
    lng: number
  }
}

export interface GeolocationData {
  timestamp: string
  ipAddress: string
  location: {
    country: string
    city: string
    lat: number
    lng: number
  }
  sessionId: string
  userId?: string
  page: string
  duration: number
  isNewVisitor: boolean
  referrer: string | null
  businessPotential: 'low' | 'medium' | 'high' | 'very_high'
}

// Utility functions
function parseUserAgent(userAgent: string): { type: 'desktop' | 'mobile' | 'tablet'; browser: string; os: string } {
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
  
  const deviceType: 'desktop' | 'mobile' | 'tablet' = isTablet ? 'tablet' : isMobile ? 'mobile' : 'desktop'
  
  return {
    type: deviceType,
    browser,
    os
  }
}

function calculateEngagementScore(session: SessionData): number {
  let score = 0
  
  // Page views (1 point per page)
  score += (session.pageViews || 0)
  
  // Time on site (1 point per minute)
  score += Math.floor((session.totalTimeOnSite || 0) / 60000)
  
  // Cart actions (5 points each)
  score += (session.cartItems?.length || 0) * 5
  
  // Cart value (1 point per 1000 rupees)
  score += Math.floor((session.cartValue || 0) / 1000)
  
  // Conversion bonus (50 points)
  if (session.isConverted) score += 50
  
  // Search engagement (2 points per search)
  score += (session.searchQueries?.length || 0) * 2
  
  // Interest diversity (3 points per category)
  score += (session.interests?.length || 0) * 3
  
  return Math.min(score, 100) // Cap at 100
}

// File operations
function readEvents(): EventData[] {
  try {
    const data = fs.readFileSync(EVENTS_FILE, 'utf8')
    return JSON.parse(data)
  } catch (error) {
    return []
  }
}

function readSessions(): { [sessionId: string]: SessionData } {
  try {
    const data = fs.readFileSync(SESSIONS_FILE, 'utf8')
    return JSON.parse(data)
  } catch (error) {
    return {}
  }
}

function readClients(): { [clientId: string]: ClientData } {
  try {
    const data = fs.readFileSync(CLIENTS_FILE, 'utf8')
    return JSON.parse(data)
  } catch (error) {
    return {}
  }
}

function readCartAnalytics(): CartAnalytics[] {
  try {
    const data = fs.readFileSync(CART_ANALYTICS_FILE, 'utf8')
    return JSON.parse(data)
  } catch (error) {
    return []
  }
}

function readGeolocation(): GeolocationData[] {
  try {
    const data = fs.readFileSync(GEOLOCATION_FILE, 'utf8')
    return JSON.parse(data)
  } catch (error) {
    return []
  }
}

function writeEvents(events: EventData[]): void {
  fs.writeFileSync(EVENTS_FILE, JSON.stringify(events, null, 2))
}

function writeSessions(sessions: { [sessionId: string]: SessionData }): void {
  fs.writeFileSync(SESSIONS_FILE, JSON.stringify(sessions, null, 2))
}

function writeClients(clients: { [clientId: string]: ClientData }): void {
  fs.writeFileSync(CLIENTS_FILE, JSON.stringify(clients, null, 2))
}

function writeCartAnalytics(cartData: CartAnalytics[]): void {
  fs.writeFileSync(CART_ANALYTICS_FILE, JSON.stringify(cartData, null, 2))
}

function writeGeolocation(geoData: GeolocationData[]): void {
  fs.writeFileSync(GEOLOCATION_FILE, JSON.stringify(geoData, null, 2))
}

// Main functions
export async function insertTrackingEvent(eventData: Partial<EventData>): Promise<void> {
  initializeFiles()
  
  const events = readEvents()
  const sessions = readSessions()
  const clients = readClients()
  const geoData = readGeolocation()
  
  const fullEventData: EventData = {
    id: eventData.id || `event_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    userId: eventData.userId,
    userRole: eventData.userRole,
    sessionId: eventData.sessionId || 'unknown',
    event: eventData.event || 'unknown',
    page: eventData.page || '/',
    data: eventData.data || {},
    timestamp: eventData.timestamp || new Date().toISOString(),
    userAgent: eventData.userAgent || 'unknown',
    ipAddress: eventData.ipAddress || '127.0.0.1',
    location: eventData.location || { country: 'Unknown', city: 'Unknown', lat: 0, lng: 0 },
    referrer: eventData.referrer || null,
    device: parseUserAgent(eventData.userAgent || ''),
    metadata: eventData.metadata || {}
  }
  
  // Add event
  events.push(fullEventData)
  
  // Update or create session
  if (!sessions[fullEventData.sessionId]) {
    sessions[fullEventData.sessionId] = {
      sessionId: fullEventData.sessionId,
      userId: fullEventData.userId,
      startTime: fullEventData.timestamp,
      lastActivity: fullEventData.timestamp,
      pageViews: 0,
      totalTimeOnSite: 0,
      ipAddress: fullEventData.ipAddress,
      location: fullEventData.location,
      device: fullEventData.device,
      referrer: fullEventData.referrer,
      actions: [],
      cartItems: [],
      cartValue: 0,
      isConverted: false,
      conversionValue: 0,
      engagementScore: 0,
      interests: [],
      searchQueries: []
    }
  }
  
  const session = sessions[fullEventData.sessionId]
  session.lastActivity = fullEventData.timestamp

  // Ensure all arrays are properly initialized - critical for preventing undefined errors
  session.actions = session.actions || []
  session.cartItems = session.cartItems || []
  session.interests = session.interests || []
  session.searchQueries = session.searchQueries || []
  
  // Ensure numeric values are initialized
  session.cartValue = session.cartValue || 0
  session.pageViews = session.pageViews || 0
  session.totalTimeOnSite = session.totalTimeOnSite || 0
  session.engagementScore = session.engagementScore || 0
  session.conversionValue = session.conversionValue || 0

  session.actions.push(fullEventData.id)
  
  // Update session metrics based on event type
  if (fullEventData.event === 'page_view') {
    session.pageViews++
  } else if (fullEventData.event === 'search') {
    const query = fullEventData.data.query || ''
    if (query) {
      session.searchQueries.push(query)
    }
  } else if (fullEventData.event === 'product_view') {
    const category = fullEventData.data.category || fullEventData.page.split('/')[2]
    if (category && !session.interests.includes(category)) {
      session.interests.push(category)
    }
  } else if (fullEventData.event === 'add_to_cart') {
    session.cartValue += (fullEventData.data.price || 0) * (fullEventData.data.quantity || 1)
    session.cartItems.push({
      productId: fullEventData.data.productId,
      name: fullEventData.data.product,
      quantity: fullEventData.data.quantity,
      price: fullEventData.data.price
    })
  } else if (fullEventData.event === 'order_placed') {
    session.isConverted = true
    session.conversionValue = fullEventData.data.orderValue || 0
  }
  
  // Calculate time on site
  const startTime = new Date(session.startTime).getTime()
  const lastTime = new Date(session.lastActivity).getTime()
  session.totalTimeOnSite = lastTime - startTime
  
  // Update engagement score
  session.engagementScore = calculateEngagementScore(session)
  
  // Update client data if user is registered
  if (fullEventData.userId) {
    if (!clients[fullEventData.userId]) {
      clients[fullEventData.userId] = {
        id: fullEventData.userId,
        email: fullEventData.data.email,
        name: fullEventData.data.name,
        role: fullEventData.userRole,
        registrationDate: fullEventData.timestamp,
        lastLogin: fullEventData.timestamp,
        totalSessions: 0,
        totalPageViews: 0,
        totalTimeOnSite: 0,
        averageSessionDuration: 0,
        totalCartValue: 0,
        totalOrders: 0,
        totalOrderValue: 0,
        preferredProducts: [],
        location: fullEventData.location,
        engagementLevel: 'low',
        isActive: true,
        tags: [],
        notes: [],
        lastActivity: fullEventData.timestamp
      }
    }
    
    const client = clients[fullEventData.userId]
    client.lastActivity = fullEventData.timestamp
    client.totalPageViews++
    
    if (fullEventData.event === 'add_to_cart') {
      client.totalCartValue += (fullEventData.data.price || 0) * (fullEventData.data.quantity || 1)
      const product = fullEventData.data.product
      if (product && !client.preferredProducts.includes(product)) {
        client.preferredProducts.push(product)
      }
    }
    
    if (fullEventData.event === 'order_placed') {
      client.totalOrders++
      client.totalOrderValue += fullEventData.data.orderValue || 0
    }
    
    // Update engagement level
    if (client.totalOrderValue > 500000) client.engagementLevel = 'very_high'
    else if (client.totalOrderValue > 100000) client.engagementLevel = 'high'
    else if (client.totalCartValue > 50000) client.engagementLevel = 'medium'
    else client.engagementLevel = 'low'
  }
  
  // Add geolocation data for live traffic monitoring
  const isNewVisitor = !geoData.some(geo => geo.ipAddress === fullEventData.ipAddress)
  let businessPotential: 'low' | 'medium' | 'high' | 'very_high' = 'low'
  
  if (session.cartValue > 200000) businessPotential = 'very_high'
  else if (session.cartValue > 100000) businessPotential = 'high'
  else if (session.pageViews > 5) businessPotential = 'medium'
  
  geoData.push({
    timestamp: fullEventData.timestamp,
    ipAddress: fullEventData.ipAddress,
    location: fullEventData.location,
    sessionId: fullEventData.sessionId,
    userId: fullEventData.userId,
    page: fullEventData.page,
    duration: session.totalTimeOnSite,
    isNewVisitor,
    referrer: fullEventData.referrer,
    businessPotential
  })
  
  // Save all data
  writeEvents(events)
  writeSessions(sessions)
  writeClients(clients)
  writeGeolocation(geoData)
}

export async function insertCartAnalytics(cartData: Partial<CartAnalytics>): Promise<void> {
  initializeFiles()
  const analytics = readCartAnalytics()
  
  const fullCartData: CartAnalytics = {
    sessionId: cartData.sessionId || 'unknown',
    userId: cartData.userId,
    timestamp: cartData.timestamp || new Date().toISOString(),
    action: cartData.action || 'add_to_cart',
    productId: cartData.productId || 'unknown',
    productName: cartData.productName || 'Unknown Product',
    productCategory: cartData.productCategory || 'Unknown',
    quantity: cartData.quantity || 1,
    unitPrice: cartData.unitPrice || 0,
    totalValue: cartData.totalValue || 0,
    cartTotalValue: cartData.cartTotalValue || 0,
    cartItemCount: cartData.cartItemCount || 0,
    location: cartData.location || { country: 'Unknown', city: 'Unknown', lat: 0, lng: 0 }
  }
  
  analytics.push(fullCartData)
  writeCartAnalytics(analytics)
}

export async function getAnalyticsData(timeRange: string = '7d'): Promise<any> {
  initializeFiles()
  
  const events = readEvents()
  const sessions = readSessions()
  const clients = readClients()
  const cartAnalytics = readCartAnalytics()
  const geoData = readGeolocation()
  
  const now = new Date()
  const daysBack = timeRange === '24h' ? 1 : timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 7
  const startDate = new Date(now.getTime() - (daysBack * 24 * 60 * 60 * 1000))
  
  // Filter data by time range
  const recentEvents = events.filter(e => new Date(e.timestamp) >= startDate)
  const recentSessions = Object.values(sessions).filter(s => new Date(s.lastActivity) >= startDate)
  const recentGeoData = geoData.filter(g => new Date(g.timestamp) >= startDate)
  
  // Calculate comprehensive metrics
  const totalSessions = recentSessions.length
  const totalPageViews = recentEvents.filter(e => e.event === 'page_view').length
  const uniqueUsers = new Set(recentEvents.filter(e => e.userId).map(e => e.userId)).size
  const totalCartValue = recentSessions.reduce((sum, s) => sum + s.cartValue, 0)
  const averageCartValue = totalSessions > 0 ? totalCartValue / totalSessions : 0
  const conversionRate = totalSessions > 0 ? (recentSessions.filter(s => s.isConverted).length / totalSessions) * 100 : 0
  
  // Live traffic by location
  const liveTraffic = recentGeoData.reduce((acc, geo) => {
    const key = `${geo.location.country}-${geo.location.city}`
    if (!acc[key]) {
      acc[key] = {
        country: geo.location.country,
        city: geo.location.city,
        lat: geo.location.lat,
        lng: geo.location.lng,
        visitors: 0,
        newVisitors: 0,
        averageDuration: 0,
        businessPotential: geo.businessPotential,
        lastActivity: geo.timestamp
      }
    }
    acc[key].visitors++
    if (geo.isNewVisitor) acc[key].newVisitors++
    acc[key].averageDuration = Math.max(acc[key].averageDuration, geo.duration)
    acc[key].lastActivity = geo.timestamp > acc[key].lastActivity ? geo.timestamp : acc[key].lastActivity
    return acc
  }, {} as any)
  
  // Top products by interest
  const productInterest = {} as any
  recentEvents.filter(e => e.event === 'product_view').forEach(e => {
    const product = e.data.product || 'Unknown'
    productInterest[product] = (productInterest[product] || 0) + 1
  })
  
  // Search analytics
  const searchQueries = recentEvents
    .filter(e => e.event === 'search')
    .map(e => e.data.query)
    .filter(q => q)
  
  const topSearches = searchQueries.reduce((acc, query) => {
    acc[query] = (acc[query] || 0) + 1
    return acc
  }, {} as any)
  
  // High-value prospects (sessions with high engagement but no conversion)
  const prospects = recentSessions
    .filter(s => !s.isConverted && s.engagementScore > 50)
    .map(s => ({
      sessionId: s.sessionId,
      location: s.location,
      engagementScore: s.engagementScore,
      cartValue: s.cartValue,
      interests: s.interests,
      lastActivity: s.lastActivity,
      pageViews: s.pageViews,
      timeOnSite: Math.floor(s.totalTimeOnSite / 60000), // in minutes
      businessPotential: s.cartValue > 100000 ? 'very_high' : s.cartValue > 50000 ? 'high' : 'medium'
    }))
    .sort((a, b) => b.engagementScore - a.engagementScore)
    .slice(0, 10)
  
  return {
    overview: {
      totalSessions,
      totalPageViews,
      uniqueUsers,
      totalCartValue,
      averageCartValue,
      conversionRate: parseFloat(conversionRate.toFixed(2)),
      totalClients: Object.keys(clients).length,
      activeClients: Object.values(clients).filter(c => c.isActive).length,
      highValueClients: Object.values(clients).filter(c => c.engagementLevel === 'very_high').length
    },
    liveTraffic: Object.values(liveTraffic),
    prospects,
    topProducts: Object.entries(productInterest)
      .sort(([,a], [,b]) => (b as number) - (a as number))
      .slice(0, 10)
      .map(([product, views]) => ({ product, views })),
    searchAnalytics: {
      totalSearches: searchQueries.length,
      topQueries: Object.entries(topSearches)
        .sort(([,a], [,b]) => (b as number) - (a as number))
        .slice(0, 10)
        .map(([query, count]) => ({ query, count }))
    },
    cartAnalytics: {
      totalCartActions: cartAnalytics.length,
      averageCartSize: averageCartValue,
      abandonmentRate: totalSessions > 0 ? ((totalSessions - recentSessions.filter(s => s.isConverted).length) / totalSessions) * 100 : 0,
      topCartProducts: Object.entries(
        cartAnalytics.reduce((acc, cart) => {
          acc[cart.productName] = (acc[cart.productName] || 0) + cart.quantity
          return acc
        }, {} as any)
      ).sort(([,a], [,b]) => (b as number) - (a as number))
       .slice(0, 5)
       .map(([product, quantity]) => ({ product, quantity }))
    },
    engagementMetrics: {
      averageSessionDuration: totalSessions > 0 ? recentSessions.reduce((sum, s) => sum + s.totalTimeOnSite, 0) / totalSessions / 60000 : 0, // in minutes
      averagePageViews: totalSessions > 0 ? totalPageViews / totalSessions : 0,
      bounceRate: totalSessions > 0 ? (recentSessions.filter(s => s.pageViews === 1).length / totalSessions) * 100 : 0
    }
  }
}

export async function seedSampleData(): Promise<void> {
  // Check if we already have data
  const events = readEvents()
  if (events.length > 10) {
    return // Already have sufficient data
  }

  console.log('Seeding sample analytics data...')
  
  const sampleLocations = [
    { country: 'United States', city: 'New York', lat: 40.7128, lng: -74.0060 },
    { country: 'India', city: 'Mumbai', lat: 19.0760, lng: 72.8777 },
    { country: 'United Kingdom', city: 'London', lat: 51.5074, lng: -0.1278 },
    { country: 'Germany', city: 'Berlin', lat: 52.5200, lng: 13.4050 },
    { country: 'Canada', city: 'Toronto', lat: 43.6532, lng: -79.3832 },
    { country: 'Australia', city: 'Sydney', lat: -33.8688, lng: 151.2093 },
    { country: 'Japan', city: 'Tokyo', lat: 35.6762, lng: 139.6503 },
    { country: 'Brazil', city: 'São Paulo', lat: -23.5505, lng: -46.6333 },
    { country: 'France', city: 'Paris', lat: 48.8566, lng: 2.3522 },
    { country: 'Singapore', city: 'Singapore', lat: 1.3521, lng: 103.8198 },
    { country: 'UAE', city: 'Dubai', lat: 25.2048, lng: 55.2708 },
    { country: 'China', city: 'Shanghai', lat: 31.2304, lng: 121.4737 }
  ]

  const samplePages = [
    '/products/textiles', '/products/garments', '/products/spices', 
    '/about', '/contact', '/government-subsidy', '/', '/products',
    '/products/grains', '/products/vegetables'
  ]

  const sampleEvents = ['page_view', 'add_to_cart', 'search', 'contact_form', 'product_view']
  const sampleProducts = [
    'Banarasi Silk Saree', 'Cotton Textile', 'Handicraft Items', 'Traditional Garments',
    'Organic Spices', 'Wheat Grains', 'Fresh Vegetables', 'Handloom Products'
  ]

  // Generate sample data for the last 30 days
  const now = new Date()
  const thirtyDaysAgo = new Date(now.getTime() - (30 * 24 * 60 * 60 * 1000))

  for (let i = 0; i < 150; i++) {
    const randomDate = new Date(thirtyDaysAgo.getTime() + Math.random() * (now.getTime() - thirtyDaysAgo.getTime()))
    const location = sampleLocations[Math.floor(Math.random() * sampleLocations.length)]
    const sessionId = `demo_session_${i}_${Date.now()}`
    const page = samplePages[Math.floor(Math.random() * samplePages.length)]
    const event = sampleEvents[Math.floor(Math.random() * sampleEvents.length)]
    
    const eventData: Partial<EventData> = {
      sessionId,
      event,
      page,
      timestamp: randomDate.toISOString(),
      location,
      userAgent: 'Mozilla/5.0 (Demo User Agent)',
      ipAddress: `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
      data: {
        product: event === 'add_to_cart' || event === 'product_view' ? sampleProducts[Math.floor(Math.random() * sampleProducts.length)] : undefined,
        price: event === 'add_to_cart' ? Math.floor(Math.random() * 50000) + 1000 : undefined,
        quantity: event === 'add_to_cart' ? Math.floor(Math.random() * 5) + 1 : undefined,
        searchQuery: event === 'search' ? ['textiles', 'garments', 'spices', 'export', 'wholesale'][Math.floor(Math.random() * 5)] : undefined
      }
    }

    await insertTrackingEvent(eventData)

    // Occasionally add cart analytics
    if (event === 'add_to_cart' && Math.random() > 0.7) {
      const unitPrice = Math.floor(Math.random() * 25000) + 500
      const quantity = Math.floor(Math.random() * 3) + 1
      await insertCartAnalytics({
        sessionId,
        action: 'add_to_cart',
        productId: `product_${Math.floor(Math.random() * 100)}`,
        productName: sampleProducts[Math.floor(Math.random() * sampleProducts.length)],
        productCategory: 'textiles',
        quantity,
        unitPrice,
        totalValue: unitPrice * quantity,
        cartTotalValue: unitPrice * quantity,
        cartItemCount: quantity,
        location,
        timestamp: randomDate.toISOString()
      })
    }
  }

  console.log('Sample data seeding completed')
}
