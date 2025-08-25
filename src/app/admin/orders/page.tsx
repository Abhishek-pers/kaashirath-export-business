'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { 
  Package, Clock, CheckCircle, AlertTriangle, 
  FileText, Calculator, Users, MapPin, 
  Calendar, DollarSign, ArrowRight, Eye,
  Settings, Download, Zap
} from 'lucide-react'

interface OrderItem {
  productId: string
  productName: string
  category: string
  quantity: number
  unitPrice: number
  totalPrice: number
  supplier?: string
}

interface Order {
  id: string
  orderId: string
  clientName: string
  clientEmail: string
  clientCountry: string
  status: 'new' | 'planning' | 'sourcing' | 'confirmed' | 'shipped' | 'delivered'
  items: OrderItem[]
  subtotal: number
  estimatedShipping: number
  total: number
  createdAt: string
  urgency: 'standard' | 'urgent' | 'rush'
  expectedDelivery?: string
  specialRequirements?: string
  assignedPlanner?: string
  planningStatus?: 'pending' | 'in_progress' | 'completed'
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([])
  const [filterStatus, setFilterStatus] = useState<'all' | Order['status']>('new')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadOrders()
  }, [])

  const loadOrders = async () => {
    try {
      // Mock data - replace with actual API call
      const mockOrders: Order[] = [
        {
          id: '1',
          orderId: 'KE-1737017500-ABC123',
          clientName: 'Global Textiles LLC',
          clientEmail: 'orders@globaltextiles.com',
          clientCountry: 'United States',
          status: 'new',
          items: [
            {
              productId: 'p1',
              productName: 'Cotton Fabric Premium',
              category: 'Textiles',
              quantity: 500,
              unitPrice: 450,
              totalPrice: 225000,
              supplier: 'Gujarat Textiles'
            },
            {
              productId: 'p2',
              productName: 'Silk Sarees Traditional',
              category: 'Textiles',
              quantity: 50,
              unitPrice: 2500,
              totalPrice: 125000
            }
          ],
          subtotal: 350000,
          estimatedShipping: 35000,
          total: 385000,
          createdAt: '2025-01-16T10:30:00Z',
          urgency: 'urgent',
          expectedDelivery: '2025-02-15',
          specialRequirements: 'Organic certification required, custom packaging'
        },
        {
          id: '2',
          orderId: 'KE-1737017400-DEF456',
          clientName: 'European Spice Co.',
          clientEmail: 'procurement@eurospice.com',
          clientCountry: 'Germany',
          status: 'planning',
          items: [
            {
              productId: 'p3',
              productName: 'Organic Turmeric Powder',
              category: 'Spices',
              quantity: 1000,
              unitPrice: 280,
              totalPrice: 280000,
              supplier: 'Kerala Spices Co.'
            }
          ],
          subtotal: 280000,
          estimatedShipping: 28000,
          total: 308000,
          createdAt: '2025-01-15T14:20:00Z',
          urgency: 'standard',
          assignedPlanner: 'Admin User',
          planningStatus: 'in_progress'
        }
      ]
      
      setOrders(mockOrders)
    } catch (error) {
      console.error('Failed to load orders:', error)
    } finally {
      setLoading(false)
    }
  }

  const startPlanning = async (orderId: string) => {
    try {
      // Update order status to planning
      setOrders(prev => prev.map(order => 
        order.id === orderId 
          ? { ...order, status: 'planning', assignedPlanner: 'Admin User', planningStatus: 'in_progress' }
          : order
      ))

      // Navigate to procurement planning
      window.location.href = `/admin/procurement?orderId=${orderId}`
    } catch (error) {
      console.error('Failed to start planning:', error)
    }
  }

  const getStatusColor = (status: Order['status']) => {
    switch (status) {
      case 'new': return 'bg-blue-100 text-blue-800'
      case 'planning': return 'bg-yellow-100 text-yellow-800'
      case 'sourcing': return 'bg-purple-100 text-purple-800'
      case 'confirmed': return 'bg-green-100 text-green-800'
      case 'shipped': return 'bg-indigo-100 text-indigo-800'
      case 'delivered': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getUrgencyColor = (urgency: Order['urgency']) => {
    switch (urgency) {
      case 'rush': return 'bg-red-100 text-red-800'
      case 'urgent': return 'bg-orange-100 text-orange-800'
      case 'standard': return 'bg-green-100 text-green-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const filteredOrders = orders.filter(order => 
    filterStatus === 'all' || order.status === filterStatus
  )

  const statusOptions: Array<{value: 'all' | Order['status'], label: string, count?: number}> = [
    { value: 'all', label: 'All Orders', count: orders.length },
    { value: 'new', label: 'New Orders', count: orders.filter(o => o.status === 'new').length },
    { value: 'planning', label: 'In Planning', count: orders.filter(o => o.status === 'planning').length },
    { value: 'sourcing', label: 'Sourcing', count: orders.filter(o => o.status === 'sourcing').length },
    { value: 'confirmed', label: 'Confirmed', count: orders.filter(o => o.status === 'confirmed').length },
    { value: 'shipped', label: 'Shipped', count: orders.filter(o => o.status === 'shipped').length },
    { value: 'delivered', label: 'Delivered', count: orders.filter(o => o.status === 'delivered').length }
  ]

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading orders...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="container-max">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center py-4 sm:py-6 gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Order Management</h1>
              <p className="text-sm sm:text-base text-gray-600">
                Plan and manage client orders from quote to delivery
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-4">
              <Link 
                href="/admin/procurement" 
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center justify-center space-x-2 text-sm sm:text-base"
              >
                <Calculator className="w-4 h-4" />
                <span>New Plan</span>
              </Link>
              <Link href="/admin" className="text-blue-600 hover:text-blue-800 text-sm sm:text-base">
                ← Back to Dashboard
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="container-max py-4 sm:py-8">
        {/* Status Filter */}
        <div className="bg-white rounded-lg shadow mb-6 p-4 sm:p-6">
          <div className="flex flex-wrap gap-2">
            {statusOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => setFilterStatus(option.value)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filterStatus === option.value
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {option.label}
                {option.count !== undefined && option.count > 0 && (
                  <span className={`ml-2 px-2 py-1 rounded-full text-xs ${
                    filterStatus === option.value
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-200 text-gray-600'
                  }`}>
                    {option.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Orders List */}
        <div className="space-y-4">
          {filteredOrders.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-8 text-center">
              <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No orders found</h3>
              <p className="text-gray-500">
                {filterStatus === 'all' ? 'No orders available' : `No ${filterStatus} orders`}
              </p>
            </div>
          ) : (
            filteredOrders.map((order) => (
              <div key={order.id} className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow">
                <div className="p-4 sm:p-6">
                  <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                    {/* Order Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">
                            Order {order.orderId}
                          </h3>
                          <p className="text-sm text-gray-600">
                            {order.clientName} • {order.clientCountry}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-2 mt-2 sm:mt-0">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                          </span>
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${getUrgencyColor(order.urgency)}`}>
                            {order.urgency.charAt(0).toUpperCase() + order.urgency.slice(1)}
                          </span>
                        </div>
                      </div>

                      {/* Order Details */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm mb-4">
                        <div>
                          <span className="text-gray-500">Total Value:</span>
                          <div className="font-medium">₹{order.total.toLocaleString()}</div>
                        </div>
                        <div>
                          <span className="text-gray-500">Items:</span>
                          <div className="font-medium">{order.items.length} products</div>
                        </div>
                        <div>
                          <span className="text-gray-500">Order Date:</span>
                          <div className="font-medium">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                        <div>
                          <span className="text-gray-500">Expected Delivery:</span>
                          <div className="font-medium">
                            {order.expectedDelivery ? new Date(order.expectedDelivery).toLocaleDateString() : 'TBD'}
                          </div>
                        </div>
                      </div>

                      {/* Items Summary */}
                      <div className="bg-gray-50 rounded-lg p-3 mb-4">
                        <h4 className="font-medium text-gray-900 mb-2">Order Items:</h4>
                        <div className="space-y-1">
                          {order.items.map((item, index) => (
                            <div key={index} className="flex justify-between text-sm">
                              <span className="text-gray-600">
                                {item.productName} ({item.quantity} {item.productName.includes('meter') ? 'meters' : 'units'})
                              </span>
                              <span className="font-medium">₹{item.totalPrice.toLocaleString()}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Special Requirements */}
                      {order.specialRequirements && (
                        <div className="mb-4">
                          <h4 className="font-medium text-gray-900 mb-1">Special Requirements:</h4>
                          <p className="text-sm text-gray-600">{order.specialRequirements}</p>
                        </div>
                      )}

                      {/* Planning Status */}
                      {order.status === 'planning' && order.planningStatus && (
                        <div className="mb-4 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                          <div className="flex items-center space-x-2">
                            <Clock className="w-4 h-4 text-yellow-600" />
                            <span className="text-sm font-medium text-yellow-800">
                              Planning Status: {order.planningStatus.replace('_', ' ').toUpperCase()}
                            </span>
                          </div>
                          {order.assignedPlanner && (
                            <p className="text-xs text-yellow-700 mt-1">
                              Assigned to: {order.assignedPlanner}
                            </p>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col gap-2 lg:w-40">
                      {order.status === 'new' && (
                        <button
                          onClick={() => startPlanning(order.id)}
                          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center justify-center space-x-2 text-sm"
                        >
                          <Calculator className="w-4 h-4" />
                          <span>Start Planning</span>
                        </button>
                      )}
                      
                      {order.status === 'planning' && (
                        <Link
                          href={`/admin/procurement?orderId=${order.id}`}
                          className="bg-yellow-600 text-white px-4 py-2 rounded-lg hover:bg-yellow-700 flex items-center justify-center space-x-2 text-sm"
                        >
                          <Settings className="w-4 h-4" />
                          <span>Continue Planning</span>
                        </Link>
                      )}

                      <button className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 flex items-center justify-center space-x-2 text-sm">
                        <Eye className="w-4 h-4" />
                        <span>View Details</span>
                      </button>

                      {(order.status === 'confirmed' || order.status === 'shipped') && (
                        <button className="bg-green-100 text-green-700 px-4 py-2 rounded-lg hover:bg-green-200 flex items-center justify-center space-x-2 text-sm">
                          <Download className="w-4 h-4" />
                          <span>Download Invoice</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
