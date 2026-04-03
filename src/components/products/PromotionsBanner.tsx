'use client'

import { useState, useEffect } from 'react'
import { Tag, X, Sparkles } from 'lucide-react'

interface ActivePromotion {
  id: string
  category: string
  discountPercent: number
  label: string
  description: string
  badge: string
  badgeColor: string
}

export default function PromotionsBanner() {
  const [promotions, setPromotions] = useState<ActivePromotion[]>([])
  const [dismissed, setDismissed] = useState<string[]>([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    async function fetchPromotions() {
      try {
        const res = await fetch('/api/promotions')
        const data = await res.json()
        if (data.success && data.promotions?.length > 0) {
          setPromotions(data.promotions)
        }
      } catch (e) {
        // Silently fail — promotions are non-critical
      } finally {
        setLoaded(true)
      }
    }
    fetchPromotions()
  }, [])

  const visiblePromotions = promotions.filter(p => !dismissed.includes(p.id))

  if (!loaded || visiblePromotions.length === 0) return null

  return (
    <div className="bg-gradient-to-r from-heritage-maroon via-heritage-burgundy to-heritage-maroon">
      <div className="container-max py-3 sm:py-4">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Sparkles className="w-4 h-4 text-accent-gold animate-pulse" />
          <span className="text-xs sm:text-sm font-bold text-accent-gold tracking-wide uppercase">
            Live Promotions
          </span>
          <Sparkles className="w-4 h-4 text-accent-gold animate-pulse" />
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          {visiblePromotions.map(promo => (
            <div
              key={promo.id}
              className="relative group flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 px-4 py-2 rounded-full text-white text-xs sm:text-sm transition-all hover:bg-white/20"
            >
              <Tag className="w-3.5 h-3.5 text-accent-gold flex-shrink-0" />
              <span className="font-semibold">{promo.label}</span>
              <button
                onClick={() => setDismissed(prev => [...prev, promo.id])}
                className="ml-1 opacity-0 group-hover:opacity-100 transition-opacity text-white/50 hover:text-white"
                aria-label="Dismiss promotion"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
