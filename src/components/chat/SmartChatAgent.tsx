'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import ChatAgent from './ChatAgent'
import { useRouter } from 'next/navigation'

export default function SmartChatAgent() {
  const { user, isAdmin } = useAuth()
  const router = useRouter()
  const [chatActions, setChatActions] = useState<Record<string, any>>({})

  const handleChatAction = async (action: string, data?: any) => {
    console.log('Chat Action:', action, data)

    switch (action) {
      case 'search_products':
        if (data?.products) {
          setChatActions(prev => ({
            ...prev,
            searchResults: data.products
          }))
        }
        break

      case 'show_categories':
        router.push('/products')
        break

      case 'start_quote_form':
        router.push('/contact?type=quote')
        break

      case 'show_contact_info':
        router.push('/contact')
        break

      case 'start_checkout':
        router.push('/products')
        break

      case 'show_upload_guide':
        if (isAdmin) {
          router.push('/admin')
        }
        break

      case 'create_excel_template':
        if (isAdmin) {
          try {
            const response = await fetch('/api/chat/actions', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ 
                action: 'generate_excel_template',
                data: { templateType: data?.templateType || 'all' }
              })
            })

            if (response.ok) {
              const blob = await response.blob()
              const url = window.URL.createObjectURL(blob)
              const a = document.createElement('a')
              a.href = url
              a.download = `product_template_${data?.templateType || 'all'}.xlsx`
              document.body.appendChild(a)
              a.click()
              window.URL.revokeObjectURL(url)
              document.body.removeChild(a)
            }
          } catch (error) {
            console.error('Failed to generate Excel template:', error)
          }
        }
        break

      case 'fetch_requests':
        if (isAdmin) {
          try {
            const response = await fetch('/api/chat/actions', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ 
                action: 'get_customer_requests',
                data: { filter: data?.filter || 'all' }
              })
            })

            const result = await response.json()
            if (result.success) {
              setChatActions(prev => ({
                ...prev,
                customerRequests: result.requests
              }))
            }
          } catch (error) {
            console.error('Failed to fetch requests:', error)
          }
        }
        break

      case 'load_analytics':
        if (isAdmin) {
          router.push('/admin/analytics')
        }
        break

      case 'generate_report':
        if (isAdmin) {
          // Could export analytics data or navigate to reports
          router.push('/admin/analytics')
        }
        break

      case 'show_admin_guide':
        if (isAdmin) {
          // Could show an admin help modal or navigate to help page
          console.log('Show admin guide')
        }
        break

      default:
        console.log('Unhandled action:', action)
    }
  }

  return (
    <ChatAgent 
      userType={isAdmin ? 'admin' : 'client'}
      onActionClick={handleChatAction}
    />
  )
}
