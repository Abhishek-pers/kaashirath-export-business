'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import AdminNavigation from '@/components/admin/AdminNavigation'
import {
  ArrowLeft, TrendingUp, TrendingDown, Target, Zap,
  DollarSign, Package, BarChart3, RefreshCw, CheckCircle,
  AlertTriangle, ChevronRight, Percent, Volume2
} from 'lucide-react'

interface ProductLineMetrics {
  category: string
  label: string
  emoji: string
  totalRevenue: number
  totalOrders: number
  previousRevenue: number
  previousOrders: number
  productCount: number
  avgPrice: number
  growthRate: number
  relativeMarketShare: number
  quadrant: 'star' | 'cashCow' | 'questionMark' | 'dog'
}

interface BCGStrategy {
  id: string
  quadrant: string
  category: string
  strategyType: string
  action: string
  discountPercent?: number
  description: string
  isActive: boolean
  createdAt: string
  expiresAt?: string
}

interface ActivePromotion {
  id: string
  category: string
  discountPercent: number
  label: string
  description: string
  badge: string
  badgeColor: string
}

const QUADRANT_META: Record<string, {
  label: string; emoji: string; color: string; bgClass: string;
  borderClass: string; textClass: string; description: string; strategies: string[]
}> = {
  star: {
    label: 'Stars', emoji: '⭐', color: '#22c55e',
    bgClass: 'bg-green-50', borderClass: 'border-green-400', textClass: 'text-green-700',
    description: 'High growth + High share — Invest aggressively, scale supply, brand building',
    strategies: ['investment', 'branding', 'ads'],
  },
  cashCow: {
    label: 'Cash Cows', emoji: '🐄', color: '#3b82f6',
    bgClass: 'bg-blue-50', borderClass: 'border-blue-400', textClass: 'text-blue-700',
    description: 'Low growth + High share — Maximize revenue with discounts & volume deals',
    strategies: ['discount', 'ads', 'reduce'],
  },
  questionMark: {
    label: 'Question Marks', emoji: '❓', color: '#eab308',
    bgClass: 'bg-yellow-50', borderClass: 'border-yellow-400', textClass: 'text-yellow-700',
    description: 'High growth + Low share — Experiment with promos, decide to scale or kill',
    strategies: ['experiment', 'discount', 'ads'],
  },
  dog: {
    label: 'Dogs', emoji: '🐶', color: '#ef4444',
    bgClass: 'bg-red-50', borderClass: 'border-red-400', textClass: 'text-red-700',
    description: 'Low growth + Low share — Reduce investment, consider removal',
    strategies: ['reduce'],
  },
}

const STRATEGY_ACTIONS: Record<string, { label: string; icon: string; description: string }> = {
  discount: { label: 'Offer Discount', icon: '🏷️', description: 'Apply percentage discount to attract volume buyers' },
  ads: { label: 'Increase Ads', icon: '📢', description: 'Boost visibility with targeted advertising campaigns' },
  investment: { label: 'Invest & Scale', icon: '📈', description: 'Invest in supply chain and quality improvements' },
  branding: { label: 'Brand Building', icon: '🎨', description: 'Strengthen brand identity and premium positioning' },
  experiment: { label: 'Run Experiment', icon: '🧪', description: 'Test with small promos to evaluate market potential' },
  reduce: { label: 'Reduce Spend', icon: '✂️', description: 'Cut costs and redirect budget to better lines' },
}

