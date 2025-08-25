'use client'

import { useState, useEffect } from 'react'
import { Bell, Package, CheckCircle, Clock, X, Eye, AlertTriangle } from 'lucide-react'

interface Notification {
  id: string
  type: 'product_upload' | 'order_received' | 'supplier_verified' | 'payment_received' | 'quote_request'
  title: string
  message: string
  timestamp: string
  isRead: boolean
  actionUrl?: string
  productId?: string
  supplierId?: string
  quoteId?: string
  data?: any
}

interface NotificationCenterProps {
  isOpen: boolean
  onClose: () => void
}

export default function NotificationCenter({ isOpen, onClose }: NotificationCenterProps) {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (isOpen) {
      loadNotifications()
    }
  }, [isOpen])

  const loadNotifications = async () => {
    try {
      // Mock data - replace with actual API call
      const mockNotifications: Notification[] = [
        {
          id: 'n1',
          type: 'quote_request',
          title: 'New Quote Request',
          message: 'John Smith from Global Textiles LLC requested quote for 2 products',
          timestamp: '2025-01-16T11:30:00Z',
          isRead: false,
          actionUrl: '/admin/quotes?filter=pending&id=QT-1737017600-ABC123',
          quoteId: 'QT-1737017600-ABC123',
          data: {
            clientName: 'John Smith',
            clientCompany: 'Global Textiles LLC',
            clientCountry: 'United States',
            productCount: 2,
            estimatedValue: 310500,
            urgency: 'urgent'
          }
        },
        {
          id: 'n2',
          type: 'product_upload',
          title: 'New Products Uploaded',
          message: 'Gujarat Textiles uploaded 5 new products requiring approval',
          timestamp: '2025-01-16T10:30:00Z',
          isRead: false,
          actionUrl: '/admin/products?filter=pending&supplier=gujarat-textiles',
          supplierId: 'gujarat-textiles',
          data: {
            supplierName: 'Gujarat Textiles',
            productCount: 5,
            products: [
              { name: 'Cotton Fabric Premium', price: 450, category: 'Textiles' },
              { name: 'Silk Blend Fabric', price: 680, category: 'Textiles' }
            ]
          }
        },
        {
          id: 'n3',
          type: 'product_upload',
          title: 'Product Upload - Kerala Spices',
          message: 'Kerala Spices Co. uploaded 3 spice products for review',
          timestamp: '2025-01-16T09:15:00Z',
          isRead: false,
          actionUrl: '/admin/products?filter=pending&supplier=kerala-spices',
          supplierId: 'kerala-spices',
          data: {
            supplierName: 'Kerala Spices Co.',
            productCount: 3,
            products: [
              { name: 'Organic Turmeric Powder', price: 280, category: 'Spices' },
              { name: 'Black Pepper Whole', price: 650, category: 'Spices' }
            ]
          }
        },
        {
          id: 'n4',
          type: 'order_received',
          title: 'New Export Order',
          message: 'Global Textiles LLC placed order worth ₹3.85L',
          timestamp: '2025-01-16T08:45:00Z',
          isRead: true,
          actionUrl: '/admin/orders?id=KE-1737017500-ABC123'
        },
        {
          id: 'n5',
          type: 'supplier_verified',
          title: 'Supplier Verification',
          message: 'Silk Weavers Ltd verification completed successfully',
          timestamp: '2025-01-15T16:20:00Z',
          isRead: true,
          actionUrl: '/admin/suppliers?id=silk-weavers'
        }
      ]
      
      setNotifications(mockNotifications)
    } catch (error) {
      console.error('Failed to load notifications:', error)
    } finally {
      setLoading(false)
    }
  }

  const markAsRead = async (notificationId: string) => {
    try {
      setNotifications(prev => 
        prev.map(n => n.id === notificationId ? { ...n, isRead: true } : n)
      )
      
      // API call to mark as read
      await fetch(`/api/admin/notifications/${notificationId}/read`, {
        method: 'POST'
      })
    } catch (error) {
      console.error('Failed to mark as read:', error)
    }
  }

  const handleNotificationClick = (notification: Notification) => {
    markAsRead(notification.id)
    if (notification.actionUrl) {
      window.location.href = notification.actionUrl
    }
    onClose()
  }

  const getNotificationIcon = (type: Notification['type']) => {
    switch (type) {
      case 'product_upload':
        return <Package className="w-5 h-5 text-blue-600" />
      case 'order_received':
        return <CheckCircle className="w-5 h-5 text-green-600" />
      case 'supplier_verified':
        return <CheckCircle className="w-5 h-5 text-purple-600" />
      default:
        return <Bell className="w-5 h-5 text-gray-600" />
    }
  }

  const unreadCount = notifications.filter(n => !n.isRead).length

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black bg-opacity-50" onClick={onClose} />
      
      {/* Notification Panel */}
      <div className="absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-white">
            <div className="flex items-center space-x-2">
              <Bell className="w-5 h-5 text-gray-600" />
              <h2 className="text-lg font-semibold text-gray-900">Notifications</h2>
              {unreadCount > 0 && (
                <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                  {unreadCount}
                </span>
              )}
            </div>
            <button
              onClick={onClose}
              className="p-1 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          {/* Notifications List */}
          <div className="flex-1 overflow-y-auto">
            {loading ? (
              <div className="p-8 text-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-600">Loading notifications...</p>
              </div>
            ) : notifications.length === 0 ? (
              <div className="p-8 text-center">
                <Bell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No notifications</h3>
                <p className="text-gray-500">You're all caught up!</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-200">
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    onClick={() => handleNotificationClick(notification)}
                    className={`p-4 cursor-pointer hover:bg-gray-50 transition-colors ${
                      !notification.isRead ? 'bg-blue-50 border-l-4 border-l-blue-500' : ''
                    }`}
                  >
                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0 mt-1">
                        {getNotificationIcon(notification.type)}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <h4 className={`text-sm font-medium ${
                            !notification.isRead ? 'text-gray-900' : 'text-gray-700'
                          }`}>
                            {notification.title}
                          </h4>
                          {!notification.isRead && (
                            <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0"></div>
                          )}
                        </div>
                        
                        <p className="text-sm text-gray-600 mt-1">
                          {notification.message}
                        </p>
                        
                        <p className="text-xs text-gray-500 mt-2">
                          {new Date(notification.timestamp).toLocaleString()}
                        </p>

                        {/* Product Preview for product uploads */}
                        {notification.type === 'product_upload' && notification.data && (
                          <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-xs font-medium text-gray-700">
                                {notification.data.supplierName}
                              </span>
                              <span className="text-xs text-gray-500">
                                {notification.data.productCount} products
                              </span>
                            </div>
                            <div className="space-y-1">
                              {notification.data.products?.slice(0, 2).map((product: any, index: number) => (
                                <div key={index} className="flex justify-between text-xs">
                                  <span className="text-gray-600 truncate">{product.name}</span>
                                  <span className="text-gray-500">₹{product.price}</span>
                                </div>
                              ))}
                              {notification.data.productCount > 2 && (
                                <div className="text-xs text-gray-500">
                                  +{notification.data.productCount - 2} more products
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer Actions */}
          {notifications.length > 0 && (
            <div className="p-4 border-t border-gray-200 bg-gray-50">
              <button
                onClick={() => {
                  notifications.forEach(n => {
                    if (!n.isRead) markAsRead(n.id)
                  })
                }}
                className="w-full text-sm text-blue-600 hover:text-blue-800 font-medium"
              >
                Mark all as read
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
