import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'

// Mock database - in production, use a real database
const mockClickstreamData = [
  {
    id: '1',
    sessionId: 'sess_001',
    event: 'page_view',
    page: '/products/textiles',
    timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    ipAddress: '203.192.12.45',
    location: {
      country: 'United States',
      city: 'New York',
      lat: 40.7128,
      lng: -74.0060
    },
    metadata: { referrer: 'google.com' }
  },
  {
    id: '2',
    sessionId: 'sess_001',
    event: 'add_to_cart',
    page: '/products/textiles',
    timestamp: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    ipAddress: '203.192.12.45',
    location: {
      country: 'United States',
      city: 'New York',
      lat: 40.7128,
      lng: -74.0060
    },
    metadata: { product: 'Silk Sarees', quantity: 50 }
  },
  {
    id: '3',
    sessionId: 'sess_002',
    event: 'page_view',
    page: '/products/spices',
    timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
    ipAddress: '87.120.45.123',
    location: {
      country: 'Germany',
      city: 'Berlin',
      lat: 52.5200,
      lng: 13.4050
    }
  },
  {
    id: '4',
    sessionId: 'sess_003',
    event: 'search',
    page: '/products',
    timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_6 like Mac OS X)',
    ipAddress: '202.54.12.89',
    location: {
      country: 'India',
      city: 'Mumbai',
      lat: 19.0760,
      lng: 72.8777
    },
    metadata: { query: 'organic turmeric' }
  },
  {
    id: '5',
    sessionId: 'sess_004',
    event: 'product_view',
    page: '/products/garments',
    timestamp: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:91.0) Gecko/20100101',
    ipAddress: '195.45.67.123',
    location: {
      country: 'United Kingdom',
      city: 'London',
      lat: 51.5074,
      lng: -0.1278
    }
  },
  {
    id: '6',
    sessionId: 'sess_005',
    event: 'add_to_cart',
    page: '/products/vegetables',
    timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    ipAddress: '104.28.45.67',
    location: {
      country: 'Canada',
      city: 'Toronto',
      lat: 43.6532,
      lng: -79.3832
    },
    metadata: { product: 'Fresh Vegetables Bundle', quantity: 100 }
  }
]

// Generate customer profiles from clickstream data
function generateCustomerProfiles(events: any[], timeRange: string) {
  const profiles = new Map()

  events.forEach(event => {
    const { sessionId, ipAddress, location, event: eventType, timestamp } = event

    if (!profiles.has(sessionId)) {
      profiles.set(sessionId, {
        sessionId,
        ipAddress,
        location,
        pageViews: 0,
        cartActions: 0,
        timeOnSite: 0,
        lastVisit: timestamp,
        interests: [],
        score: 0,
        contactAttempts: 0,
        events: []
      })
    }

    const profile = profiles.get(sessionId)
    profile.events.push(event)
    profile.lastVisit = timestamp

    // Count different event types
    if (eventType === 'page_view') profile.pageViews++
    if (eventType === 'add_to_cart') profile.cartActions++

    // Extract interests from page visits
    if (event.page && event.page.includes('/products/')) {
      const category = event.page.split('/products/')[1]?.split('/')[0]
      if (category && !profile.interests.includes(category)) {
        profile.interests.push(category)
      }
    }
  })

  // Calculate scores and time on site
  profiles.forEach(profile => {
    const events = profile.events.sort((a: any, b: any) => 
      new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    )
    
    if (events.length > 1) {
      const firstEvent = new Date(events[0].timestamp)
      const lastEvent = new Date(events[events.length - 1].timestamp)
      profile.timeOnSite = (lastEvent.getTime() - firstEvent.getTime()) / 1000
    }

    // Calculate interest score based on activity
    let score = 0
    score += Math.min(profile.pageViews * 10, 40) // Max 40 points for page views
    score += Math.min(profile.cartActions * 25, 40) // Max 40 points for cart actions
    score += Math.min(profile.timeOnSite / 60, 20) // Max 20 points for time (1 point per minute)

    profile.score = Math.round(Math.min(score, 100))
    delete profile.events // Remove events from final profile
  })

  return Array.from(profiles.values())
}

export async function GET(request: NextRequest) {
  try {
    // Verify admin authentication
    const token = request.cookies.get('auth_token')?.value
    
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret') as any
    
    if (decoded.role !== 'admin') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const timeRange = searchParams.get('timeRange') || '7d'
    const eventFilter = searchParams.get('event') || 'all'

    // Filter events based on time range
    const timeRangeMs = {
      '1d': 24 * 60 * 60 * 1000,
      '7d': 7 * 24 * 60 * 60 * 1000,
      '30d': 30 * 24 * 60 * 60 * 1000,
      '90d': 90 * 24 * 60 * 60 * 1000
    }[timeRange] || 7 * 24 * 60 * 60 * 1000

    const cutoffTime = new Date(Date.now() - timeRangeMs)
    
    let filteredEvents = mockClickstreamData.filter(event => 
      new Date(event.timestamp) > cutoffTime
    )

    // Filter by event type if specified
    if (eventFilter !== 'all') {
      filteredEvents = filteredEvents.filter(event => event.event === eventFilter)
    }

    // Generate customer profiles
    const customerProfiles = generateCustomerProfiles(filteredEvents, timeRange)

    // Add some mock contact attempts for demonstration
    customerProfiles.forEach((profile, index) => {
      profile.contactAttempts = Math.floor(Math.random() * 3)
    })

    return NextResponse.json({
      success: true,
      events: filteredEvents,
      customerProfiles,
      summary: {
        totalVisitors: customerProfiles.length,
        totalPageViews: customerProfiles.reduce((sum, p) => sum + p.pageViews, 0),
        totalCartActions: customerProfiles.reduce((sum, p) => sum + p.cartActions, 0),
        highValueProspects: customerProfiles.filter(p => p.score >= 70).length
      }
    })

  } catch (error) {
    console.error('Analytics fetch error:', error)
    return NextResponse.json({ error: 'Failed to fetch analytics' }, { status: 500 })
  }
}
