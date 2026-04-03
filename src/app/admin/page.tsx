'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import AdminNavigation from '@/components/admin/AdminNavigation'
import NotificationCenter from '@/components/admin/NotificationCenter'
import { 
  BarChart3, Package, Users, FileText, TrendingUp, 
  Calculator, ShoppingCart, Clock, CheckCircle,
  AlertTriangle, DollarSign, Globe, Target,
  ArrowRight, Plus, Eye, Settings, Download,
  Zap, MapPin, Filter, Bell
} from 'lucide-react'

interface DashboardStats {
  totalProducts: number
  newProducts: number
  supplierCount: number
  pendingApprovals: number
  activePlans: number
  completedOrders: number
  totalRevenue: number
  avgMargin: number
}

interface RecentActivity {
  id: string
  type: 'product_upload' | 'plan_created' | 'order_completed' | 'supplier_verified'
  message: string
  timestamp: string
  status: 'success' | 'pending' | 'warning'
}

interface TopProduct {
  id: string
  name: string
  category: string
  supplier: string
  orders: number
  revenue: number
  margin: number
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalProducts: 0,
    newProducts: 0,
    supplierCount: 0,
    pendingApprovals: 0,
    activePlans: 0,
    completedOrders: 0,
    totalRevenue: 0,
    avgMargin: 0
  })

  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([])
  const [topProducts, setTopProducts] = useState<TopProduct[]>([])
  const [showNotifications, setShowNotifications] = useState(false)
  const [unreadNotifications, setUnreadNotifications] = useState(3)

  // Mock data - replace with real API calls
  useEffect(() => {
    setStats({
      totalProducts: 127,
      newProducts: 8,
      supplierCount: 15,
      pendingApprovals: 3,
      activePlans: 5,
      completedOrders: 23,
      totalRevenue: 2450000,
      avgMargin: 23.5
    })

    setRecentActivity([
      {
        id: '1',
        type: 'product_upload',
        message: 'Gujarat Textiles uploaded 10 new products',
        timestamp: '2 hours ago',
        status: 'success'
      },
      {
        id: '2',
        type: 'plan_created',
        message: 'New procurement plan created for US client order',
        timestamp: '4 hours ago',
        status: 'pending'
      },
      {
        id: '3',
        type: 'order_completed',
        message: 'Order #ORD-2024-001 shipped successfully',
        timestamp: '6 hours ago',
        status: 'success'
      },
      {
        id: '4',
        type: 'supplier_verified',
        message: 'Kerala Spices Co. verification completed',
        timestamp: '1 day ago',
        status: 'success'
      }
    ])

    setTopProducts([
      {
        id: '1',
        name: 'Cotton Fabric',
        category: 'Textiles',
        supplier: 'Gujarat Textiles',
        orders: 45,
        revenue: 325000,
        margin: 25
      },
      {
        id: '2',
        name: 'Turmeric Powder',
        category: 'Spices',
        supplier: 'Kerala Spices Co.',
        orders: 38,
        revenue: 180000,
        margin: 28
      }
    ])
  }, [])

  const quickActions = [
    {
      title: 'Review Quote Requests',
      description: `${stats.pendingApprovals} new quotes need response`,
      href: '/admin/quotes',
      icon: FileText,
      color: 'bg-orange-500',
      urgent: stats.pendingApprovals > 0
    },
    {
      title: 'Review New Orders',
      description: `${stats.newProducts} new orders need planning`,
      href: '/admin/orders',
      icon: ShoppingCart,
      color: 'bg-red-500',
      urgent: stats.newProducts > 0
    },
    {
      title: 'Create Procurement Plan',
      description: 'Plan procurement for new client orders',
      href: '/admin/procurement',
      icon: Calculator,
      color: 'bg-blue-500',
      urgent: false
    },
    {
      title: 'Review New Products',
      description: `${stats.newProducts} products need approval`,
      href: '/admin/products',
      icon: Package,
      color: 'bg-green-500',
      urgent: stats.newProducts > 0
    },
    {
      title: 'Generate Proforma Invoice',
      description: 'Create invoices for approved plans',
      href: '/admin/proforma-invoice',
      icon: FileText,
      color: 'bg-purple-500',
      urgent: false
    },
    {
      title: 'BCG Product Strategy',
      description: 'Classify products & apply growth strategies',
      href: '/admin/bcg',
      icon: Target,
      color: 'bg-emerald-600',
      urgent: false
    },
    {
      title: 'View Analytics',
      description: 'Performance insights and reports',
      href: '/admin/analytics',
      icon: BarChart3,
      color: 'bg-indigo-500',
      urgent: false
    }
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="container-max">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center py-4 sm:py-6 gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Admin Dashboard</h1>
              <p className="text-sm sm:text-base text-gray-600">Manage suppliers, products, and procurement planning</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-4">
              {/* Notification Bell */}
              <button
                onClick={() => setShowNotifications(true)}
                className="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <Bell className="w-5 h-5" />
                {unreadNotifications > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    {unreadNotifications}
                  </span>
                )}
              </button>
              
              <Link 
                href="/admin/procurement" 
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center justify-center space-x-2 text-sm sm:text-base"
              >
                <Plus className="w-4 h-4" />
                <span>New Plan</span>
              </Link>
              <Link href="/" className="text-blue-600 hover:text-blue-800 text-sm sm:text-base">
                ← Back to Website
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Admin Navigation */}
      <AdminNavigation />

      <div className="container-max py-4 sm:py-8">
        {/* Stats Grid */}
        <div className="grid-responsive-4 mb-6 sm:mb-8">
          <div className="bg-white rounded-lg shadow p-4 sm:p-6">
            <div className="flex items-center">
              <Package className="w-8 h-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm text-gray-600">Total Products</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalProducts}</p>
                {stats.newProducts > 0 && (
                  <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded-full">
                    +{stats.newProducts} new
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-4 sm:p-6">
            <div className="flex items-center">
              <Users className="w-8 h-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm text-gray-600">Active Suppliers</p>
                <p className="text-2xl font-bold text-gray-900">{stats.supplierCount}</p>
                {stats.pendingApprovals > 0 && (
                  <span className="text-xs text-orange-600 bg-orange-100 px-2 py-1 rounded-full">
                    {stats.pendingApprovals} pending
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-4 sm:p-6">
            <div className="flex items-center">
              <Calculator className="w-8 h-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm text-gray-600">Active Plans</p>
                <p className="text-2xl font-bold text-gray-900">{stats.activePlans}</p>
                <span className="text-xs text-blue-600">
                  {stats.completedOrders} completed
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-4 sm:p-6">
            <div className="flex items-center">
              <DollarSign className="w-8 h-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm text-gray-600">Total Revenue</p>
                <p className="text-2xl font-bold text-gray-900">₹{(stats.totalRevenue / 100000).toFixed(1)}L</p>
                <span className="text-xs text-green-600">
                  {stats.avgMargin}% avg margin
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
          {/* Quick Actions */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-lg shadow">
              <div className="p-4 sm:p-6 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">Quick Actions</h3>
                <p className="text-sm text-gray-600">Manage your export planning workflow</p>
              </div>
              <div className="p-4 sm:p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {quickActions.map((action) => {
                    const Icon = action.icon
                    return (
                      <Link
                        key={action.title}
                        href={action.href}
                        className="group relative bg-gray-50 hover:bg-gray-100 rounded-lg p-4 transition-colors"
                      >
                        {action.urgent && (
                          <div className="absolute top-2 right-2">
                            <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                          </div>
                        )}
                        <div className="flex items-start space-x-3">
                          <div className={`${action.color} p-2 rounded-lg text-white flex-shrink-0`}>
                            <Icon className="w-5 h-5" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-medium text-gray-900 group-hover:text-blue-600">
                              {action.title}
                            </h4>
                            <p className="text-xs text-gray-500 mt-1">{action.description}</p>
                          </div>
                          <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-blue-600 transition-colors" />
                        </div>
                      </Link>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Top Products */}
            <div className="bg-white rounded-lg shadow">
              <div className="p-4 sm:p-6 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">Top Performing Products</h3>
              </div>
              <div className="p-4 sm:p-6">
                <div className="space-y-4">
                  {topProducts.map((product) => (
                    <div key={product.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">{product.name}</h4>
                        <p className="text-sm text-gray-500">{product.category} • {product.supplier}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-gray-900">{product.orders} orders</p>
                        <p className="text-xs text-green-600">₹{(product.revenue / 1000).toFixed(0)}K • {product.margin}% margin</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow">
              <div className="p-4 sm:p-6 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">Recent Activity</h3>
              </div>
              <div className="p-4 sm:p-6">
                <div className="space-y-4">
                  {recentActivity.map((activity) => (
                    <div key={activity.id} className="flex items-start space-x-3">
                      <div className={`flex-shrink-0 w-2 h-2 rounded-full mt-2 ${
                        activity.status === 'success' ? 'bg-green-500' :
                        activity.status === 'pending' ? 'bg-yellow-500' : 'bg-red-500'
                      }`}></div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-900">{activity.message}</p>
                        <p className="text-xs text-gray-500">{activity.timestamp}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Planning Workflow */}
            <div className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-lg shadow text-white p-4 sm:p-6">
              <h3 className="text-lg font-semibold mb-3">Planning Workflow</h3>
              <div className="space-y-3 text-sm">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4" />
                  <span>Suppliers upload products</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4" />
                  <span>Admin reviews & approves</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4" />
                  <span>Create procurement plans</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4" />
                  <span>Generate proforma invoices</span>
                </div>
              </div>
              <Link 
                href="/admin/procurement" 
                className="inline-block mt-4 bg-white text-blue-600 px-4 py-2 rounded-lg hover:bg-gray-100 transition-colors text-sm font-medium"
              >
                Start Planning →
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Notification Center */}
      <NotificationCenter 
        isOpen={showNotifications} 
        onClose={() => setShowNotifications(false)} 
      />
    </div>
  )
}
