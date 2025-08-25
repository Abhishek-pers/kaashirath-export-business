import { NextRequest, NextResponse } from 'next/server'

// In-memory storage for notifications (replace with database in production)
let notifications: any[] = [
  {
    id: 'n1',
    type: 'quote_request',
    title: 'New Quote Request',
    message: 'John Smith from Global Textiles LLC requested quote for 2 products',
    timestamp: new Date().toISOString(),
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
    timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(), // 30 minutes ago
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
  }
]

export async function GET() {
  try {
    // Return all notifications, sorted by timestamp (newest first)
    const sortedNotifications = notifications.sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    )
    
    return NextResponse.json({
      success: true,
      notifications: sortedNotifications,
      unreadCount: notifications.filter(n => !n.isRead).length
    })
  } catch (error) {
    console.error('Error fetching notifications:', error)
    return NextResponse.json(
      { error: 'Failed to fetch notifications' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    const newNotification = {
      id: `n${Date.now()}`,
      type: body.type || 'general',
      title: body.title || 'New Notification',
      message: body.message || '',
      timestamp: new Date().toISOString(),
      isRead: false,
      actionUrl: body.actionUrl || '',
      data: body.data || {}
    }
    
    // Add to notifications array
    notifications.unshift(newNotification)
    
    // Keep only last 50 notifications
    if (notifications.length > 50) {
      notifications = notifications.slice(0, 50)
    }
    
    console.log('New notification created:', newNotification)
    
    return NextResponse.json({
      success: true,
      notification: newNotification,
      message: 'Notification created successfully'
    })
  } catch (error) {
    console.error('Error creating notification:', error)
    return NextResponse.json(
      { error: 'Failed to create notification' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json()
    const { notificationId, action } = body
    
    if (action === 'mark_read') {
      const notification = notifications.find(n => n.id === notificationId)
      if (notification) {
        notification.isRead = true
        return NextResponse.json({
          success: true,
          message: 'Notification marked as read'
        })
      }
    }
    
    if (action === 'mark_all_read') {
      notifications.forEach(n => n.isRead = true)
      return NextResponse.json({
        success: true,
        message: 'All notifications marked as read'
      })
    }
    
    return NextResponse.json(
      { error: 'Invalid action or notification not found' },
      { status: 400 }
    )
  } catch (error) {
    console.error('Error updating notification:', error)
    return NextResponse.json(
      { error: 'Failed to update notification' },
      { status: 500 }
    )
  }
}
