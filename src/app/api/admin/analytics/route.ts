import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import { getAnalyticsData, seedSampleData } from '@/lib/enhanced_database'
import { requireJwtSecret } from '@/lib/authSecret'
import { isAdminRole } from '@/lib/authEdge'

export async function GET(request: NextRequest) {
  try {
    // Verify admin authentication - check multiple token sources
    const token = request.cookies.get('auth-token')?.value || 
                 request.cookies.get('auth_token')?.value ||
                 request.headers.get('authorization')?.replace('Bearer ', '')
    
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const decoded = jwt.verify(token, requireJwtSecret()) as any
    
    if (!isAdminRole(decoded.role)) {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const timeRange = searchParams.get('timeRange') || '7d'

    // Seed sample data if no data exists
    await seedSampleData()

    // Get analytics data from database
    const analyticsData = await getAnalyticsData(timeRange)

    // Transform data to match frontend expectations
    const transformedData = {
      insights: {
        totalSessions: analyticsData.overview?.totalSessions || 0,
        totalPageViews: analyticsData.overview?.totalPageViews || 0,
        uniqueUsers: analyticsData.overview?.uniqueUsers || 0,
        uniqueVisitors: analyticsData.overview?.uniqueUsers || 0, // alias for uniqueUsers
        averageSessionDuration: Math.round(analyticsData.engagementMetrics?.averageSessionDuration || 0),
        avgTimeOnSite: Math.round(analyticsData.engagementMetrics?.averageSessionDuration || 0), // alias for averageSessionDuration
        totalCartValue: analyticsData.overview?.totalCartValue || 0,
        averageCartValue: analyticsData.overview?.averageCartValue || 0,
        conversionRate: analyticsData.overview?.conversionRate || 0,
        cartAbandonmentRate: analyticsData.cartAnalytics?.abandonmentRate || 0,
        totalClients: analyticsData.overview?.totalClients || 0,
        activeClients: analyticsData.overview?.activeClients || 0,
        highValueClients: analyticsData.overview?.highValueClients || 0,
        topPages: analyticsData.topProducts?.map((product: any) => ({
          page: product.name || 'Unknown Page',
          views: product.views || 0
        })) || [],
        topCountries: analyticsData.liveTraffic?.reduce((acc: any[], traffic: any) => {
          const country = traffic.location?.country || 'Unknown';
          const existing = acc.find(c => c.country === country);
          if (existing) {
            existing.visitors += 1;
          } else {
            acc.push({ country, visitors: 1 });
          }
          return acc;
        }, []).sort((a: any, b: any) => b.visitors - a.visitors).slice(0, 5) || []
      },
      clickstream: analyticsData.liveTraffic?.slice(0, 10).map((traffic: any) => ({
        event: traffic.event || 'page_view',
        page: traffic.page || 'Unknown Page',
        timestamp: traffic.timestamp || new Date().toISOString()
      })) || [],
      liveTraffic: analyticsData.liveTraffic || [],
      prospects: analyticsData.prospects || [],
      customers: analyticsData.liveTraffic?.map((traffic: any) => ({
        name: traffic.location?.country || 'Unknown',
        location: traffic.location?.country || 'Unknown',
        lat: traffic.location?.latitude || 0,
        lng: traffic.location?.longitude || 0,
        value: traffic.sessionValue || 0
      })) || [],
      topProducts: analyticsData.topProducts || [],
      searchAnalytics: analyticsData.searchAnalytics || { totalSearches: 0, topQueries: [] },
      cartAnalytics: analyticsData.cartAnalytics || { totalCartActions: 0, averageCartSize: 0, abandonmentRate: 0, topCartProducts: [] },
      engagementMetrics: analyticsData.engagementMetrics || { averageSessionDuration: 0, averagePageViews: 0, bounceRate: 0 }
    }

    return NextResponse.json(transformedData)

  } catch (error) {
    console.error('Analytics fetch error:', error)
    return NextResponse.json({ error: 'Failed to fetch analytics' }, { status: 500 })
  }
}
