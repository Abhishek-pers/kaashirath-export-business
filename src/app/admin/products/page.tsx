'use client'

import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Check, X, Clock, Eye, Package, AlertCircle, Filter, Search } from 'lucide-react'

interface Product {
  id: string
  name: string
  category: string
  basePrice: number
  finalPrice: number
  unit: string
  moq: number
  description: string
  hsnCode?: string
  exportGrade?: string
  subsidy?: number
  supplier: string
  supplierEmail: string
  status: 'pending' | 'approved' | 'rejected'
  uploadedAt: string
  approvedAt?: string
}

interface UploadResponse {
  success: boolean
  message?: string
  data?: {
    productsProcessed: number
    sampleProducts: Product[]
  }
  error?: string
  suggestedFormat?: any
}

export default function ProductManagement() {
  const [isUploading, setIsUploading] = useState(false)
  const [uploadResult, setUploadResult] = useState<UploadResponse | null>(null)
  const [dragActive, setDragActive] = useState(false)
  const [pendingProducts, setPendingProducts] = useState<Product[]>([])
  const [approvedProducts, setApprovedProducts] = useState<Product[]>([])
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending')
  const [searchTerm, setSearchTerm] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  // Load products on component mount
  useEffect(() => {
    loadProducts()
  }, [])

  const loadProducts = async () => {
    // Mock data - replace with actual API call
    const mockPendingProducts: Product[] = [
      {
        id: 'p1',
        name: 'Cotton Fabric Premium',
        category: 'Textiles',
        basePrice: 450,
        finalPrice: 450,
        unit: 'meter',
        moq: 100,
        description: 'Premium export quality cotton fabric',
        supplier: 'Gujarat Textiles',
        supplierEmail: 'contact@gujarattextiles.com',
        status: 'pending',
        uploadedAt: '2025-01-15T10:30:00Z',
        hsnCode: '5208',
        exportGrade: 'A+'
      },
      {
        id: 'p2',
        name: 'Organic Turmeric Powder',
        category: 'Spices',
        basePrice: 280,
        finalPrice: 280,
        unit: 'kg',
        moq: 50,
        description: 'Certified organic turmeric powder for export',
        supplier: 'Kerala Spices Co.',
        supplierEmail: 'orders@keralaspices.com',
        status: 'pending',
        uploadedAt: '2025-01-15T09:15:00Z',
        hsnCode: '0910'
      }
    ]

    const mockApprovedProducts: Product[] = [
      {
        id: 'p3',
        name: 'Silk Saree Traditional',
        category: 'Textiles',
        basePrice: 2500,
        finalPrice: 2500,
        unit: 'piece',
        moq: 10,
        description: 'Traditional silk sarees for export',
        supplier: 'Silk Weavers Ltd',
        supplierEmail: 'export@silkweavers.com',
        status: 'approved',
        uploadedAt: '2025-01-14T15:20:00Z',
        approvedAt: '2025-01-15T08:00:00Z',
        hsnCode: '6201'
      }
    ]

    setPendingProducts(mockPendingProducts)
    setApprovedProducts(mockApprovedProducts)
  }

  const handleProductAction = async (productId: string, action: 'approve' | 'reject', approvalData?: any) => {
    try {
      // Make API call to approve/reject product
      const response = await fetch(`/api/admin/products/${productId}/${action}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(approvalData)
      })

      if (response.ok) {
        // Update local state
        const product = pendingProducts.find(p => p.id === productId)
        if (product) {
          const updatedProduct = {
            ...product,
            status: action === 'approve' ? 'approved' as const : 'rejected' as const,
            approvedAt: action === 'approve' ? new Date().toISOString() : undefined,
            finalPrice: approvalData?.finalPrice || product.basePrice,
            approvedLocation: approvalData?.location
          }

          setPendingProducts(prev => prev.filter(p => p.id !== productId))
          if (action === 'approve') {
            setApprovedProducts(prev => [...prev, updatedProduct])
          }

          // Send email notification to supplier
          await notifySupplier(updatedProduct, action)
          
          // Show success message
          alert(`Product ${action === 'approve' ? 'approved' : 'rejected'} successfully!`)
        }
      }
    } catch (error) {
      console.error(`Failed to ${action} product:`, error)
      alert(`Failed to ${action} product. Please try again.`)
    }
  }

  const notifySupplier = async (product: Product, action: 'approve' | 'reject') => {
    try {
      await fetch('/api/admin/notify-supplier', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          supplierEmail: product.supplierEmail,
          productName: product.name,
          action,
          productId: product.id
        })
      })
    } catch (error) {
      console.error('Failed to notify supplier:', error)
    }
  }

  const allProducts = [...pendingProducts, ...approvedProducts]
  const filteredProducts = allProducts.filter(product => {
    const matchesStatus = filterStatus === 'all' || product.status === filterStatus
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.supplier.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesStatus && matchesSearch
  })

  const handleFileUpload = async (file: File) => {
    setIsUploading(true)
    setUploadResult(null)

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch('/api/admin/products/upload', {
        method: 'POST',
        body: formData,
      })

      const result = await response.json()
      setUploadResult(result)

      if (result.success) {
        // Optionally refresh products list or show success
        console.log('Upload successful:', result)
      }
    } catch (error) {
      console.error('Upload error:', error)
      setUploadResult({
        success: false,
        error: 'Failed to upload file. Please try again.'
      })
    } finally {
      setIsUploading(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragActive(false)
    
    const files = Array.from(e.dataTransfer.files)
    const excelFile = files.find(file => 
      file.name.endsWith('.xlsx') || file.name.endsWith('.xls')
    )
    
    if (excelFile) {
      handleFileUpload(excelFile)
    } else {
      setUploadResult({
        success: false,
        error: 'Please upload an Excel file (.xlsx or .xls)'
      })
    }
  }

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      handleFileUpload(file)
    }
  }

  const downloadTemplate = () => {
    const template = `Product Name,Category,Base Price (INR),MOQ,Unit,Description,HSN Code,Export Grade,Subsidy %
Cotton Sarees,textiles,2500,100,pieces,Premium export quality cotton sarees,5208,A+,5
Turmeric Powder,spices,150,1000,kg,Organic certified turmeric powder,0910,Premium,5
Basmati Rice,grains,80,2000,kg,Premium long grain basmati rice,1006,A+,5
Red Chili Powder,spices,200,500,kg,High quality red chili powder,0904,Premium,5
Silk Fabrics,textiles,5000,50,meters,Pure silk fabric for export,5007,A+,5`

    const blob = new Blob([template], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'product-template.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="container-max">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center py-4 sm:py-6 gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Product Management</h1>
              <p className="text-sm sm:text-base text-gray-600">
                Review and approve supplier products before they go live for clients
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-4">
              <span className="text-sm text-orange-600 bg-orange-100 px-3 py-1 rounded-full">
                {pendingProducts.length} pending approval
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="container-max py-4 sm:py-8">
        {/* Filter and Search Controls */}
        <div className="bg-white rounded-lg shadow mb-6 p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row gap-4 sm:items-center sm:justify-between">
            <div className="flex flex-wrap gap-2">
              {(['all', 'pending', 'approved', 'rejected'] as const).map((status) => (
                <button
                  key={status}
                  onClick={() => setFilterStatus(status)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    filterStatus === status
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {status === 'all' ? 'All Products' : `${status.charAt(0).toUpperCase() + status.slice(1)}`}
                  {status === 'pending' && pendingProducts.length > 0 && (
                    <span className="ml-2 bg-orange-500 text-white text-xs px-2 py-1 rounded-full">
                      {pendingProducts.length}
                    </span>
                  )}
                </button>
              ))}
            </div>
            
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search products or suppliers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent w-full sm:w-64"
              />
            </div>
          </div>
        </div>

        {/* Products List */}
        <div className="space-y-4">
          {filteredProducts.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-8 text-center">
              <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
              <p className="text-gray-500">
                {filterStatus === 'pending' ? 'No products pending approval' : 'No products match your filters'}
              </p>
            </div>
          ) : (
            filteredProducts.map((product) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow"
              >
                <div className="p-4 sm:p-6">
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                    {/* Product Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900 truncate">
                            {product.name}
                          </h3>
                          <p className="text-sm text-gray-600">
                            by {product.supplier} • {product.category}
                          </p>
                        </div>
                        <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                          product.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          product.status === 'approved' ? 'bg-green-100 text-green-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {product.status === 'pending' && <Clock className="w-3 h-3 inline mr-1" />}
                          {product.status === 'approved' && <Check className="w-3 h-3 inline mr-1" />}
                          {product.status === 'rejected' && <X className="w-3 h-3 inline mr-1" />}
                          {product.status.charAt(0).toUpperCase() + product.status.slice(1)}
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                        <div>
                          <span className="text-gray-500">Price:</span>
                          <div className="font-medium">₹{product.finalPrice}/{product.unit}</div>
                        </div>
                        <div>
                          <span className="text-gray-500">MOQ:</span>
                          <div className="font-medium">{product.moq} {product.unit}s</div>
                        </div>
                        <div>
                          <span className="text-gray-500">HSN:</span>
                          <div className="font-medium">{product.hsnCode || 'N/A'}</div>
                        </div>
                        <div>
                          <span className="text-gray-500">Uploaded:</span>
                          <div className="font-medium">
                            {new Date(product.uploadedAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      
                      <p className="text-sm text-gray-600 mt-2 truncate">
                        {product.description}
                      </p>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row gap-2 lg:flex-col lg:w-32">
                      {product.status === 'pending' && (
                        <>
                          <button
                            onClick={() => handleProductAction(product.id, 'approve')}
                            className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center justify-center space-x-2 text-sm"
                          >
                            <Check className="w-4 h-4" />
                            <span>Approve</span>
                          </button>
                          <button
                            onClick={() => handleProductAction(product.id, 'reject')}
                            className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 flex items-center justify-center space-x-2 text-sm"
                          >
                            <X className="w-4 h-4" />
                            <span>Reject</span>
                          </button>
                        </>
                      )}
                      <button className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 flex items-center justify-center space-x-2 text-sm">
                        <Eye className="w-4 h-4" />
                        <span>View Details</span>
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>

        {/* Upload Section - Moved to bottom */}
        <div className="mt-8 bg-white rounded-lg shadow">
          <div className="p-4 sm:p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Direct Product Upload</h3>
            <p className="text-sm text-gray-600">Upload products directly to admin review queue</p>
          </div>
          <div className="p-4 sm:p-6">
            {/* Template Download */}
            <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
              <h3 className="text-lg font-semibold text-blue-900 mb-2">📋 Excel Template</h3>
              <p className="text-blue-700 mb-3">Download our template to ensure proper formatting</p>
              <button
                onClick={downloadTemplate}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
              >
                Download Template (.CSV)
              </button>
            </div>

            {/* File Upload Area */}
            <div
              className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
                dragActive 
                  ? 'border-primary-500 bg-primary-50' 
                  : 'border-gray-300 hover:border-gray-400'
              }`}
              onDrop={handleDrop}
              onDragOver={(e) => {
                e.preventDefault()
                setDragActive(true)
              }}
              onDragLeave={() => setDragActive(false)}
            >
          {isUploading ? (
            <div className="flex flex-col items-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mb-4"></div>
              <p className="text-gray-600">Processing Excel file...</p>
            </div>
          ) : (
            <div>
              <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <p className="text-xl font-medium text-gray-900 mb-2">Upload Excel File</p>
              <p className="text-gray-600 mb-4">Drag and drop your Excel file here, or click to browse</p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls"
                onChange={handleFileInputChange}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="bg-primary-600 text-white px-6 py-2 rounded-md hover:bg-primary-700 transition-colors"
              >
                Choose File
              </button>
              <p className="text-sm text-gray-500 mt-2">Supports .xlsx and .xls files</p>
            </div>
          )}
        </div>

        {/* Upload Results */}
        <AnimatePresence>
          {uploadResult && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className={`mt-6 p-4 rounded-lg border ${
                uploadResult.success 
                  ? 'bg-green-50 border-green-200' 
                  : 'bg-red-50 border-red-200'
              }`}
            >
              {uploadResult.success ? (
                <div>
                  <h3 className="text-lg font-semibold text-green-900 mb-2">✅ Upload Successful!</h3>
                  <p className="text-green-700 mb-4">{uploadResult.message}</p>
                  
                  {uploadResult.data && (
                    <div className="space-y-4">
                      <div className="bg-white p-4 rounded border">
                        <h4 className="font-medium text-gray-900 mb-2">Processing Summary</h4>
                        <p className="text-gray-600">Products processed: <span className="font-semibold">{uploadResult.data.productsProcessed}</span></p>
                      </div>

                      {uploadResult.data.sampleProducts && uploadResult.data.sampleProducts.length > 0 && (
                        <div className="bg-white p-4 rounded border">
                          <h4 className="font-medium text-gray-900 mb-3">Sample Products Preview</h4>
                          <div className="space-y-2">
                            {uploadResult.data.sampleProducts.map((product, index) => (
                              <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                                <div>
                                  <span className="font-medium">{product.name}</span>
                                  <span className="text-gray-500 ml-2">({product.category})</span>
                                </div>
                                <div className="text-right">
                                  <div className="text-sm text-gray-500">
                                    Base: ₹{product.basePrice} → Final: ₹{product.finalPrice}
                                  </div>
                                  <div className="text-xs text-gray-400">MOQ: {product.moq} {product.unit}</div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                <div>
                  <h3 className="text-lg font-semibold text-red-900 mb-2">❌ Upload Failed</h3>
                  <p className="text-red-700 mb-4">{uploadResult.error}</p>
                  
                  {uploadResult.suggestedFormat && (
                    <div className="bg-white p-4 rounded border">
                      <h4 className="font-medium text-gray-900 mb-2">Required Excel Format:</h4>
                      <pre className="text-sm text-gray-600 overflow-x-auto">
                        {JSON.stringify(uploadResult.suggestedFormat, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Instructions */}
        <div className="mt-8 p-6 bg-gray-50 rounded-lg">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">📋 Instructions</h3>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Required Columns:</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Product Name</li>
                <li>• Category (textiles, spices, grains, etc.)</li>
                <li>• Base Price (INR)</li>
                <li>• MOQ (Minimum Order Quantity)</li>
                <li>• Unit (pieces, kg, meters, etc.)</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Optional Columns:</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Description</li>
                <li>• HSN Code</li>
                <li>• Export Grade</li>
                <li>• Subsidy % (default: 5%)</li>
              </ul>
            </div>
          </div>
          
          <div className="mt-4 p-3 bg-blue-100 rounded border border-blue-200">
            <p className="text-sm text-blue-800">
              💡 <strong>Government Subsidy:</strong> The system automatically calculates final prices 
              with government export subsidies (default 5%). Final price = Base price × (1 - Subsidy%)
            </p>
          </div>
        </div>
          </div>
        </div>
      </div>
    </div>
  )
}