export default function BCGMatrixPage() {
  const [matrix, setMatrix] = useState<ProductLineMetrics[]>([])
  const [strategies, setStrategies] = useState<BCGStrategy[]>([])
  const [promotions, setPromotions] = useState<ActivePromotion[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedProduct, setSelectedProduct] = useState<ProductLineMetrics | null>(null)
  const [showStrategyPanel, setShowStrategyPanel] = useState(false)
  const [discountValue, setDiscountValue] = useState(10)
  const [strategyDescription, setStrategyDescription] = useState('')
  const [applying, setApplying] = useState(false)
  const [successMsg, setSuccessMsg] = useState('')

  const fetchData = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/bcg')
      const data = await res.json()
      if (data.success) {
        setMatrix(data.matrix)
        setStrategies(data.strategies)
        setPromotions(data.promotions)
      }
    } catch (e) {
      console.error('Failed to fetch BCG data', e)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { fetchData() }, [fetchData])

  const applyStrategy = async (strategyType: string) => {
    if (!selectedProduct) return
    setApplying(true)
    setSuccessMsg('')
    try {
      const res = await fetch('/api/admin/bcg', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: selectedProduct.category,
          quadrant: selectedProduct.quadrant,
          strategyType,
          discountPercent: strategyType === 'discount' ? discountValue : undefined,
          description: strategyDescription || STRATEGY_ACTIONS[strategyType]?.description || '',
        }),
      })
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}))
        setSuccessMsg(`❌ Failed: ${errorData.error || `Server returned ${res.status}`}`)
        setTimeout(() => setSuccessMsg(''), 5000)
        return
      }
      const data = await res.json()
      if (data.success) {
        setSuccessMsg(`✅ ${STRATEGY_ACTIONS[strategyType]?.label} applied to ${selectedProduct.label}!`)
        setTimeout(() => setSuccessMsg(''), 4000)
        await fetchData()
        setShowStrategyPanel(false)
        setStrategyDescription('')
      } else {
        setSuccessMsg(`❌ Failed: ${data.error || 'Unknown error'}`)
        setTimeout(() => setSuccessMsg(''), 5000)
      }
    } catch (e) {
      console.error('Failed to apply strategy', e)
      setSuccessMsg('❌ Network error — make sure the server is running and try again.')
      setTimeout(() => setSuccessMsg(''), 5000)
    } finally {
      setApplying(false)
    }
  }

  const deactivateStrategy = async (id: string) => {
    await fetch(`/api/admin/bcg?id=${id}`, { method: 'DELETE' })
    fetchData()
  }

  // Group products by quadrant
  const quadrants = {
    star: matrix.filter(p => p.quadrant === 'star'),
    cashCow: matrix.filter(p => p.quadrant === 'cashCow'),
    questionMark: matrix.filter(p => p.quadrant === 'questionMark'),
    dog: matrix.filter(p => p.quadrant === 'dog'),
  }

  const formatCurrency = (n: number) => {
    if (n >= 1000000) return `₹${(n / 1000000).toFixed(1)}M`
    if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`
    if (n >= 1000) return `₹${(n / 1000).toFixed(0)}K`
    return `₹${n}`
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="container-max">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center py-4 sm:py-6 gap-4">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <Link href="/admin" className="text-gray-400 hover:text-gray-600"><ArrowLeft className="w-5 h-5" /></Link>
                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">BCG Matrix Strategy</h1>
              </div>
              <p className="text-sm sm:text-base text-gray-600 ml-8">
                Classify product lines and apply growth strategies — discounts flow to customers in real time
              </p>
            </div>
            <button onClick={fetchData} className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-lg text-sm transition-colors">
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Refresh
            </button>
          </div>
        </div>
      </div>

      <AdminNavigation />

      <div className="container-max py-6 sm:py-8 space-y-8">
        {/* Success Banner */}
        {successMsg && (
          <div className="bg-green-50 border border-green-200 text-green-800 px-6 py-4 rounded-xl flex items-center gap-3 animate-pulse">
            <CheckCircle className="w-5 h-5 flex-shrink-0" /> {successMsg}
          </div>
        )}

        {/* ═══════════════════════════════ BCG QUADRANT CHART ═══════════════════════════════ */}
        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Target className="w-5 h-5 text-heritage-burgundy" /> BCG Matrix — Product Line Classification
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(['star', 'cashCow', 'questionMark', 'dog'] as const).map(q => {
              const meta = QUADRANT_META[q]
              const items = quadrants[q]
              return (
                <div
                  key={q}
                  className={`${meta.bgClass} border-2 ${meta.borderClass} rounded-2xl p-5 sm:p-6 transition-shadow hover:shadow-lg`}
                >
                  {/* Quadrant Header */}
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">{meta.emoji}</span>
                      <h3 className={`text-lg font-bold ${meta.textClass}`}>{meta.label}</h3>
                    </div>
                    <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${meta.bgClass} ${meta.textClass} border ${meta.borderClass}`}>
                      {items.length} {items.length === 1 ? 'line' : 'lines'}
                    </span>
                  </div>

                  <p className="text-xs text-gray-500 mb-4">{meta.description}</p>

                  {/* Product Line Cards */}
                  <div className="space-y-3">
                    {items.map(product => {
                      const activeStrats = strategies.filter(s => s.category === product.category && s.isActive)
                      return (
                        <div
                          key={product.category}
                          className={`bg-white rounded-xl p-4 border cursor-pointer transition-all hover:shadow-md ${
                            selectedProduct?.category === product.category ? 'ring-2 ring-heritage-burgundy shadow-md' : 'border-gray-200'
                          }`}
                          onClick={() => {
                            setSelectedProduct(product)
                            setShowStrategyPanel(true)
                          }}
                        >
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2">
                              <span className="text-xl">{product.emoji}</span>
                              <span className="font-semibold text-gray-900">{product.label}</span>
                            </div>
                            <ChevronRight className="w-4 h-4 text-gray-400" />
                          </div>

                          <div className="grid grid-cols-3 gap-2 text-center">
                            <div>
                              <div className="text-sm font-bold text-gray-900">{formatCurrency(product.totalRevenue)}</div>
                              <div className="text-[10px] text-gray-500">Revenue</div>
                            </div>
                            <div>
                              <div className={`text-sm font-bold flex items-center justify-center gap-0.5 ${product.growthRate >= 0.15 ? 'text-green-600' : product.growthRate >= 0 ? 'text-yellow-600' : 'text-red-600'}`}>
                                {product.growthRate >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                                {(product.growthRate * 100).toFixed(0)}%
                              </div>
                              <div className="text-[10px] text-gray-500">Growth</div>
                            </div>
                            <div>
                              <div className="text-sm font-bold text-gray-900">{product.totalOrders}</div>
                              <div className="text-[10px] text-gray-500">Orders</div>
                            </div>
                          </div>

                          {/* Active strategies badges */}
                          {activeStrats.length > 0 && (
                            <div className="mt-3 flex flex-wrap gap-1.5">
                              {activeStrats.map(s => (
                                <span key={s.id} className="inline-flex items-center gap-1 text-[10px] font-medium bg-heritage-burgundy/10 text-heritage-burgundy px-2 py-0.5 rounded-full">
                                  {STRATEGY_ACTIONS[s.strategyType]?.icon} {STRATEGY_ACTIONS[s.strategyType]?.label}
                                  {s.discountPercent ? ` ${s.discountPercent}%` : ''}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      )
                    })}
                    {items.length === 0 && (
                      <p className="text-sm text-gray-400 text-center py-4">No product lines in this quadrant</p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* ═══════════════════════════════ STRATEGY PANEL ═══════════════════════════════ */}
        {showStrategyPanel && selectedProduct && (
          <section className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
            <div className="bg-gradient-to-r from-heritage-maroon to-heritage-burgundy text-white p-5 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-bold flex items-center gap-2">
                    <Zap className="w-5 h-5" /> Apply Strategy — {selectedProduct.emoji} {selectedProduct.label}
                  </h3>
                  <p className="text-sm text-white/70 mt-1">
                    Quadrant: {QUADRANT_META[selectedProduct.quadrant]?.emoji} {QUADRANT_META[selectedProduct.quadrant]?.label} •
                    Growth: {(selectedProduct.growthRate * 100).toFixed(0)}% •
                    Share: {(selectedProduct.relativeMarketShare * 100).toFixed(0)}%
                  </p>
                </div>
                <button onClick={() => setShowStrategyPanel(false)} className="text-white/60 hover:text-white text-2xl">×</button>
              </div>
            </div>

            <div className="p-5 sm:p-6">
              {/* Recommended strategies */}
              <h4 className="text-sm font-semibold text-gray-700 mb-3 uppercase tracking-wide">Recommended Actions</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                {QUADRANT_META[selectedProduct.quadrant]?.strategies.map(stratKey => {
                  const action = STRATEGY_ACTIONS[stratKey]
                  if (!action) return null
                  return (
                    <div key={stratKey} className="border border-gray-200 rounded-xl p-4 hover:border-heritage-burgundy transition-colors">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xl">{action.icon}</span>
                        <h5 className="font-semibold text-gray-900">{action.label}</h5>
                      </div>
                      <p className="text-xs text-gray-500 mb-3">{action.description}</p>

                      {/* Discount slider */}
                      {stratKey === 'discount' && (
                        <div className="mb-3">
                          <label className="text-xs font-medium text-gray-600 mb-1 block">
                            Discount: <span className="text-heritage-burgundy font-bold">{discountValue}%</span>
                          </label>
                          <input
                            type="range"
                            min={5}
                            max={50}
                            step={5}
                            value={discountValue}
                            onChange={(e) => setDiscountValue(Number(e.target.value))}
                            className="w-full accent-heritage-burgundy"
                          />
                          <div className="flex justify-between text-[10px] text-gray-400">
                            <span>5%</span><span>25%</span><span>50%</span>
                          </div>
                        </div>
                      )}

                      {/* Custom note */}
                      <input
                        type="text"
                        placeholder="Optional note..."
                        value={strategyDescription}
                        onChange={(e) => setStrategyDescription(e.target.value)}
                        className="w-full text-xs border border-gray-200 rounded-lg px-3 py-2 mb-3 focus:ring-1 focus:ring-heritage-burgundy focus:border-heritage-burgundy"
                      />

                      <button
                        onClick={() => applyStrategy(stratKey)}
                        disabled={applying}
                        className="w-full bg-heritage-burgundy hover:bg-heritage-maroon text-white text-xs font-semibold py-2.5 rounded-lg transition-colors disabled:opacity-50"
                      >
                        {applying ? 'Applying...' : `Apply ${action.label}`}
                      </button>
                    </div>
                  )
                })}
              </div>

              {/* Info callout */}
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-amber-800">
                  <strong>How it works:</strong> When you apply a <em>discount</em> strategy, it becomes a live promotion
                  visible to customers on the Products page. Customers logged in will see a promotional banner with the
                  discount for this product category. Other strategies (ads, branding, investment) are recorded for internal
                  decision tracking.
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ═══════════════════════════════ ACTIVE PROMOTIONS ═══════════════════════════════ */}
        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Percent className="w-5 h-5 text-heritage-burgundy" /> Active Customer Promotions
          </h2>

          {promotions.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
              <DollarSign className="w-10 h-10 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No active promotions. Apply a discount strategy above to create one.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {promotions.map(promo => {
                const strategy = strategies.find(s => s.id === promo.id)
                return (
                  <div key={promo.id} className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-medium px-2.5 py-1 rounded-full bg-heritage-burgundy/10 text-heritage-burgundy">
                        {promo.badge}
                      </span>
                      <span className="text-2xl font-bold text-green-600">{promo.discountPercent}%</span>
                    </div>
                    <h4 className="font-semibold text-gray-900 mb-1">{promo.label}</h4>
                    <p className="text-xs text-gray-500 mb-4">{promo.description}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-gray-400">Visible to all customers</span>
                      <button
                        onClick={() => deactivateStrategy(promo.id)}
                        className="text-xs text-red-500 hover:text-red-700 font-medium"
                      >
                        Deactivate
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>

        {/* ═══════════════════════════════ STRATEGY HISTORY ═══════════════════════════════ */}
        <section>
          <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-heritage-burgundy" /> Strategy History
          </h2>

          <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="text-left py-3 px-4 font-semibold text-gray-600">Category</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-600">Quadrant</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-600">Strategy</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-600">Discount</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-600">Status</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-600">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {strategies.length === 0 ? (
                    <tr><td colSpan={6} className="text-center py-8 text-gray-400">No strategies applied yet</td></tr>
                  ) : (
                    strategies.slice().reverse().map(s => (
                      <tr key={s.id} className="border-b last:border-0 hover:bg-gray-50">
                        <td className="py-3 px-4 font-medium text-gray-900">{s.category}</td>
                        <td className="py-3 px-4">
                          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${QUADRANT_META[s.quadrant]?.bgClass} ${QUADRANT_META[s.quadrant]?.textClass}`}>
                            {QUADRANT_META[s.quadrant]?.emoji} {QUADRANT_META[s.quadrant]?.label}
                          </span>
                        </td>
                        <td className="py-3 px-4">{STRATEGY_ACTIONS[s.strategyType]?.icon} {STRATEGY_ACTIONS[s.strategyType]?.label}</td>
                        <td className="py-3 px-4">{s.discountPercent ? `${s.discountPercent}%` : '—'}</td>
                        <td className="py-3 px-4">
                          {s.isActive
                            ? <span className="text-xs font-medium text-green-700 bg-green-50 px-2 py-0.5 rounded-full">Active</span>
                            : <span className="text-xs font-medium text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">Inactive</span>
                          }
                        </td>
                        <td className="py-3 px-4 text-xs text-gray-400">{new Date(s.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
