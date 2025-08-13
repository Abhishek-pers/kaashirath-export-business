'use client'

import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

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
  const fileInputRef = useRef<HTMLInputElement>(null)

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
    <div className="container mx-auto px-4 py-8">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Product Management</h1>
          <p className="text-gray-600">Upload Excel files to automatically create and update product cards with pricing</p>
        </div>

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
  )
}
