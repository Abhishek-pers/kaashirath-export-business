/**
 * BCG Matrix Engine
 * 
 * Classifies product lines into BCG quadrants (Star, Cash Cow, Question Mark, Dog)
 * based on market growth rate and relative market share.
 * Provides strategy recommendations and discount/promotion actions.
 */

export type BCGQuadrant = 'star' | 'cashCow' | 'questionMark' | 'dog'

export interface ProductLineMetrics {
  category: string
  label: string
  emoji: string
  totalRevenue: number
  totalOrders: number
  previousRevenue: number
  previousOrders: number
  productCount: number
  avgPrice: number
  growthRate: number        // computed
  relativeMarketShare: number // computed
  quadrant: BCGQuadrant       // computed
}

export interface BCGStrategy {
  id: string
  quadrant: BCGQuadrant
  category: string
  strategyType: 'discount' | 'ads' | 'investment' | 'branding' | 'experiment' | 'reduce'
  action: string
  discountPercent?: number
  description: string
  isActive: boolean
  createdAt: string
  expiresAt?: string
}

export interface ActivePromotion {
  id: string
  category: string
  discountPercent: number
  label: string
  description: string
  badge: string
  badgeColor: string
  expiresAt?: string
}

export const QUADRANT_META: Record<BCGQuadrant, {
  label: string
  emoji: string
  color: string
  bgColor: string
  borderColor: string
  textColor: string
  description: string
  strategies: string[]
}> = {
  star: {
    label: 'Stars',
    emoji: '⭐',
    color: '#22c55e',
    bgColor: 'bg-green-50',
    borderColor: 'border-green-400',
    textColor: 'text-green-700',
    description: 'High growth + High share — Invest aggressively, scale supply, brand building',
    strategies: ['investment', 'branding', 'ads'],
  },
  cashCow: {
    label: 'Cash Cows',
    emoji: '🐄',
    color: '#3b82f6',
    bgColor: 'bg-blue-50',
    borderColor: 'border-blue-400',
    textColor: 'text-blue-700',
    description: 'Low growth + High share — Maximize revenue with discounts & volume deals',
    strategies: ['discount', 'ads', 'reduce'],
  },
  questionMark: {
    label: 'Question Marks',
    emoji: '❓',
    color: '#eab308',
    bgColor: 'bg-yellow-50',
    borderColor: 'border-yellow-400',
    textColor: 'text-yellow-700',
    description: 'High growth + Low share — Experiment with promos, decide to scale or kill',
    strategies: ['experiment', 'discount', 'ads'],
  },
  dog: {
    label: 'Dogs',
    emoji: '🐶',
    color: '#ef4444',
    bgColor: 'bg-red-50',
    borderColor: 'border-red-400',
    textColor: 'text-red-700',
    description: 'Low growth + Low share — Reduce investment, consider removal',
    strategies: ['reduce'],
  },
}

export const STRATEGY_ACTIONS: Record<string, { label: string; icon: string; description: string }> = {
  discount: { label: 'Offer Discount', icon: '🏷️', description: 'Apply percentage discount to attract volume buyers' },
  ads: { label: 'Increase Ads', icon: '📢', description: 'Boost visibility with targeted advertising campaigns' },
  investment: { label: 'Invest & Scale', icon: '📈', description: 'Invest in supply chain, inventory, and quality improvements' },
  branding: { label: 'Brand Building', icon: '🎨', description: 'Strengthen brand identity and premium positioning' },
  experiment: { label: 'Run Experiment', icon: '🧪', description: 'Test with small promos to evaluate market potential' },
  reduce: { label: 'Reduce Spend', icon: '✂️', description: 'Cut costs and redirect budget to higher-performing lines' },
}

const CATEGORY_CONFIG: Record<string, { label: string; emoji: string }> = {
  textiles: { label: 'Textiles & Handloom', emoji: '🧵' },
  garments: { label: 'Traditional Garments', emoji: '👔' },
  spices: { label: 'Spices & Flavours', emoji: '🌶️' },
  vegetables: { label: 'Fresh Vegetables', emoji: '🥬' },
  grains: { label: 'Grains & Cereals', emoji: '🌾' },
  handloom: { label: 'Handloom Products', emoji: '🪡' },
}

