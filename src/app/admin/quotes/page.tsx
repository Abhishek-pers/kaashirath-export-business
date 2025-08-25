'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { 
  FileText, Clock, CheckCircle, AlertTriangle, 
  Send, Download, Eye, Calculator, Package,
  MapPin, Calendar, DollarSign, User, Building,
  Phone, Mail, Flag, Zap, ArrowRight
} from 'lucide-react'

interface QuoteProduct {
  productId: string
  productName: string
  category: string
  quantity: number
  unitPrice: number
  totalPrice: number
  supplier?: string
}

interface QuoteRequest {
  quoteId: string
  clientId?: string
  clientDetails: {
    name: string
    email: string
    company?: string
    phone?: string
    country: string
  }
  products: QuoteProduct[]
  subtotal: number
  estimatedShipping: number
  estimatedTotal: number
  specialRequirements?: string
  urgency: 'standard' | 'urgent' | 'rush'
  expectedDelivery?: string
  shippingAddress?: any
  status: 'pending' | 'processing' | 'proforma_sent' | 'completed' | 'cancelled'
  createdAt: string
  proformaGenerated?: boolean
  proformaSentAt?: string
}

export default function QuoteManagement() {
  const [quotes, setQuotes] = useState<QuoteRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState<'all' | QuoteRequest['status']>('pending')
  const [selectedQuote, setSelectedQuote] = useState<QuoteRequest | null>(null)
  const [showProformaModal, setShowProformaModal] = useState(false)
  const [generatingProforma, setGeneratingProforma] = useState(false)
  const [sendingProforma, setSendingProforma] = useState(false)

  useEffect(() => {
    loadQuotes()
  }, [])

  const loadQuotes = async () => {
    try {
      // Mock data - replace with actual API call
      const mockQuotes: QuoteRequest[] = [
        {
          quoteId: 'QT-1737017600-ABC123',
          clientDetails: {
            name: 'John Smith',
            email: 'john.smith@globaltextiles.com',
            company: 'Global Textiles LLC',
            phone: '+1-555-0123',
            country: 'United States'
          },
          products: [
            {
              productId: 'ap1',
              productName: 'Cotton Fabric Premium',
              category: 'Textiles',
              quantity: 500,
              unitPrice: 450,
              totalPrice: 225000,
              supplier: 'Gujarat Textiles'
            },
            {
              productId: 'ap2',
              productName: 'Silk Saree Traditional',
              category: 'Textiles',
              quantity: 25,
              unitPrice: 2500,
              totalPrice: 62500
            }
          ],
          subtotal: 287500,
          estimatedShipping: 23000,
          estimatedTotal: 310500,
          specialRequirements: 'Organic certification required, custom packaging with company logo',
          urgency: 'urgent',
          expectedDelivery: '2025-02-15',
          status: 'pending',
          createdAt: '2025-01-16T11:30:00Z'
        },
        {
          quoteId: 'QT-1737017500-DEF456',
          clientDetails: {
            name: 'Maria Rodriguez',
            email: 'maria@eurospice.com',
            company: 'European Spice Co.',
            phone: '+49-89-123456',
            country: 'Germany'
          },
          products: [
            {
              productId: 'ap3',
              productName: 'Organic Turmeric Powder',
              category: 'Spices',
              quantity: 1000,
              unitPrice: 280,
              totalPrice: 280000
            }
          ],
          subtotal: 280000,
          estimatedShipping: 22400,
          estimatedTotal: 302400,
          urgency: 'standard',
          status: 'processing',
          createdAt: '2025-01-15T14:20:00Z',
          proformaGenerated: true
        }
      ]
      
      setQuotes(mockQuotes)
    } catch (error) {
      console.error('Failed to load quotes:', error)
    } finally {
      setLoading(false)
    }
  }

  const generateProforma = async (quoteId: string) => {
    setGeneratingProforma(true)
    try {
      const response = await fetch(`/api/admin/quotes/${quoteId}/generate-proforma`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      })

      if (response.ok) {
        // Update quote status
        setQuotes(prev => prev.map(quote => 
          quote.quoteId === quoteId 
            ? { ...quote, status: 'processing', proformaGenerated: true }
            : quote
        ))
        
        alert('Proforma invoice generated successfully!')
        setShowProformaModal(false)
      }
    } catch (error) {
      console.error('Failed to generate proforma:', error)
      alert('Failed to generate proforma. Please try again.')
    } finally {
      setGeneratingProforma(false)
    }
  }

  const sendProformaToClient = async (quoteId: string) => {
    setSendingProforma(true)
    try {
      const response = await fetch(`/api/admin/quotes/${quoteId}/send-proforma`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      })

      if (response.ok) {
        const result = await response.json()
        
        // Update quote status
        setQuotes(prev => prev.map(quote => 
          quote.quoteId === quoteId 
            ? { 
                ...quote, 
                status: 'proforma_sent', 
                proformaSentAt: new Date().toISOString() 
              }
            : quote
        ))
        
        alert('Proforma invoice sent to client successfully!')
        
        // Show success details
        console.log('Proforma sent:', result)
      }
    } catch (error) {
      console.error('Failed to send proforma:', error)
      alert('Failed to send proforma. Please try again.')
    } finally {
      setSendingProforma(false)
    }
  }

  const getStatusColor = (status: QuoteRequest['status']) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800'
      case 'processing': return 'bg-blue-100 text-blue-800'
      case 'proforma_sent': return 'bg-green-100 text-green-800'
      case 'completed': return 'bg-gray-100 text-gray-800'
      case 'cancelled': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getUrgencyColor = (urgency: QuoteRequest['urgency']) => {
    switch (urgency) {
      case 'rush': return 'bg-red-100 text-red-800'
      case 'urgent': return 'bg-orange-100 text-orange-800'
      case 'standard': return 'bg-green-100 text-green-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const filteredQuotes = quotes.filter(quote => 
    filterStatus === 'all' || quote.status === filterStatus
  )

  const statusOptions = [
    { value: 'all' as const, label: 'All Quotes', count: quotes.length },
    { value: 'pending' as const, label: 'Pending', count: quotes.filter(q => q.status === 'pending').length },
    { value: 'processing' as const, label: 'Processing', count: quotes.filter(q => q.status === 'processing').length },
    { value: 'proforma_sent' as const, label: 'Proforma Sent', count: quotes.filter(q => q.status === 'proforma_sent').length },
    { value: 'completed' as const, label: 'Completed', count: quotes.filter(q => q.status === 'completed').length }
  ]

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading quote requests...</p>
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
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Quote Management</h1>
              <p className="text-sm sm:text-base text-gray-600">
                Manage client quote requests and generate proforma invoices
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-4">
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
                {option.count > 0 && (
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

        {/* Quotes List */}
        <div className="space-y-4">
          {filteredQuotes.length === 0 ? (
            <div className="bg-white rounded-lg shadow p-8 text-center">
              <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No quotes found</h3>
              <p className="text-gray-500">
                {filterStatus === 'all' ? 'No quote requests available' : `No ${filterStatus} quotes`}
              </p>
            </div>
          ) : (
            filteredQuotes.map((quote) => (
              <div key={quote.quoteId} className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow">
                <div className="p-4 sm:p-6">
                  <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                    {/* Quote Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">
                            Quote {quote.quoteId}
                          </h3>
                          <div className="flex items-center space-x-2 text-sm text-gray-600">
                            <User className="w-4 h-4" />
                            <span>{quote.clientDetails.name}</span>
                            {quote.clientDetails.company && (
                              <>
                                <span>•</span>
                                <Building className="w-4 h-4" />
                                <span>{quote.clientDetails.company}</span>
                              </>
                            )}
                            <span>•</span>
                            <Flag className="w-4 h-4" />
                            <span>{quote.clientDetails.country}</span>
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-2 mt-2 sm:mt-0">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(quote.status)}`}>
                            {quote.status.charAt(0).toUpperCase() + quote.status.slice(1).replace('_', ' ')}
                          </span>
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${getUrgencyColor(quote.urgency)}`}>
                            {quote.urgency.charAt(0).toUpperCase() + quote.urgency.slice(1)}
                          </span>
                        </div>
                      </div>

                      {/* Quote Details */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm mb-4">
                        <div>
                          <span className="text-gray-500">Total Value:</span>
                          <div className="font-medium">₹{quote.estimatedTotal.toLocaleString()}</div>
                        </div>
                        <div>
                          <span className="text-gray-500">Products:</span>
                          <div className="font-medium">{quote.products.length} items</div>
                        </div>
                        <div>
                          <span className="text-gray-500">Request Date:</span>
                          <div className="font-medium">
                            {new Date(quote.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                        <div>
                          <span className="text-gray-500">Expected Delivery:</span>
                          <div className="font-medium">
                            {quote.expectedDelivery ? new Date(quote.expectedDelivery).toLocaleDateString() : 'TBD'}
                          </div>
                        </div>
                      </div>

                      {/* Contact Details */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm mb-4 p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-2">
                          <Mail className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-600">{quote.clientDetails.email}</span>
                        </div>
                        {quote.clientDetails.phone && (
                          <div className="flex items-center space-x-2">
                            <Phone className="w-4 h-4 text-gray-400" />
                            <span className="text-gray-600">{quote.clientDetails.phone}</span>
                          </div>
                        )}
                      </div>

                      {/* Products Summary */}
                      <div className="bg-gray-50 rounded-lg p-3 mb-4">
                        <h4 className="font-medium text-gray-900 mb-2">Requested Products:</h4>
                        <div className="space-y-1">
                          {quote.products.map((product, index) => (
                            <div key={index} className="flex justify-between text-sm">
                              <span className="text-gray-600">
                                {product.productName} ({product.quantity} units)
                              </span>
                              <span className="font-medium">₹{product.totalPrice.toLocaleString()}</span>
                            </div>
                          ))}
                          <div className="border-t pt-1 mt-2 flex justify-between text-sm font-medium">
                            <span>Estimated Total (incl. shipping):</span>
                            <span>₹{quote.estimatedTotal.toLocaleString()}</span>
                          </div>
                        </div>
                      </div>

                      {/* Special Requirements */}
                      {quote.specialRequirements && (
                        <div className="mb-4">
                          <h4 className="font-medium text-gray-900 mb-1">Special Requirements:</h4>
                          <p className="text-sm text-gray-600">{quote.specialRequirements}</p>
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col gap-2 lg:w-48">
                      {quote.status === 'pending' && (
                        <button
                          onClick={() => {
                            setSelectedQuote(quote)
                            setShowProformaModal(true)
                          }}
                          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center justify-center space-x-2 text-sm"
                        >
                          <Calculator className="w-4 h-4" />
                          <span>Generate Proforma</span>
                        </button>
                      )}
                      
                      {quote.status === 'processing' && quote.proformaGenerated && (
                        <button
                          onClick={() => sendProformaToClient(quote.quoteId)}
                          disabled={sendingProforma}
                          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center justify-center space-x-2 text-sm disabled:opacity-50"
                        >
                          <Send className="w-4 h-4" />
                          <span>{sendingProforma ? 'Sending...' : 'Send to Client'}</span>
                        </button>
                      )}

                      <button className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 flex items-center justify-center space-x-2 text-sm">
                        <Eye className="w-4 h-4" />
                        <span>View Details</span>
                      </button>

                      {quote.proformaGenerated && (
                        <button className="bg-purple-100 text-purple-700 px-4 py-2 rounded-lg hover:bg-purple-200 flex items-center justify-center space-x-2 text-sm">
                          <Download className="w-4 h-4" />
                          <span>Download PDF</span>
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

      {/* Proforma Generation Modal */}
      {showProformaModal && selectedQuote && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity" onClick={() => setShowProformaModal(false)}>
              <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
            </div>

            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="sm:flex sm:items-start">
                  <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-blue-100 sm:mx-0 sm:h-10 sm:w-10">
                    <FileText className="h-6 w-6 text-blue-600" />
                  </div>
                  <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">
                      Generate Proforma Invoice
                    </h3>
                    <div className="mt-2">
                      <p className="text-sm text-gray-500">
                        Generate a proforma invoice for quote {selectedQuote.quoteId} from {selectedQuote.clientDetails.name}
                      </p>
                      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                        <div className="text-sm">
                          <div className="flex justify-between mb-1">
                            <span>Subtotal:</span>
                            <span>₹{selectedQuote.subtotal.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between mb-1">
                            <span>Estimated Shipping:</span>
                            <span>₹{selectedQuote.estimatedShipping.toLocaleString()}</span>
                          </div>
                          <div className="flex justify-between font-medium border-t pt-1">
                            <span>Total:</span>
                            <span>₹{selectedQuote.estimatedTotal.toLocaleString()}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  onClick={() => generateProforma(selectedQuote.quoteId)}
                  disabled={generatingProforma}
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50"
                >
                  {generatingProforma ? 'Generating...' : 'Generate Proforma'}
                </button>
                <button
                  onClick={() => setShowProformaModal(false)}
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
