'use client'

import { useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { usePathname } from 'next/navigation'

// Generate session ID for anonymous users
const getSessionId = () => {
  if (typeof window === 'undefined') return 'server-side'
  
  let sessionId = sessionStorage.getItem('kaashirath-session-id')
  if (!sessionId) {
    sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    sessionStorage.setItem('kaashirath-session-id', sessionId)
  }
  return sessionId
}

const trackEvent = async (event: string, page: string, data?: any) => {
  try {
    await fetch('/api/analytics/track', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Session-Id': getSessionId()
      },
      body: JSON.stringify({
        event,
        page,
        data,
        timestamp: new Date().toISOString()
      })
    })
  } catch (error) {
    console.error('Tracking failed:', error)
  }
}

export function useTracking() {
  const { user } = useAuth()
  const pathname = usePathname()

  // Track page views
  useEffect(() => {
    trackEvent('page_view', pathname)
  }, [pathname])

  // Track user login/logout
  useEffect(() => {
    if (user) {
      trackEvent('user_login', pathname, { userRole: user.role })
    }
  }, [user, pathname])

  return {
    trackEvent: (event: string, data?: any) => trackEvent(event, pathname, data),
    trackProductView: (productId: string, productName: string, category: string) => 
      trackEvent('product_view', pathname, { productId, productName, category }),
    trackAddToCart: (productId: string, productName: string, quantity: number, price: number) =>
      trackEvent('add_to_cart', pathname, { productId, productName, quantity, price }),
    trackSearch: (searchTerm: string, resultsCount: number) =>
      trackEvent('search', pathname, { searchTerm, resultsCount }),
    trackCheckoutStart: (cartTotal: number, itemCount: number) =>
      trackEvent('checkout_start', pathname, { cartTotal, itemCount }),
    trackOrderPlaced: (orderId: string, orderTotal: number, itemCount: number) =>
      trackEvent('order_placed', pathname, { orderId, orderTotal, itemCount }),
    trackDownload: (fileName: string, fileType: string) =>
      trackEvent('file_download', pathname, { fileName, fileType }),
    trackContactForm: (formType: string) =>
      trackEvent('contact_form_submit', pathname, { formType }),
    trackEmailClick: (emailAddress: string) =>
      trackEvent('email_click', pathname, { emailAddress }),
    trackPhoneClick: (phoneNumber: string) =>
      trackEvent('phone_click', pathname, { phoneNumber })
  }
}
