'use client'

import { useState } from 'react'
import { 
  FileText, Download, Send, Eye, Plus, Search,
  Calendar, DollarSign, Globe, Package, Truck,
  CheckCircle, Clock, AlertTriangle, Edit, Trash2
} from 'lucide-react'
import { generateProformaInvoice, formatProformaInvoiceForPrint } from '@/lib/proformaInvoice'
import { ProformaInvoice, ClientOrder, SupplierProduct } from '@/types/supplier'

export default function ProformaInvoiceGenerator() {
  // SupplierProduct stores supplier cost only. The quoted price is derived from it,
  // so the margin lives here as a single named value rather than being baked into
  // sample data. The admin can still override the price per line.
  const DEFAULT_EXPORT_MARGIN = 0.25

  const [activeTab, setActiveTab] = useState('create')
  const [invoices, setInvoices] = useState<ProformaInvoice[]>([])
  const [selectedInvoice, setSelectedInvoice] = useState<ProformaInvoice | null>(null)

  // Form state for creating new invoice
  const [formData, setFormData] = useState({
    client: {
      name: '',
      email: '',
      company: '',
      address: '',
      country: '',
      phone: ''
    },
    products: [{
      productId: '',
      productName: '',
      hsnCode: '',
      quantity: 0,
      unit: '',
      unitPrice: 0,
      specifications: ''
    }],
    incoterms: 'FOB',
    paymentMethod: 'TT',
    advancePercentage: 30,
    balanceTerms: 'on shipment',
    destination: 'USA',
    currency: 'USD'
  })

  // Mock supplier products for selection
  const mockProducts: SupplierProduct[] = [
    {
      id: 'PROD1',
      supplierId: 'SUP001',
      name: 'Cotton Fabric',
      category: 'Textiles',
      hsnCode: '521142',
      basePrice: 450,
      currency: 'INR',
      unit: 'meter',
      moq: 100,
      availability: 5000,
      leadTime: '7-10 days',
      location: { city: 'Ahmedabad', state: 'Gujarat', pincode: '380001' },
      qualityCertifications: ['OEKO-TEX', 'GOTS'],
      isActive: true,
      images: [],
      specifications: 'Premium 100% cotton fabric, 60s count',
      description: 'High quality cotton fabric suitable for garments',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      id: 'PROD2',
      supplierId: 'SUP002',
      name: 'Turmeric Powder',
      category: 'Spices',
      hsnCode: '091030',
      basePrice: 280,
      currency: 'INR',
      unit: 'kg',
      moq: 50,
      availability: 1000,
      leadTime: '3-5 days',
      location: { city: 'Kochi', state: 'Kerala', pincode: '682001' },
      qualityCertifications: ['FSSAI', 'Organic'],
      isActive: true,
      images: [],
      specifications: 'Pure turmeric powder, Curcumin 3.5%',
      description: 'Premium quality turmeric powder',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  ]

  const tabs = [
    { id: 'create', label: 'Create Invoice', icon: Plus },
    { id: 'invoices', label: 'All Invoices', icon: FileText },
    { id: 'view', label: 'View Invoice', icon: Eye }
  ]

  const addProduct = () => {
    setFormData({
      ...formData,
      products: [
        ...formData.products,
        {
          productId: '',
          productName: '',
          hsnCode: '',
          quantity: 0,
          unit: '',
          unitPrice: 0,
          specifications: ''
        }
      ]
    })
  }

  const updateProduct = (index: number, field: string, value: any) => {
    const updated = [...formData.products]
    updated[index] = { ...updated[index], [field]: value }
    setFormData({ ...formData, products: updated })
  }

  const selectProduct = (index: number, productId: string) => {
    const product = mockProducts.find(p => p.id === productId)
    if (product) {
      updateProduct(index, 'productId', productId)
      updateProduct(index, 'productName', product.name)
      updateProduct(index, 'hsnCode', product.hsnCode)
      updateProduct(index, 'unit', product.unit)
      updateProduct(index, 'unitPrice', Math.round(product.basePrice * (1 + DEFAULT_EXPORT_MARGIN)))
      updateProduct(index, 'specifications', product.specifications)
    }
  }

  const generateInvoice = () => {
    // Create mock client order
    const clientOrder: ClientOrder = {
      id: `ORD${Date.now()}`,
      clientId: 'CLIENT001',
      products: formData.products.map(p => ({
        productId: p.productId,
        productName: p.productName,
        hsnCode: p.hsnCode,
        quantity: p.quantity,
        unit: p.unit,
        specifications: p.specifications
      })),
      deliveryLocation: {
        country: formData.destination,
        city: '',
        address: formData.client.address
      },
      incoterms: formData.incoterms as any,
      paymentTerms: {
        method: formData.paymentMethod as any,
        advance: formData.advancePercentage,
        balance: formData.balanceTerms
      },
      urgency: 'medium',
      requiredDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      status: 'quoted',
      createdAt: new Date().toISOString()
    }

    // Create selected products array
    const selectedProducts = formData.products
      .filter(p => p.productId && p.quantity > 0)
      .map(p => {
        const product = mockProducts.find(mp => mp.id === p.productId)!
        return {
          product,
          quantity: p.quantity,
          unitPrice: p.unitPrice
        }
      })

    if (selectedProducts.length === 0) {
      alert('Please select at least one product with quantity > 0')
      return
    }

    const companyDetails = {
      name: 'Kaashirath Export Business',
      address: 'Export House, New Delhi - 110001, India',
      gstin: '07ABCDE1234F1Z5',
      iecCode: 'ABCDE1234567890',
      phone: '+91-11-12345678',
      email: 'export@kaashirath.com',
      website: 'www.kaashirath.com'
    }

    try {
      const invoice = generateProformaInvoice({
        clientOrder,
        selectedProducts,
        companyDetails,
        client: formData.client
      })

      setInvoices([...invoices, invoice])
      setSelectedInvoice(invoice)
      setActiveTab('view')
      
      // Reset form
      setFormData({
        client: {
          name: '',
          email: '',
          company: '',
          address: '',
          country: '',
          phone: ''
        },
        products: [{
          productId: '',
          productName: '',
          hsnCode: '',
          quantity: 0,
          unit: '',
          unitPrice: 0,
          specifications: ''
        }],
        incoterms: 'FOB',
        paymentMethod: 'TT',
        advancePercentage: 30,
        balanceTerms: 'on shipment',
        destination: 'USA',
        currency: 'USD'
      })

      alert('Proforma Invoice generated successfully!')
    } catch (error) {
      console.error('Error generating invoice:', error)
      alert('Error generating invoice. Please check all fields.')
    }
  }

  const downloadInvoice = (invoice: ProformaInvoice) => {
    const content = formatProformaInvoiceForPrint(invoice)
    const blob = new Blob([content], { type: 'text/plain' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `proforma-invoice-${invoice.id}.txt`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const renderCreateForm = () => (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Create Proforma Invoice</h2>
      
      {/* Client Information */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Client Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Client Name *
            </label>
            <input
              type="text"
              required
              value={formData.client.name}
              onChange={(e) => setFormData({
                ...formData,
                client: { ...formData.client, name: e.target.value }
              })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="John Smith"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Company Name *
            </label>
            <input
              type="text"
              required
              value={formData.client.company}
              onChange={(e) => setFormData({
                ...formData,
                client: { ...formData.client, company: e.target.value }
              })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="ABC Trading Co."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email *
            </label>
            <input
              type="email"
              required
              value={formData.client.email}
              onChange={(e) => setFormData({
                ...formData,
                client: { ...formData.client, email: e.target.value }
              })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="john@abc.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Country *
            </label>
            <select
              required
              value={formData.client.country}
              onChange={(e) => setFormData({
                ...formData,
                client: { ...formData.client, country: e.target.value },
                destination: e.target.value
              })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">Select Country</option>
              <option value="USA">United States</option>
              <option value="UK">United Kingdom</option>
              <option value="Germany">Germany</option>
              <option value="UAE">United Arab Emirates</option>
              <option value="Australia">Australia</option>
              <option value="Canada">Canada</option>
              <option value="Singapore">Singapore</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Address *
            </label>
            <textarea
              required
              value={formData.client.address}
              onChange={(e) => setFormData({
                ...formData,
                client: { ...formData.client, address: e.target.value }
              })}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Complete address"
            />
          </div>
        </div>
      </div>

      {/* Products */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Products</h3>
          <button
            onClick={addProduct}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Add Product
          </button>
        </div>

        <div className="space-y-4">
          {formData.products.map((product, index) => (
            <div key={index} className="border rounded-lg p-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Product
                  </label>
                  <select
                    value={product.productId}
                    onChange={(e) => selectProduct(index, e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Choose a product</option>
                    {mockProducts.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.name} - {p.location.city}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Quantity
                  </label>
                  <input
                    type="number"
                    value={product.quantity}
                    onChange={(e) => updateProduct(index, 'quantity', parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="1000"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Unit Price (USD)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={product.unitPrice}
                    onChange={(e) => updateProduct(index, 'unitPrice', parseFloat(e.target.value) || 0)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="10.50"
                  />
                </div>
              </div>

              {product.productId && (
                <div className="mt-4 p-3 bg-gray-50 rounded">
                  <p className="text-sm text-gray-600">
                    <strong>HSN:</strong> {product.hsnCode} | 
                    <strong> Unit:</strong> {product.unit} | 
                    <strong> Total:</strong> USD {(product.quantity * product.unitPrice).toLocaleString()}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    <strong>Specifications:</strong> {product.specifications}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Terms & Conditions */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Terms & Conditions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Incoterms
            </label>
            <select
              value={formData.incoterms}
              onChange={(e) => setFormData({ ...formData, incoterms: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="FOB">FOB (Free on Board)</option>
              <option value="CIF">CIF (Cost, Insurance & Freight)</option>
              <option value="CFR">CFR (Cost & Freight)</option>
              <option value="EXW">EXW (Ex Works)</option>
              <option value="FCA">FCA (Free Carrier)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Payment Method
            </label>
            <select
              value={formData.paymentMethod}
              onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="TT">T/T (Telegraphic Transfer)</option>
              <option value="LC">L/C (Letter of Credit)</option>
              <option value="ADVANCE">Advance Payment</option>
              <option value="DP">D/P (Documents against Payment)</option>
              <option value="DA">D/A (Documents against Acceptance)</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Advance Payment (%)
            </label>
            <input
              type="number"
              value={formData.advancePercentage}
              onChange={(e) => setFormData({ ...formData, advancePercentage: parseInt(e.target.value) || 0 })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="30"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Currency
            </label>
            <select
              value={formData.currency}
              onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="GBP">GBP</option>
              <option value="INR">INR</option>
            </select>
          </div>
        </div>
      </div>

      <button
        onClick={generateInvoice}
        className="w-full bg-green-600 text-white py-3 px-6 rounded-lg hover:bg-green-700 font-semibold"
      >
        Generate Proforma Invoice
      </button>
    </div>
  )

  const renderInvoicesList = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">All Proforma Invoices</h2>
        <div className="flex space-x-4">
          <div className="relative">
            <Search className="w-5 h-5 absolute left-3 top-2.5 text-gray-400" />
            <input
              type="text"
              placeholder="Search invoices..."
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>
      </div>

      {invoices.length === 0 ? (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">No proforma invoices created yet</p>
          <button
            onClick={() => setActiveTab('create')}
            className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Create First Invoice
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {invoices.map(invoice => (
            <div key={invoice.id} className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow">
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">{invoice.id}</h3>
                  <span className="text-sm text-gray-500">{invoice.issueDate}</span>
                </div>
                
                <div className="space-y-2 mb-4">
                  <p className="text-sm text-gray-600">
                    <strong>Client:</strong> {invoice.client.company}
                  </p>
                  <p className="text-sm text-gray-600">
                    <strong>Total:</strong> {invoice.currency} {invoice.grandTotal.toLocaleString()}
                  </p>
                  <p className="text-sm text-gray-600">
                    <strong>Items:</strong> {invoice.items.length}
                  </p>
                  <p className="text-sm text-gray-600">
                    <strong>Valid Until:</strong> {invoice.expiryDate}
                  </p>
                </div>

                <div className="flex space-x-2">
                  <button
                    onClick={() => {
                      setSelectedInvoice(invoice)
                      setActiveTab('view')
                    }}
                    className="flex-1 bg-blue-100 text-blue-700 px-3 py-2 rounded text-sm hover:bg-blue-200"
                  >
                    <Eye className="w-4 h-4 inline mr-1" />
                    View
                  </button>
                  <button
                    onClick={() => downloadInvoice(invoice)}
                    className="flex-1 bg-green-100 text-green-700 px-3 py-2 rounded text-sm hover:bg-green-200"
                  >
                    <Download className="w-4 h-4 inline mr-1" />
                    Download
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )

  const renderInvoiceView = () => {
    if (!selectedInvoice) {
      return (
        <div className="bg-white rounded-lg shadow p-8 text-center">
          <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">Select an invoice to view</p>
          <button
            onClick={() => setActiveTab('invoices')}
            className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
          >
            Go to Invoices
          </button>
        </div>
      )
    }

    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900">Proforma Invoice #{selectedInvoice.id}</h2>
          <div className="flex space-x-4">
            <button
              onClick={() => downloadInvoice(selectedInvoice)}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center space-x-2"
            >
              <Download className="w-4 h-4" />
              <span>Download</span>
            </button>
            <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2">
              <Send className="w-4 h-4" />
              <span>Send Email</span>
            </button>
          </div>
        </div>

        {/* Invoice Preview */}
        <div className="bg-white rounded-lg shadow p-8">
          <div className="border-b border-gray-200 pb-6 mb-6">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">PROFORMA INVOICE</h1>
                <p className="text-gray-600 mt-2">Invoice No: {selectedInvoice.id}</p>
                <p className="text-gray-600">Date: {selectedInvoice.issueDate}</p>
                <p className="text-gray-600">Valid Until: {selectedInvoice.expiryDate}</p>
              </div>
              <div className="text-right">
                <h2 className="text-xl font-bold text-blue-600">Kaashirath Export Business</h2>
                <p className="text-gray-600">Export House, New Delhi - 110001, India</p>
                <p className="text-gray-600">GSTIN: 07ABCDE1234F1Z5</p>
                <p className="text-gray-600">IEC: ABCDE1234567890</p>
              </div>
            </div>
          </div>

          {/* Client Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Bill To:</h3>
              <div className="text-gray-600">
                <p className="font-medium">{selectedInvoice.client.company}</p>
                <p>{selectedInvoice.client.name}</p>
                <p>{selectedInvoice.client.address}</p>
                <p>{selectedInvoice.client.country}</p>
                <p>Email: {selectedInvoice.client.email}</p>
              </div>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Invoice Details:</h3>
              <div className="text-gray-600 space-y-1">
                <p><strong>Incoterms:</strong> {selectedInvoice.incoterms}</p>
                <p><strong>Payment Terms:</strong> {selectedInvoice.paymentTerms}</p>
                <p><strong>Currency:</strong> {selectedInvoice.currency}</p>
                <p><strong>Validity:</strong> {selectedInvoice.validity}</p>
              </div>
            </div>
          </div>

          {/* Products Table */}
          <div className="overflow-x-auto mb-8">
            <table className="w-full border border-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-900 border border-gray-200">Sr. No.</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-900 border border-gray-200">Description</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-900 border border-gray-200">HSN Code</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-900 border border-gray-200">Qty</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-900 border border-gray-200">Unit</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-900 border border-gray-200">Unit Price</th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-gray-900 border border-gray-200">Amount</th>
                </tr>
              </thead>
              <tbody>
                {selectedInvoice.items.map(item => (
                  <tr key={item.slNo}>
                    <td className="px-4 py-3 text-sm text-gray-900 border border-gray-200">{item.slNo}</td>
                    <td className="px-4 py-3 text-sm text-gray-900 border border-gray-200">{item.productName}</td>
                    <td className="px-4 py-3 text-sm text-gray-900 border border-gray-200">{item.hsnCode}</td>
                    <td className="px-4 py-3 text-sm text-gray-900 border border-gray-200">{item.quantity}</td>
                    <td className="px-4 py-3 text-sm text-gray-900 border border-gray-200">{item.unitOfMeasure}</td>
                    <td className="px-4 py-3 text-sm text-gray-900 border border-gray-200">{selectedInvoice.currency} {item.unitPrice.toLocaleString()}</td>
                    <td className="px-4 py-3 text-sm text-gray-900 border border-gray-200">{selectedInvoice.currency} {item.totalPrice.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="flex justify-end">
            <div className="w-80">
              <div className="flex justify-between py-2">
                <span className="text-gray-600">Subtotal:</span>
                <span className="font-medium">{selectedInvoice.currency} {selectedInvoice.subtotal.toLocaleString()}</span>
              </div>
              
              <div className="border-t border-gray-200 pt-2 mt-2">
                <div className="text-sm text-gray-600 mb-2">Export Charges:</div>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span>Documentation:</span>
                    <span>{selectedInvoice.currency} {selectedInvoice.exportCharges.documentation.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Customs:</span>
                    <span>{selectedInvoice.currency} {selectedInvoice.exportCharges.customs.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Shipping:</span>
                    <span>{selectedInvoice.currency} {selectedInvoice.exportCharges.shipping.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Insurance:</span>
                    <span>{selectedInvoice.currency} {selectedInvoice.exportCharges.insurance.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Banking:</span>
                    <span>{selectedInvoice.currency} {selectedInvoice.exportCharges.banking.toLocaleString()}</span>
                  </div>
                </div>
              </div>
              
              <div className="flex justify-between py-2 border-t border-gray-200 mt-2">
                <span className="text-gray-600">Total Charges:</span>
                <span className="font-medium">{selectedInvoice.currency} {selectedInvoice.totalCharges.toLocaleString()}</span>
              </div>
              
              <div className="flex justify-between py-3 border-t-2 border-gray-900 mt-2 text-lg font-bold">
                <span>GRAND TOTAL:</span>
                <span>{selectedInvoice.currency} {selectedInvoice.grandTotal.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Proforma Invoice Generator</h1>
              <p className="text-gray-600">Create and manage export quotations</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex space-x-8">
          {/* Sidebar */}
          <div className="w-64 bg-white rounded-lg shadow p-6">
            <nav className="space-y-2">
              {tabs.map((tab) => {
                const Icon = tab.icon
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center space-x-3 px-4 py-2 rounded-lg text-left ${
                      activeTab === tab.id
                        ? 'bg-blue-50 text-blue-700 border border-blue-200'
                        : 'text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{tab.label}</span>
                  </button>
                )
              })}
            </nav>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {activeTab === 'create' && renderCreateForm()}
            {activeTab === 'invoices' && renderInvoicesList()}
            {activeTab === 'view' && renderInvoiceView()}
          </div>
        </div>
      </div>
    </div>
  )
}
