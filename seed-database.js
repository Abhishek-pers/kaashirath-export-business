import { initDatabase, insertTrackingEvent } from './src/lib/database.js'

async function seedDatabase() {
  console.log('Seeding database with sample analytics data...')
  
  const sampleEvents = [
    {
      id: 'event_001',
      sessionId: 'sess_001',
      userId: null,
      userRole: null,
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
      userId: null,
      userRole: null,
      event: 'page_view',
      page: '/products/textiles',
      timestamp: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
      ipAddress: '203.192.12.45',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      referrer: '/',
      location: { country: 'United States', city: 'New York', lat: 40.7128, lng: -74.0060 },
      metadata: {}
    },
    {
      id: 'event_003',
      sessionId: 'sess_001',
      userId: null,
      userRole: null,
      event: 'add_to_cart',
      page: '/products/textiles',
      timestamp: new Date(Date.now() - 1000 * 60 * 20).toISOString(),
      ipAddress: '203.192.12.45',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      referrer: '/products/textiles',
      location: { country: 'United States', city: 'New York', lat: 40.7128, lng: -74.0060 },
      metadata: { product: 'Silk Sarees', quantity: 50, value: 125000 }
    },
    {
      id: 'event_004',
      sessionId: 'sess_002',
      userId: null,
      userRole: null,
      event: 'page_view',
      page: '/products/spices',
      timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
      ipAddress: '87.120.45.123',
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
      referrer: 'google.com',
      location: { country: 'Germany', city: 'Berlin', lat: 52.5200, lng: 13.4050 },
      metadata: {}
    },
    {
      id: 'event_005',
      sessionId: 'sess_002',
      userId: null,
      userRole: null,
      event: 'add_to_cart',
      page: '/products/spices',
      timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
      ipAddress: '87.120.45.123',
      userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36',
      referrer: '/products/spices',
      location: { country: 'Germany', city: 'Berlin', lat: 52.5200, lng: 13.4050 },
      metadata: { product: 'Turmeric Powder', quantity: 1000, value: 85000 }
    },
    {
      id: 'event_006',
      sessionId: 'sess_003',
      userId: null,
      userRole: null,
      event: 'page_view',
      page: '/products/grains',
      timestamp: new Date(Date.now() - 1000 * 60 * 90).toISOString(),
      ipAddress: '202.54.12.89',
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_6 like Mac OS X)',
      referrer: 'bing.com',
      location: { country: 'India', city: 'Mumbai', lat: 19.0760, lng: 72.8777 },
      metadata: {}
    },
    {
      id: 'event_007',
      sessionId: 'sess_003',
      userId: null,
      userRole: null,
      event: 'search',
      page: '/products',
      timestamp: new Date(Date.now() - 1000 * 60 * 85).toISOString(),
      ipAddress: '202.54.12.89',
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 14_6 like Mac OS X)',
      referrer: '/products/grains',
      location: { country: 'India', city: 'Mumbai', lat: 19.0760, lng: 72.8777 },
      metadata: { query: 'premium basmati rice' }
    },
    {
      id: 'event_008',
      sessionId: 'sess_004',
      userId: null,
      userRole: null,
      event: 'page_view',
      page: '/products/garments',
      timestamp: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
      ipAddress: '195.45.67.123',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:91.0) Gecko/20100101',
      referrer: 'facebook.com',
      location: { country: 'United Kingdom', city: 'London', lat: 51.5074, lng: -0.1278 },
      metadata: {}
    },
    {
      id: 'event_009',
      sessionId: 'sess_005',
      userId: null,
      userRole: null,
      event: 'page_view',
      page: '/contact',
      timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
      ipAddress: '104.28.45.67',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      referrer: '/products/vegetables',
      location: { country: 'Canada', city: 'Toronto', lat: 43.6532, lng: -79.3832 },
      metadata: {}
    },
    {
      id: 'event_010',
      sessionId: 'sess_005',
      userId: null,
      userRole: null,
      event: 'add_to_cart',
      page: '/products/vegetables',
      timestamp: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
      ipAddress: '104.28.45.67',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
      referrer: '/contact',
      location: { country: 'Canada', city: 'Toronto', lat: 43.6532, lng: -79.3832 },
      metadata: { product: 'Fresh Vegetables Bundle', quantity: 100, value: 45000 }
    }
  ]

  try {
    await initDatabase()
    
    for (const event of sampleEvents) {
      await insertTrackingEvent(event)
      console.log(`✓ Inserted event: ${event.event} - ${event.page}`)
    }
    
    console.log('\n🎉 Database seeded successfully!')
    console.log('📊 Sample analytics data has been added to the database.')
    
  } catch (error) {
    console.error('❌ Error seeding database:', error)
  }
}

seedDatabase()