// Simulated order data for each category (would come from a real DB)
function getSimulatedMetrics(): Omit<ProductLineMetrics, 'growthRate' | 'relativeMarketShare' | 'quadrant'>[] {
  return [
    {
      category: 'textiles',
      label: CATEGORY_CONFIG.textiles.label,
      emoji: CATEGORY_CONFIG.textiles.emoji,
      totalRevenue: 3250000,
      totalOrders: 245,
      previousRevenue: 2100000,
      previousOrders: 180,
      productCount: 42,
      avgPrice: 1200,
    },
    {
      category: 'spices',
      label: CATEGORY_CONFIG.spices.label,
      emoji: CATEGORY_CONFIG.spices.emoji,
      totalRevenue: 2800000,
      totalOrders: 320,
      previousRevenue: 2650000,
      previousOrders: 300,
      productCount: 28,
      avgPrice: 580,
    },
    {
      category: 'garments',
      label: CATEGORY_CONFIG.garments.label,
      emoji: CATEGORY_CONFIG.garments.emoji,
      totalRevenue: 1800000,
      totalOrders: 150,
      previousRevenue: 1200000,
      previousOrders: 95,
      productCount: 35,
      avgPrice: 2500,
    },
    {
      category: 'vegetables',
      label: CATEGORY_CONFIG.vegetables.label,
      emoji: CATEGORY_CONFIG.vegetables.emoji,
      totalRevenue: 900000,
      totalOrders: 85,
      previousRevenue: 750000,
      previousOrders: 70,
      productCount: 18,
      avgPrice: 45,
    },
    {
      category: 'grains',
      label: CATEGORY_CONFIG.grains.label,
      emoji: CATEGORY_CONFIG.grains.emoji,
      totalRevenue: 1200000,
      totalOrders: 110,
      previousRevenue: 1150000,
      previousOrders: 105,
      productCount: 15,
      avgPrice: 350,
    },
    {
      category: 'handloom',
      label: CATEGORY_CONFIG.handloom.label,
      emoji: CATEGORY_CONFIG.handloom.emoji,
      totalRevenue: 650000,
      totalOrders: 45,
      previousRevenue: 620000,
      previousOrders: 40,
      productCount: 12,
      avgPrice: 4200,
    },
  ]
}

/**
 * Compute growth rate: (current - previous) / previous
 */
function computeGrowthRate(current: number, previous: number): number {
  if (previous === 0) return current > 0 ? 1 : 0
  return (current - previous) / previous
}

/**
 * Compute relative market share: line_revenue / max_line_revenue
 */
function computeRelativeMarketShare(revenue: number, maxRevenue: number): number {
  if (maxRevenue === 0) return 0
  return revenue / maxRevenue
}

/**
 * Classify into BCG quadrant using threshold-based rules
 */
function classifyQuadrant(growthRate: number, relativeShare: number): BCGQuadrant {
  const GROWTH_THRESHOLD = 0.15  // 15% growth is "high"
  const SHARE_THRESHOLD = 0.45   // 45% relative share is "high"

  const highGrowth = growthRate >= GROWTH_THRESHOLD
  const highShare = relativeShare >= SHARE_THRESHOLD

  if (highGrowth && highShare) return 'star'
  if (!highGrowth && highShare) return 'cashCow'
  if (highGrowth && !highShare) return 'questionMark'
  return 'dog'
}

/**
 * Main function: compute full BCG matrix from product data
 */
export function computeBCGMatrix(): ProductLineMetrics[] {
  const raw = getSimulatedMetrics()
  const maxRevenue = Math.max(...raw.map(r => r.totalRevenue))

  return raw.map(line => {
    const growthRate = computeGrowthRate(line.totalRevenue, line.previousRevenue)
    const relativeMarketShare = computeRelativeMarketShare(line.totalRevenue, maxRevenue)
    const quadrant = classifyQuadrant(growthRate, relativeMarketShare)

    return {
      ...line,
      growthRate,
      relativeMarketShare,
      quadrant,
    }
  })
}

/**
 * Convert active strategies into customer-visible promotions
 */
export function getActivePromotions(strategies: BCGStrategy[]): ActivePromotion[] {
  return strategies
    .filter(s => s.isActive && s.strategyType === 'discount' && s.discountPercent && s.discountPercent > 0)
    .map(s => {
      const meta = QUADRANT_META[s.quadrant]
      const catConfig = CATEGORY_CONFIG[s.category] || { label: s.category, emoji: '📦' }
      return {
        id: s.id,
        category: s.category,
        discountPercent: s.discountPercent!,
        label: `${s.discountPercent}% Off ${catConfig.label}`,
        description: s.description,
        badge: meta.emoji + ' ' + meta.label + ' Deal',
        badgeColor: meta.color,
        expiresAt: s.expiresAt,
      }
    })
}
