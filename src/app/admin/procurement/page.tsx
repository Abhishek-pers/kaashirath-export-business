'use client'

import { useState, useEffect } from 'react'
import { 
  Users, Package, TrendingUp, MapPin, DollarSign, 
  Filter, Search, Download, FileText, Calculator,
  Clock, AlertTriangle, CheckCircle, Eye, Settings,
  BarChart3, PieChart, ArrowUpDown, Zap
} from 'lucide-react'

interface SupplierProduct {
  id: string
  supplierId: string
  supplierCompany: string
  name: string
  category: string
  basePrice: number
  sellingPrice: number
  margin: number
  unit: string
  moq: number
  availability: number
  leadTime: string
  location: {
    city: string
    state: string
    country: string
  }
  qualityCertifications: string[]
  rating: number
  isVerified: boolean
}

interface ProcurementPlan {
  id: string
  clientOrder: any
  products: {
    productName: string
    quantity: number
    requiredBy: string
    maxBudget: number
    recommendations: SupplierProduct[]
    selectedSupplier?: SupplierProduct
    totalCost?: number
  }[]
  totalBudget: number
  optimizedCost: number
  savings: number
  status: 'draft' | 'analyzing' | 'ready' | 'approved'
  createdAt: string
}

export default function ProcurementPlanning() {
  const [activeTab, setActiveTab] = useState('dashboard')
  const [plans, setPlans] = useState<ProcurementPlan[]>([])
  const [suppliers, setSuppliers] = useState<any[]>([])
  const [products, setProducts] = useState<SupplierProduct[]>([])
  const [selectedPlan, setSelectedPlan] = useState<ProcurementPlan | null>(null)

  // Filters and search
  const [filters, setFilters] = useState({
    category: '',
    location: '',
    priceRange: '',
    rating: '',
    search: ''
  })

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'planning', label: 'Create Plan', icon: Calculator },
    { id: 'suppliers', label: 'Supplier Network', icon: Users },
    { id: 'products', label: 'Product Catalog', icon: Package },
    { id: 'analytics', label: 'Cost Analytics', icon: TrendingUp }
  ]

  // Mock data
  useEffect(() => {
    setProducts([
      {
        id: 'PROD1',
        supplierId: 'SUP001',
        supplierCompany: 'Gujarat Textiles',
        name: 'Cotton Fabric',
        category: 'Textiles',
        basePrice: 450,
        sellingPrice: 562,
        margin: 25,
        unit: 'meter',
        moq: 100,
        availability: 5000,
        leadTime: '7-10 days',
        location: { city: 'Ahmedabad', state: 'Gujarat', country: 'India' },
        qualityCertifications: ['OEKO-TEX', 'GOTS'],
        rating: 4.8,
        isVerified: true
      },
      {
        id: 'PROD2',
        supplierId: 'SUP002',
        supplierCompany: 'Karnataka Cottons',
        name: 'Cotton Fabric',
        category: 'Textiles',
        basePrice: 420,
        sellingPrice: 525,
        margin: 25,
        unit: 'meter',
        moq: 200,
        availability: 3000,
        leadTime: '10-12 days',
        location: { city: 'Bengaluru', state: 'Karnataka', country: 'India' },
        qualityCertifications: ['OEKO-TEX'],
        rating: 4.5,
        isVerified: true
      },
      {
        id: 'PROD3',
        supplierId: 'SUP003',
        supplierCompany: 'Kerala Spices Co',
        name: 'Turmeric Powder',
        category: 'Spices',
        basePrice: 280,
        sellingPrice: 350,
        margin: 25,
        unit: 'kg',
        moq: 50,
        availability: 1000,
        leadTime: '3-5 days',
        location: { city: 'Kochi', state: 'Kerala', country: 'India' },
        qualityCertifications: ['FSSAI', 'Organic'],
        rating: 4.9,
        isVerified: true
      }
    ])

    setSuppliers([
      {
        id: 'SUP001',
        companyName: 'Gujarat Textiles',
        location: 'Ahmedabad, Gujarat',
        categories: ['Textiles', 'Cotton'],
        productsCount: 45,
        rating: 4.8,
        isVerified: true,
        totalOrders: 127,
        onTimeDelivery: 98
      },
      {
        id: 'SUP002',
        companyName: 'Karnataka Cottons',
        location: 'Bengaluru, Karnataka',
        categories: ['Textiles', 'Cotton'],
        productsCount: 32,
        rating: 4.5,
        isVerified: true,
        totalOrders: 89,
        onTimeDelivery: 94
      },
      {
        id: 'SUP003',
        companyName: 'Kerala Spices Co',
        location: 'Kochi, Kerala',
        categories: ['Spices', 'Organic'],
        productsCount: 28,
        rating: 4.9,
        isVerified: true,
        totalOrders: 156,
        onTimeDelivery: 99
      }
    ])
  }, [])

  const optimizeProcurement = (requirements: any[]) => {
    const optimizedPlan: any[] = []
    
    requirements.forEach(req => {
      // Find matching products
      const matchingProducts = products.filter(p => 
        p.name.toLowerCase().includes(req.productName.toLowerCase()) ||
        p.category.toLowerCase() === req.category?.toLowerCase()
      )

      // Sort by best value (considering price, quality, location)
      const recommendations = matchingProducts
        .map(p => ({
          ...p,
          score: calculateSupplierScore(p, req)
        }))
        .sort((a, b) => b.score - a.score)
        .slice(0, 3)

      optimizedPlan.push({
        ...req,
        recommendations,
        selectedSupplier: recommendations[0],
        totalCost: recommendations[0] ? recommendations[0].basePrice * req.quantity : 0
      })
    })

    return optimizedPlan
  }

  const calculateSupplierScore = (product: SupplierProduct, requirement: any) => {
    let score = 0
    
    // Price factor (40% weight)
    const priceScore = Math.max(0, 100 - (product.basePrice / requirement.maxBudget * 100))
    score += priceScore * 0.4

    // Quality factor (30% weight)
    const qualityScore = product.rating * 20 // Convert to 100 scale
    score += qualityScore * 0.3

    // Availability factor (20% weight)
    const availabilityScore = product.availability >= requirement.quantity ? 100 : 
      (product.availability / requirement.quantity) * 100
    score += availabilityScore * 0.2

    // Lead time factor (10% weight)
    const leadTimeDays = parseInt(product.leadTime.split('-')[0])
    const leadTimeScore = Math.max(0, 100 - leadTimeDays * 5)
    score += leadTimeScore * 0.1

    return score
  }

  const renderDashboard = () => (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <Users className="w-8 h-8 text-blue-600" />
            <div className="ml-4">
              <p className="text-sm text-gray-600">Active Suppliers</p>
              <p className="text-2xl font-bold text-gray-900">{suppliers.length}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <Package className="w-8 h-8 text-green-600" />
            <div className="ml-4">
              <p className="text-sm text-gray-600">Total Products</p>
              <p className="text-2xl font-bold text-gray-900">{products.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <Calculator className="w-8 h-8 text-purple-600" />
            <div className="ml-4">
              <p className="text-sm text-gray-600">Active Plans</p>
              <p className="text-2xl font-bold text-gray-900">{plans.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <TrendingUp className="w-8 h-8 text-orange-600" />
            <div className="ml-4">
              <p className="text-sm text-gray-600">Cost Savings</p>
              <p className="text-2xl font-bold text-gray-900">15.2%</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Plans */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Recent Procurement Plans</h3>
        </div>
        <div className="p-6">
          {plans.length === 0 ? (
            <div className="text-center py-8">
              <Calculator className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No procurement plans yet</p>
              <button
                onClick={() => setActiveTab('planning')}
                className="mt-4 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
              >
                Create First Plan
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {plans.map(plan => (
                <div key={plan.id} className="border rounded-lg p-4 hover:bg-gray-50">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-medium text-gray-900">Plan #{plan.id}</h4>
                      <p className="text-sm text-gray-600">
                        {plan.products.length} products • Budget: ₹{plan.totalBudget.toLocaleString()}
                      </p>
                    </div>
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      plan.status === 'ready' ? 'bg-green-100 text-green-800' :
                      plan.status === 'analyzing' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {plan.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )

  const renderPlanning = () => {
    const [requirements, setRequirements] = useState([
      { productName: '', category: '', quantity: 0, maxBudget: 0, requiredBy: '' }
    ])

    const addRequirement = () => {
      setRequirements([
        ...requirements,
        { productName: '', category: '', quantity: 0, maxBudget: 0, requiredBy: '' }
      ])
    }

    const updateRequirement = (index: number, field: string, value: any) => {
      const updated = [...requirements]
      updated[index] = { ...updated[index], [field]: value }
      setRequirements(updated)
    }

    const generatePlan = () => {
      const optimizedProducts = optimizeProcurement(requirements)
      const totalCost = optimizedProducts.reduce((sum, p) => sum + (p.totalCost || 0), 0)
      const totalBudget = requirements.reduce((sum, r) => sum + r.maxBudget, 0)
      
      const newPlan: ProcurementPlan = {
        id: `PLAN${Date.now()}`,
        clientOrder: {},
        products: optimizedProducts,
        totalBudget,
        optimizedCost: totalCost,
        savings: totalBudget - totalCost,
        status: 'ready',
        createdAt: new Date().toISOString()
      }

      setPlans([...plans, newPlan])
      setSelectedPlan(newPlan)
      alert('Procurement plan generated successfully!')
    }

    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900">Create Procurement Plan</h2>
          <button
            onClick={generatePlan}
            className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 flex items-center space-x-2"
          >
            <Zap className="w-4 h-4" />
            <span>Optimize Plan</span>
          </button>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Product Requirements</h3>
          
          <div className="space-y-4">
            {requirements.map((req, index) => (
              <div key={index} className="grid grid-cols-1 md:grid-cols-5 gap-4 p-4 border rounded-lg">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Product Name
                  </label>
                  <input
                    type="text"
                    value={req.productName}
                    onChange={(e) => updateRequirement(index, 'productName', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Cotton Fabric"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Category
                  </label>
                  <select
                    value={req.category}
                    onChange={(e) => updateRequirement(index, 'category', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Select Category</option>
                    <option value="Textiles">Textiles</option>
                    <option value="Spices">Spices</option>
                    <option value="Grains">Grains</option>
                    <option value="Vegetables">Vegetables</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Quantity
                  </label>
                  <input
                    type="number"
                    value={req.quantity}
                    onChange={(e) => updateRequirement(index, 'quantity', parseInt(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="1000"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Max Budget (₹)
                  </label>
                  <input
                    type="number"
                    value={req.maxBudget}
                    onChange={(e) => updateRequirement(index, 'maxBudget', parseFloat(e.target.value))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="500000"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Required By
                  </label>
                  <input
                    type="date"
                    value={req.requiredBy}
                    onChange={(e) => updateRequirement(index, 'requiredBy', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>
            ))}
          </div>

          <button
            onClick={addRequirement}
            className="mt-4 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 flex items-center space-x-2"
          >
            <span>+ Add Another Product</span>
          </button>
        </div>

        {/* Results */}
        {selectedPlan && (
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Optimization Results</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div className="text-center">
                <p className="text-sm text-gray-600">Total Budget</p>
                <p className="text-2xl font-bold text-gray-900">₹{selectedPlan.totalBudget.toLocaleString()}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600">Optimized Cost</p>
                <p className="text-2xl font-bold text-green-600">₹{selectedPlan.optimizedCost.toLocaleString()}</p>
              </div>
              <div className="text-center">
                <p className="text-sm text-gray-600">Savings</p>
                <p className="text-2xl font-bold text-blue-600">₹{selectedPlan.savings.toLocaleString()}</p>
              </div>
            </div>

            <div className="space-y-4">
              {selectedPlan.products.map((product, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start mb-4">
                    <h4 className="font-medium text-gray-900">{product.productName}</h4>
                    <span className="text-green-600 font-semibold">
                      Best Price: ₹{product.selectedSupplier?.basePrice}/unit
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {product.recommendations.slice(0, 3).map((supplier, idx) => (
                      <div 
                        key={supplier.id} 
                        className={`border rounded-lg p-3 ${idx === 0 ? 'border-green-500 bg-green-50' : 'border-gray-200'}`}
                      >
                        <div className="flex justify-between items-start mb-2">
                          <h5 className="font-medium text-gray-900">{supplier.supplierCompany}</h5>
                          {idx === 0 && <CheckCircle className="w-5 h-5 text-green-500" />}
                        </div>
                        <p className="text-sm text-gray-600 mb-1">₹{supplier.basePrice}/{supplier.unit}</p>
                        <p className="text-sm text-gray-600 mb-1">MOQ: {supplier.moq}</p>
                        <p className="text-sm text-gray-600">Rating: {supplier.rating}/5</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    )
  }

  const renderSuppliers = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Supplier Network</h2>
        <div className="flex space-x-4">
          <div className="relative">
            <Search className="w-5 h-5 absolute left-3 top-2.5 text-gray-400" />
            <input
              type="text"
              placeholder="Search suppliers..."
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
            <Filter className="w-4 h-4 inline mr-2" />
            Filters
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {suppliers.map(supplier => (
          <div key={supplier.id} className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-lg font-semibold text-gray-900">{supplier.companyName}</h3>
                {supplier.isVerified && (
                  <CheckCircle className="w-5 h-5 text-green-500" />
                )}
              </div>
              
              <div className="space-y-2 mb-4">
                <div className="flex items-center text-sm text-gray-600">
                  <MapPin className="w-4 h-4 mr-2" />
                  {supplier.location}
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <Package className="w-4 h-4 mr-2" />
                  {supplier.productsCount} products
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <Clock className="w-4 h-4 mr-2" />
                  {supplier.onTimeDelivery}% on-time delivery
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="flex text-yellow-400">
                    {[...Array(5)].map((_, i) => (
                      <span key={i} className={i < Math.floor(supplier.rating) ? 'text-yellow-400' : 'text-gray-300'}>★</span>
                    ))}
                  </div>
                  <span className="ml-1 text-sm text-gray-600">{supplier.rating}</span>
                </div>
                <button className="bg-blue-100 text-blue-700 px-3 py-1 rounded text-sm hover:bg-blue-200">
                  View Details
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )

  const renderProducts = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">Product Catalog</h2>
        <div className="flex space-x-4">
          <select className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
            <option value="">All Categories</option>
            <option value="Textiles">Textiles</option>
            <option value="Spices">Spices</option>
            <option value="Grains">Grains</option>
          </select>
          <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
            <ArrowUpDown className="w-4 h-4 inline mr-2" />
            Sort by Price
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map(product => (
          <div key={product.id} className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow">
            <div className="p-6">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-lg font-semibold text-gray-900">{product.name}</h3>
                <span className="text-sm text-gray-500">{product.category}</span>
              </div>
              
              <p className="text-sm text-gray-600 mb-2">{product.supplierCompany}</p>
              <p className="text-sm text-gray-600 mb-2">
                <MapPin className="w-4 h-4 inline mr-1" />
                {product.location.city}, {product.location.state}
              </p>
              
              <div className="flex justify-between items-center mb-4">
                <div>
                  <p className="text-lg font-bold text-blue-600">₹{product.basePrice}/{product.unit}</p>
                  <p className="text-sm text-gray-500">MOQ: {product.moq}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">Available: {product.availability}</p>
                  <p className="text-sm text-gray-600">{product.leadTime}</p>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <div className="flex text-yellow-400">
                    {[...Array(5)].map((_, i) => (
                      <span key={i} className={i < Math.floor(product.rating) ? 'text-yellow-400' : 'text-gray-300'}>★</span>
                    ))}
                  </div>
                  <span className="ml-1 text-sm text-gray-600">{product.rating}</span>
                </div>
                <button className="bg-green-100 text-green-700 px-3 py-1 rounded text-sm hover:bg-green-200">
                  Add to Plan
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Procurement Planning</h1>
              <p className="text-gray-600">Optimize supplier selection and cost management</p>
            </div>
            <button className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center space-x-2">
              <Download className="w-4 h-4" />
              <span>Export Report</span>
            </button>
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
            {activeTab === 'dashboard' && renderDashboard()}
            {activeTab === 'planning' && renderPlanning()}
            {activeTab === 'suppliers' && renderSuppliers()}
            {activeTab === 'products' && renderProducts()}
            {activeTab === 'analytics' && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Cost Analytics</h2>
                <p className="text-gray-600">Advanced analytics dashboard coming soon...</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
