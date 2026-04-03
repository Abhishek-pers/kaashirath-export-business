'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { 
  BarChart3, Package, Users, FileText, Calculator,
  TrendingUp, CheckCircle, Clock, ArrowRight, Settings
} from 'lucide-react'

interface NavigationItem {
  id: string
  label: string
  href: string
  icon: any
  description: string
  isComplete?: boolean
  isPending?: boolean
}

export default function AdminNavigation() {
  const pathname = usePathname()

  const navigationItems: NavigationItem[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      href: '/admin',
      icon: BarChart3,
      description: 'Overview and quick actions',
      isComplete: true
    },
    {
      id: 'orders',
      label: 'Order Management', 
      href: '/admin/orders',
      icon: Package,
      description: 'Review and plan client orders',
      isPending: true
    },
    {
      id: 'products',
      label: 'Product Management',
      href: '/admin/products',
      icon: Package,
      description: 'Review uploaded products',
      isPending: true
    },
    {
      id: 'procurement',
      label: 'Procurement Planning',
      href: '/admin/procurement',
      icon: Calculator,
      description: 'Create procurement plans',
      isComplete: false
    },
    {
      id: 'proforma',
      label: 'Proforma Invoice',
      href: '/admin/proforma-invoice',
      icon: FileText,
      description: 'Generate invoices',
      isComplete: false
    },
    {
      id: 'bcg',
      label: 'BCG Strategy',
      href: '/admin/bcg',
      icon: TrendingUp,
      description: 'BCG Matrix — classify products & apply growth strategies',
      isComplete: true
    },
    {
      id: 'analytics',
      label: 'Analytics',
      href: '/admin/analytics',
      icon: TrendingUp,
      description: 'Performance insights',
      isComplete: true
    }
  ]

  return (
    <div className="bg-white border-b border-gray-200 sticky top-16 sm:top-20 z-40">
      <div className="container-max">
        <div className="flex items-center justify-between py-3 sm:py-4">
          {/* Navigation Items */}
          <div className="flex items-center space-x-1 sm:space-x-4 overflow-x-auto">
            {navigationItems.map((item, index) => {
              const Icon = item.icon
              const isActive = pathname === item.href
              const isAccessible = index === 0 || navigationItems[index - 1]?.isComplete
              
              return (
                <div key={item.id} className="flex items-center flex-shrink-0">
                  <Link
                    href={item.href}
                    className={`flex items-center space-x-2 px-3 sm:px-4 py-2 rounded-lg transition-colors text-sm sm:text-base ${
                      isActive
                        ? 'bg-blue-100 text-blue-700 border border-blue-200'
                        : isAccessible
                        ? 'text-gray-700 hover:bg-gray-100'
                        : 'text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    <div className="relative">
                      <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
                      {item.isComplete && (
                        <CheckCircle className="absolute -top-1 -right-1 w-3 h-3 text-green-500 bg-white rounded-full" />
                      )}
                      {item.isPending && (
                        <Clock className="absolute -top-1 -right-1 w-3 h-3 text-orange-500 bg-white rounded-full" />
                      )}
                    </div>
                    <span className="hidden sm:block">{item.label}</span>
                  </Link>
                  
                  {index < navigationItems.length - 1 && (
                    <ArrowRight className="w-4 h-4 text-gray-300 mx-1 sm:mx-2 flex-shrink-0" />
                  )}
                </div>
              )
            })}
          </div>

          {/* Settings */}
          <Link
            href="/admin/settings"
            className="p-2 text-gray-500 hover:text-gray-700 transition-colors"
            title="Admin Settings"
          >
            <Settings className="w-5 h-5" />
          </Link>
        </div>

        {/* Current Page Description */}
        <div className="pb-3 sm:pb-4">
          {navigationItems.map((item) => (
            pathname === item.href && (
              <p key={item.id} className="text-sm text-gray-600">
                {item.description}
              </p>
            )
          ))}
        </div>
      </div>
    </div>
  )
}
