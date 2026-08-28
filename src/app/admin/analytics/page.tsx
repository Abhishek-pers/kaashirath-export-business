'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { 
  Users, Package, FileText, Calculator, 
  TrendingUp, Globe, BarChart3, PieChart,
  ArrowRight, Plus, Settings
} from 'lucide-react'
import CustomerMap from '@/components/admin/CustomerMap'

interface AnalyticsData {
  clickstream: any[]
  customers: CustomerProfile[]
  insights: {
    totalSessions: number
    uniqueVisitors: number
    avgTimeOnSite: number
    topPages: { page: string; views: number }[]
    topCountries: { country: string; visitors: number }[]
    conversionRate: number
    cartAbandonmentRate: number
  }
}

interface CustomerProfile {
  sessionId: string
  ipAddress: string
  location?: {
    country: string
    city: string
    lat: number
    lng: number
  }
  pageViews: number
  cartActions: number
  timeOnSite: number
  lastVisit: string
  interests: string[]
  score: number
  contactAttempts: number
}

export default function AnalyticsPage() {
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [timeRange, setTimeRange] = useState('7d')

  useEffect(() => {
    fetchAnalyticsData()
  }, [timeRange])

  const fetchAnalyticsData = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/admin/analytics?timeRange=${timeRange}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('adminToken')}`
        }
      })

      if (!response.ok) {
        throw new Error('Failed to fetch analytics data')
      }

      const data = await response.json()
      setAnalyticsData(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    if (hours > 0) {
      return `${hours}h ${minutes}m`
    }
    return `${minutes}m ${seconds % 60}s`
  }

  const formatPercentage = (value: number) => {
    return `${(value * 100).toFixed(1)}%`
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-heritage-cream to-white">
        <div className="container-max section-padding">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
              ))}
            </div>
            <div className="h-96 bg-gray-200 rounded-lg mb-8"></div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="h-64 bg-gray-200 rounded-lg"></div>
              <div className="h-64 bg-gray-200 rounded-lg"></div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-heritage-cream to-white">
        <div className="container-max section-padding">
          <div className="text-center py-12">
            <div className="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md mx-auto">
              <h2 className="text-red-800 font-semibold mb-2">Error Loading Analytics</h2>
              <p className="text-red-600 mb-4">{error}</p>
              <button
                onClick={fetchAnalyticsData}
                className="btn-primary rounded-lg"
              >
                Retry
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-heritage-cream to-white">
      <div className="container-max section-padding">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold heritage-gradient bg-clip-text text-transparent mb-2">
              Analytics Dashboard
            </h1>
            <p className="text-heritage-brown/70">
              Customer insights and business intelligence
            </p>
          </div>
          
          <div className="mt-4 sm:mt-0 flex items-center space-x-4">
            <Link href="/" className="text-blue-600 hover:text-blue-800 text-sm">
              ← Back to Website
            </Link>
            <select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              className="border border-heritage-burgundy/20 rounded-lg px-4 py-2 bg-white focus:ring-2 focus:ring-heritage-burgundy focus:border-transparent"
            >
              <option value="1d">Last 24 hours</option>
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
            </select>
          </div>
        </div>

        {/* Quick Access Menu */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Link href="/suppliers/auth" className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow p-6 group border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <Users className="w-8 h-8 text-blue-600 mb-3" />
                <h3 className="text-lg font-semibold text-gray-900">Supplier Network</h3>
                <p className="text-sm text-gray-600">Manage supplier partnerships</p>
              </div>
              <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-blue-600 transition-colors" />
            </div>
          </Link>

          <Link href="/admin/procurement" className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow p-6 group border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <Calculator className="w-8 h-8 text-green-600 mb-3" />
                <h3 className="text-lg font-semibold text-gray-900">Procurement Planning</h3>
                <p className="text-sm text-gray-600">Optimize supplier selection</p>
              </div>
              <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-green-600 transition-colors" />
            </div>
          </Link>

          <Link href="/admin/proforma-invoice" className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow p-6 group border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <FileText className="w-8 h-8 text-purple-600 mb-3" />
                <h3 className="text-lg font-semibold text-gray-900">Proforma Invoices</h3>
                <p className="text-sm text-gray-600">Generate export quotations</p>
              </div>
              <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-purple-600 transition-colors" />
            </div>
          </Link>

          <Link href="/suppliers/dashboard" className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow p-6 group border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <Package className="w-8 h-8 text-orange-600 mb-3" />
                <h3 className="text-lg font-semibold text-gray-900">Product Management</h3>
                <p className="text-sm text-gray-600">Supplier dashboard</p>
              </div>
              <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-orange-600 transition-colors" />
            </div>
          </Link>
        </div>

        {/* Time Range Filter */}
        <div className="mb-8">
          <div className="flex items-center gap-4">
            <label className="text-sm font-medium text-gray-700">
              Time Range:
            </label>
            <select 
              value={timeRange} 
              onChange={(e) => setTimeRange(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="1d">Last 24 Hours</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
              <option value="90d">Last 90 Days</option>
            </select>
          </div>
        </div>

        {analyticsData && (
          <>
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="bg-white rounded-lg shadow-luxury p-6 border border-heritage-burgundy/10">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-heritage-brown/70 text-sm font-medium">Total Sessions</p>
                    <p className="text-3xl font-bold text-heritage-burgundy">
                      {analyticsData.insights.totalSessions.toLocaleString()}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-heritage-burgundy/10 rounded-lg flex items-center justify-center">
                    <svg className="w-6 h-6 text-heritage-burgundy" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-luxury p-6 border border-heritage-burgundy/10">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-heritage-brown/70 text-sm font-medium">Unique Visitors</p>
                    <p className="text-3xl font-bold text-heritage-burgundy">
                      {analyticsData.insights.uniqueVisitors.toLocaleString()}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-accent-gold/10 rounded-lg flex items-center justify-center">
                    <svg className="w-6 h-6 text-accent-gold-dark" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-luxury p-6 border border-heritage-burgundy/10">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-heritage-brown/70 text-sm font-medium">Avg. Time on Site</p>
                    <p className="text-3xl font-bold text-heritage-burgundy">
                      {formatDuration(analyticsData.insights.avgTimeOnSite)}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-heritage-maroon/10 rounded-lg flex items-center justify-center">
                    <svg className="w-6 h-6 text-heritage-maroon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-luxury p-6 border border-heritage-burgundy/10">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-heritage-brown/70 text-sm font-medium">Conversion Rate</p>
                    <p className="text-3xl font-bold text-heritage-burgundy">
                      {formatPercentage(analyticsData.insights.conversionRate)}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                    </svg>
                  </div>
                </div>
              </div>
            </div>

            {/* Customer Map */}
            <div className="bg-white rounded-lg shadow-luxury p-6 border border-heritage-burgundy/10 mb-8">
              <h2 className="text-2xl font-bold text-heritage-burgundy mb-6">Global Customer Distribution</h2>
              <div className="h-96">
                {/* CustomerProfile carries a nested `location`; CustomerMap expects a
                    flat marker shape, so the projection happens here. Profiles without
                    geolocation cannot be plotted and are dropped. */}
                <CustomerMap
                  customers={analyticsData.customers
                    .filter((c) => c.location)
                    .map((c) => ({
                      name: c.location!.city || c.location!.country || 'Unknown',
                      location: [c.location!.city, c.location!.country].filter(Boolean).join(', '),
                      lat: c.location!.lat,
                      lng: c.location!.lng,
                      value: c.cartActions || c.pageViews || 0,
                    }))}
                />
              </div>
            </div>

            {/* Charts and Tables */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Top Pages */}
              <div className="bg-white rounded-lg shadow-luxury p-6 border border-heritage-burgundy/10">
                <h3 className="text-xl font-bold text-heritage-burgundy mb-4">Top Pages</h3>
                <div className="space-y-3">
                  {analyticsData.insights.topPages.map((page, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-heritage-cream/30 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-heritage-burgundy text-white rounded-full flex items-center justify-center text-sm font-bold">
                          {index + 1}
                        </div>
                        <span className="font-medium text-heritage-brown">{page.page}</span>
                      </div>
                      <span className="font-bold text-heritage-burgundy">{page.views.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Top Countries */}
              <div className="bg-white rounded-lg shadow-luxury p-6 border border-heritage-burgundy/10">
                <h3 className="text-xl font-bold text-heritage-burgundy mb-4">Top Countries</h3>
                <div className="space-y-3">
                  {analyticsData.insights.topCountries.map((country, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-heritage-cream/30 rounded-lg">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-accent-gold text-heritage-brown rounded-full flex items-center justify-center text-sm font-bold">
                          {index + 1}
                        </div>
                        <span className="font-medium text-heritage-brown">{country.country}</span>
                      </div>
                      <span className="font-bold text-heritage-burgundy">{country.visitors.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Additional Metrics */}
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-lg shadow-luxury p-6 border border-heritage-burgundy/10">
                <h3 className="text-xl font-bold text-heritage-burgundy mb-4">Cart Abandonment</h3>
                <div className="text-center">
                  <div className="text-4xl font-bold text-red-600 mb-2">
                    {formatPercentage(analyticsData.insights.cartAbandonmentRate)}
                  </div>
                  <p className="text-heritage-brown/70">of carts are abandoned</p>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-luxury p-6 border border-heritage-burgundy/10">
                <h3 className="text-xl font-bold text-heritage-burgundy mb-4">Recent Activity</h3>
                <div className="space-y-2">
                  {analyticsData.clickstream.slice(0, 5).map((event, index) => (
                    <div key={index} className="text-sm">
                      <span className="font-medium text-heritage-burgundy">{event.event}</span>
                      <span className="text-heritage-brown/70 ml-2">on {event.page}</span>
                      <div className="text-xs text-heritage-brown/50">
                        {new Date(event.timestamp).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
