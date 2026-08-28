'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useRouter } from 'next/navigation'
import { Upload, Download, BarChart3, Users, ShoppingCart, TrendingUp, FileSpreadsheet, LogOut } from 'lucide-react'

export default function DashboardPage() {
  const { user, logout, loading } = useAuth()
  const router = useRouter()
  const [analytics, setAnalytics] = useState<any>(null)
  const [uploadStatus, setUploadStatus] = useState<string>('')
  const [isUploading, setIsUploading] = useState(false)

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login')
      return
    }

    if (user) {
      fetchAnalytics()
    }
  }, [user, loading, router])

  const fetchAnalytics = async () => {
    try {
      const response = await fetch('/api/analytics/track')
      if (response.ok) {
        const data = await response.json()
        setAnalytics(data)
      }
    } catch (error) {
      console.error('Failed to fetch analytics:', error)
    }
  }

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    setUploadStatus('')

    try {
      const formData = new FormData()
      formData.append('file', file)

      // Check if user is a supplier and use appropriate endpoint
      const isSupplier = user?.role === 'supplier'
      const uploadEndpoint = isSupplier ? '/api/suppliers/products/upload' : '/api/admin/products/upload'
      
      // Get authentication token for suppliers
      const headers: any = {}
      if (isSupplier) {
        const token = localStorage.getItem('supplierToken')
        if (token) {
          headers['Authorization'] = `Bearer ${token}`
        }
      }

      const response = await fetch(uploadEndpoint, {
        method: 'POST',
        headers,
        body: formData
      })

      const result = await response.json()

      if (response.ok) {
        setUploadStatus(`✅ Success: ${result.message}`)
      } else {
        setUploadStatus(`❌ Error: ${result.message || result.error}`)
      }
    } catch (error) {
      setUploadStatus('❌ Error: Failed to upload file')
    } finally {
      setIsUploading(false)
    }
  }

  const downloadTemplate = async () => {
    try {
      const response = await fetch('/api/admin/products/upload')
      const template = await response.json()
      
      // Create CSV template
      const csvContent = [
        template.requiredColumns.concat(template.optionalColumns).join(','),
        template.sampleData.map((row: any) => 
          template.requiredColumns.concat(template.optionalColumns)
            .map((col: string) => row[col] || '')
            .join(',')
        ).join('\n')
      ].join('\n')

      const blob = new Blob([csvContent], { type: 'text/csv' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'kaashirath_products_template.csv'
      a.click()
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Failed to download template:', error)
    }
  }

  const handleLogout = async () => {
    await logout()
    router.push('/login')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-accent-cream-light flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-heritage-burgundy"></div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="min-h-screen bg-accent-cream-light">
      {/* Header */}
      <header className="bg-white shadow-luxury">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-serif font-bold text-heritage-brown">
                {user.role === 'admin' ? 'Admin Dashboard' : user.role === 'supplier' ? 'Supplier Dashboard' : 'Client Dashboard'}
              </h1>
              <p className="text-heritage-brown opacity-70">Welcome back, {user.name}</p>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center px-4 py-2 bg-heritage-burgundy text-white rounded-lg hover:bg-heritage-maroon transition-all"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {user.role === 'admin' ? (
          <>
            {/* Admin Analytics */}
            {analytics && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-white p-6 rounded-lg shadow-luxury">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <Users className="h-8 w-8 text-heritage-burgundy" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-500">Total Users</p>
                      <p className="text-2xl font-bold text-heritage-brown">{analytics.uniqueUsers}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-luxury">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <BarChart3 className="h-8 w-8 text-heritage-burgundy" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-500">Page Views</p>
                      <p className="text-2xl font-bold text-heritage-brown">{analytics.totalPageViews}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-luxury">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <ShoppingCart className="h-8 w-8 text-heritage-burgundy" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-500">Orders</p>
                      <p className="text-2xl font-bold text-heritage-brown">{analytics.topEvents.find((e: any) => e.event === 'order_placed')?.count || 0}</p>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-luxury">
                  <div className="flex items-center">
                    <div className="flex-shrink-0">
                      <TrendingUp className="h-8 w-8 text-heritage-burgundy" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm font-medium text-gray-500">Conversion Rate</p>
                      <p className="text-2xl font-bold text-heritage-brown">{analytics.conversionFunnel.conversionRate}%</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Analytics Dashboard Link */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg shadow-luxury p-6 mb-8">
              <div className="flex items-center justify-between text-white">
                <div>
                  <h3 className="text-xl font-semibold mb-2">Customer Analytics Dashboard</h3>
                  <p className="opacity-90">Track customer behavior, view geolocation data, and target high-value prospects with personalized campaigns</p>
                </div>
                <a
                  href="/admin/analytics"
                  className="bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-all flex items-center"
                >
                  <BarChart3 className="w-5 h-5 mr-2" />
                  View Analytics
                </a>
              </div>
            </div>

            {/* Product Management */}
            <div className="bg-white shadow-luxury rounded-lg p-6 mb-8">
              <h2 className="text-2xl font-serif font-bold text-heritage-brown mb-6">Product Management</h2>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <FileSpreadsheet className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Upload Products via Excel</h3>
                  <p className="text-sm text-gray-500 mb-4">Upload your product catalog using our Excel template</p>
                  
                  <div className="space-y-4">
                    <input
                      type="file"
                      accept=".xlsx,.xls,.csv"
                      onChange={handleFileUpload}
                      className="hidden"
                      id="file-upload"
                      disabled={isUploading}
                    />
                    <label
                      htmlFor="file-upload"
                      className={`inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white ${
                        isUploading ? 'bg-gray-400 cursor-not-allowed' : 'bg-heritage-burgundy hover:bg-heritage-maroon cursor-pointer'
                      } transition-all`}
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      {isUploading ? 'Uploading...' : 'Upload Excel File'}
                    </label>
                    
                    {uploadStatus && (
                      <p className={`text-sm ${uploadStatus.includes('Success') ? 'text-green-600' : 'text-red-600'}`}>
                        {uploadStatus}
                      </p>
                    )}
                  </div>
                </div>

                <div className="border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Download Template</h3>
                  <p className="text-sm text-gray-500 mb-4">Get the Excel template with required columns and sample data</p>
                  
                  <button
                    onClick={downloadTemplate}
                    className="inline-flex items-center px-4 py-2 border border-heritage-burgundy text-heritage-burgundy hover:bg-heritage-burgundy hover:text-white rounded-md transition-all"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download Template
                  </button>
                </div>
              </div>
            </div>

            {/* Analytics Summary */}
            {analytics && (
              <div className="grid lg:grid-cols-2 gap-8">
                <div className="bg-white shadow-luxury rounded-lg p-6">
                  <h3 className="text-lg font-medium text-heritage-brown mb-4">Top Pages</h3>
                  <div className="space-y-3">
                    {analytics.topPages.map((page: any, index: number) => (
                      <div key={index} className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">{page.page}</span>
                        <span className="text-sm font-medium text-heritage-brown">{page.views} views</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white shadow-luxury rounded-lg p-6">
                  <h3 className="text-lg font-medium text-heritage-brown mb-4">Users by Country</h3>
                  <div className="space-y-3">
                    {analytics.usersByCountry.map((country: any, index: number) => (
                      <div key={index} className="flex justify-between items-center">
                        <span className="text-sm text-gray-600">{country.country}</span>
                        <span className="text-sm font-medium text-heritage-brown">{country.users} ({country.percentage}%)</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </>
        ) : user.role === 'supplier' ? (
          /* Supplier Dashboard */
          <div className="space-y-8">
            <div className="bg-white shadow-luxury rounded-lg p-6">
              <h2 className="text-2xl font-serif font-bold text-heritage-brown mb-4">Welcome to Your Supplier Portal</h2>
              <p className="text-heritage-brown opacity-80 mb-6">
                Upload your product catalog and manage your inventory with our platform.
              </p>
              
              {user.companyName && (
                <div className="mb-6 p-4 bg-accent-cream-light rounded-lg">
                  <p className="text-heritage-brown"><strong>Company:</strong> {user.companyName}</p>
                  <p className="text-heritage-brown"><strong>Supplier ID:</strong> {user.supplierId}</p>
                </div>
              )}
            </div>

            {/* Product Upload Section */}
            <div className="bg-white shadow-luxury rounded-lg p-6">
              <h2 className="text-2xl font-serif font-bold text-heritage-brown mb-6">Product Management</h2>
              
              <div className="grid md:grid-cols-2 gap-6">
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <FileSpreadsheet className="mx-auto h-12 w-12 text-gray-400 mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Upload Products via Excel</h3>
                  <p className="text-sm text-gray-500 mb-4">Upload your product catalog using our Excel template</p>
                  
                  <div className="space-y-4">
                    <input
                      type="file"
                      accept=".xlsx,.xls,.csv"
                      onChange={handleFileUpload}
                      className="hidden"
                      id="file-upload"
                      disabled={isUploading}
                    />
                    <label
                      htmlFor="file-upload"
                      className={`inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white ${
                        isUploading ? 'bg-gray-400 cursor-not-allowed' : 'bg-heritage-burgundy hover:bg-heritage-maroon cursor-pointer'
                      } transition-all`}
                    >
                      <Upload className="w-4 h-4 mr-2" />
                      {isUploading ? 'Uploading...' : 'Upload Excel File'}
                    </label>
                    
                    {uploadStatus && (
                      <p className={`text-sm ${uploadStatus.includes('Success') ? 'text-green-600' : 'text-red-600'}`}>
                        {uploadStatus}
                      </p>
                    )}
                  </div>
                </div>

                <div className="border border-gray-200 rounded-lg p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-2">Download Template</h3>
                  <p className="text-sm text-gray-500 mb-4">Get the Excel template with required columns and sample data</p>
                  
                  <button
                    onClick={downloadTemplate}
                    className="inline-flex items-center px-4 py-2 border border-heritage-burgundy text-heritage-burgundy hover:bg-heritage-burgundy hover:text-white rounded-md transition-all"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Download Template
                  </button>
                </div>
              </div>
            </div>

            {/* Supplier Statistics */}
            <div className="grid md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-lg shadow-luxury">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <FileSpreadsheet className="h-8 w-8 text-heritage-burgundy" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Products Uploaded</p>
                    <p className="text-2xl font-bold text-heritage-brown">0</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-luxury">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <TrendingUp className="h-8 w-8 text-heritage-burgundy" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Approved Products</p>
                    <p className="text-2xl font-bold text-heritage-brown">0</p>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-luxury">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <ShoppingCart className="h-8 w-8 text-heritage-burgundy" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm font-medium text-gray-500">Orders Received</p>
                    <p className="text-2xl font-bold text-heritage-brown">0</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Client Dashboard */
          <div className="space-y-8">
            <div className="bg-white shadow-luxury rounded-lg p-6">
              <h2 className="text-2xl font-serif font-bold text-heritage-brown mb-4">Welcome to Your Export Portal</h2>
              <p className="text-heritage-brown opacity-80 mb-6">
                Explore our premium products from Varanasi-Kashi and place bulk orders with government subsidy benefits.
              </p>
              
              <div className="grid md:grid-cols-3 gap-6">
                <button
                  onClick={() => router.push('/products')}
                  className="bg-heritage-burgundy text-white p-6 rounded-lg hover:bg-heritage-maroon transition-all text-center"
                >
                  <ShoppingCart className="w-8 h-8 mx-auto mb-3" />
                  <h3 className="font-semibold mb-2">Browse Products</h3>
                  <p className="text-sm opacity-90">Explore our catalog</p>
                </button>
                
                <button
                  onClick={() => router.push('/cart')}
                  className="bg-accent-gold text-heritage-brown p-6 rounded-lg hover:bg-accent-gold-light transition-all text-center"
                >
                  <BarChart3 className="w-8 h-8 mx-auto mb-3" />
                  <h3 className="font-semibold mb-2">View Cart</h3>
                  <p className="text-sm opacity-90">Review your selections</p>
                </button>
                
                <button
                  onClick={() => router.push('/contact')}
                  className="border-2 border-heritage-burgundy text-heritage-burgundy p-6 rounded-lg hover:bg-heritage-burgundy hover:text-white transition-all text-center"
                >
                  <Users className="w-8 h-8 mx-auto mb-3" />
                  <h3 className="font-semibold mb-2">Contact Us</h3>
                  <p className="text-sm opacity-90">Get expert assistance</p>
                </button>
              </div>
            </div>

            <div className="bg-white shadow-luxury rounded-lg p-6">
              <h3 className="text-lg font-medium text-heritage-brown mb-4">Recent Activity</h3>
              <p className="text-gray-500">Your order history and tracking information will appear here.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
