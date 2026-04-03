'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import Link from 'next/link'
import Image from 'next/image'

interface Slide {
  id: number
  type: 'brand' | 'product'
  badge?: string
  badgeIcon?: string
  title: string
  titleHighlight: string
  description: string
  cta: { label: string; href: string }
  ctaSecondary: { label: string; href: string }
  stats: { value: string; label: string; sub: string; color: string }[]
  bgGradient: string
  overlayPattern: string
  accentEmoji: string
}

const slides: Slide[] = [
  {
    id: 0,
    type: 'brand',
    title: 'काशीरथ',
    titleHighlight: 'KAASHIRATH',
    description:
      '"From the Sacred Ghats of Varanasi-Kashi to Global Markets — We Export Excellence." Your trusted export partner specializing in premium handloom textiles, Banarasi sarees, traditional Indian spices, fresh organic vegetables, quality grains, and heritage garments.',
    cta: { label: 'Request Premium Quote', href: '/contact' },
    ctaSecondary: { label: 'View Heritage Collection', href: '/products' },
    stats: [
      { value: '500+', label: 'Products Exported', sub: 'Across 50+ Countries', color: 'text-accent-gold' },
      { value: '30%', label: 'Cost Savings', sub: 'Through Govt. Subsidies', color: 'text-yellow-300' },
      { value: 'ISO', label: 'Certified Quality', sub: 'International Standards', color: 'text-green-300' },
    ],
    bgGradient: 'from-heritage-maroon via-heritage-burgundy to-[#5a0f2a]',
    overlayPattern: 'radial-gradient(circle at 50% 30%, rgba(212,175,55,0.12) 0%, transparent 50%)',
    accentEmoji: '🕉️',
  },
  {
    id: 1,
    type: 'product',
    badge: 'Heritage of Varanasi-Kashi',
    badgeIcon: '🕉️',
    title: 'Premium Handloom',
    titleHighlight: 'Textiles & Sarees',
    description:
      'Authentic Banarasi silk sarees and handwoven textiles from master artisans of Kashi — carrying 3000+ years of weaving tradition to the world.',
    cta: { label: 'Explore Textiles', href: '/products' },
    ctaSecondary: { label: 'Request Quote', href: '/contact' },
    stats: [
      { value: '200+', label: 'Textile Varieties', sub: 'Silk, Cotton, Blends', color: 'text-accent-gold' },
      { value: '₹1.2K', label: 'Starting Price', sub: 'Per Piece MOQ 25', color: 'text-yellow-300' },
      { value: 'GI', label: 'Tagged Products', sub: 'Govt. Certified', color: 'text-green-300' },
    ],
    bgGradient: 'from-heritage-maroon via-heritage-burgundy to-[#5a0f2a]',
    overlayPattern: 'radial-gradient(circle at 80% 20%, rgba(212,175,55,0.15) 0%, transparent 50%)',
    accentEmoji: '🧵',
  },
  {
    id: 2,
    type: 'product',
    badge: 'Organic & Authentic',
    badgeIcon: '🌿',
    title: 'Traditional Indian',
    titleHighlight: 'Spices & Grains',
    description:
      'Premium turmeric, cardamom, basmati rice, and heritage grains from certified organic farms of Uttar Pradesh — farm to global table.',
    cta: { label: 'View Spices & Grains', href: '/products' },
    ctaSecondary: { label: 'Bulk Pricing', href: '/contact' },
    stats: [
      { value: '50+', label: 'Spice Varieties', sub: 'All FSSAI Certified', color: 'text-orange-300' },
      { value: '₹180', label: 'Per Kg Onwards', sub: 'MOQ 100 Kg', color: 'text-yellow-300' },
      { value: '30%', label: 'Cost Savings', sub: 'Govt. Subsidy', color: 'text-green-300' },
    ],
    bgGradient: 'from-[#8B4513] via-[#A0522D] to-[#6B3410]',
    overlayPattern: 'radial-gradient(circle at 20% 80%, rgba(255,140,0,0.15) 0%, transparent 50%)',
    accentEmoji: '🌶️',
  },
  {
    id: 3,
    type: 'product',
    badge: 'Farm Fresh Exports',
    badgeIcon: '🥬',
    title: 'Fresh Vegetables',
    titleHighlight: '& Organic Produce',
    description:
      'Export-quality onions, potatoes, tomatoes, and seasonal vegetables from UP farms — cold chain logistics ensuring freshness worldwide.',
    cta: { label: 'Fresh Produce Catalog', href: '/products' },
    ctaSecondary: { label: 'Shipping Info', href: '/contact' },
    stats: [
      { value: '1000+', label: 'Tons/Month', sub: 'Processing Capacity', color: 'text-emerald-300' },
      { value: '48hr', label: 'Dispatch Time', sub: 'Cold Chain Ready', color: 'text-cyan-300' },
      { value: 'ISO', label: 'Certified', sub: 'Quality Standards', color: 'text-green-300' },
    ],
    bgGradient: 'from-[#1a5c2e] via-[#2d7a45] to-[#145028]',
    overlayPattern: 'radial-gradient(circle at 70% 30%, rgba(80,200,120,0.12) 0%, transparent 50%)',
    accentEmoji: '🌾',
  },
  {
    id: 4,
    type: 'product',
    badge: 'Government Certified Exporter',
    badgeIcon: '🏛️',
    title: 'Global Export',
    titleHighlight: 'Partner from Kashi',
    description:
      'UP Government endorsed export company with subsidized pricing, international certifications, and a trusted network spanning 50+ countries.',
    cta: { label: 'Start Partnership', href: '/contact' },
    ctaSecondary: { label: 'Subsidy Details', href: '/government-subsidy' },
    stats: [
      { value: '50+', label: 'Countries Served', sub: 'Worldwide Reach', color: 'text-blue-300' },
      { value: '500+', label: 'Products', sub: 'Complete Catalog', color: 'text-amber-300' },
      { value: '24/7', label: 'Support', sub: 'Dedicated Team', color: 'text-purple-300' },
    ],
    bgGradient: 'from-[#1e3a5f] via-[#2c5282] to-[#1a365d]',
    overlayPattern: 'radial-gradient(circle at 50% 50%, rgba(66,153,225,0.1) 0%, transparent 60%)',
    accentEmoji: '🌍',
  },
]

export default function HeroCarousel() {
  const [current, setCurrent] = useState(0)
  const [isAnimating, setIsAnimating] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [logoError, setLogoError] = useState(false)
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const goTo = useCallback((index: number) => {
    if (isAnimating || index === current) return
    setIsAnimating(true)
    setTimeout(() => {
      setCurrent(index)
      setTimeout(() => setIsAnimating(false), 50)
    }, 350)
  }, [isAnimating, current])

  // Auto-advance — ref-based interval, no stale closures
  useEffect(() => {
    if (isPaused) {
      if (timerRef.current) clearInterval(timerRef.current)
      return
    }
    timerRef.current = setInterval(() => {
      setCurrent(prev => (prev + 1) % slides.length)
    }, 6000)

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [isPaused])

  const slide = slides[current]
  const isBrandSlide = slide.type === 'brand'

  return (
    <section
      className="relative w-full min-h-[100svh] overflow-hidden"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Background */}
      <div className={`absolute inset-0 bg-gradient-to-br ${slide.bgGradient} transition-all duration-700 ease-in-out`} />
      <div className="absolute inset-0" style={{ background: slide.overlayPattern }} />

      {/* Floating decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-20 -right-20 w-96 h-96 rounded-full bg-white/[0.03] carousel-float" />
        <div className="absolute -bottom-32 -left-32 w-[500px] h-[500px] rounded-full bg-white/[0.02] carousel-float-delayed" />
        <div className="absolute top-1/3 right-10 text-[120px] sm:text-[180px] opacity-[0.06] carousel-float-slow select-none">
          {slide.accentEmoji}
        </div>
      </div>

      {/* Content */}
      <div className="relative z-10 flex items-center justify-center min-h-[100svh] px-4 sm:px-6 lg:px-8">
        <div className="w-full max-w-7xl mx-auto py-20 sm:py-24">
          <div key={slide.id} className={`carousel-slide ${isAnimating ? 'carousel-exit-left' : 'carousel-enter'}`}>

            {/* ─── BRAND SLIDE (Slide 0) ─── */}
            {isBrandSlide ? (
              <>
                {/* Logo */}
                <div className="flex justify-center mb-6 sm:mb-8">
                  <div className="w-28 h-28 sm:w-36 sm:h-36 lg:w-44 lg:h-44 relative">
                    {!logoError ? (
                      <Image
                        src="/images/kaashirath-logo.png"
                        alt="काशीरथ KAASHIRATH Logo"
                        fill
                        className="object-contain drop-shadow-2xl"
                        onError={() => setLogoError(true)}
                        priority
                      />
                    ) : (
                      <div className="w-full h-full bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center border-2 border-accent-gold/30">
                        <span className="text-accent-gold font-serif font-bold text-3xl">काशी</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Brand Name */}
                <h1 className="text-center text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold text-white font-serif leading-[1.1] mb-2">
                  {slide.title}
                </h1>
                <h2 className="text-center text-2xl sm:text-3xl md:text-4xl font-bold text-accent-gold tracking-[0.2em] mb-4">
                  {slide.titleHighlight}
                </h2>
                <div className="w-24 sm:w-32 h-1 bg-accent-gold mx-auto mb-6 sm:mb-8" />

                {/* Tagline */}
                <p className="text-center text-base sm:text-lg md:text-xl text-white/80 max-w-3xl mx-auto leading-relaxed mb-8 sm:mb-12 font-light italic">
                  {slide.description}
                </p>
              </>
            ) : (
              <>
                {/* ─── PRODUCT SLIDES ─── */}
                <div className="flex justify-center mb-6 sm:mb-8">
                  <span className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-md border border-white/20 text-white text-xs sm:text-sm font-medium tracking-wide">
                    <span>{slide.badgeIcon}</span>
                    {slide.badge}
                  </span>
                </div>

                <h1 className="text-center text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-bold text-white leading-[1.1] mb-6 sm:mb-8">
                  {slide.title}
                  <span className="block mt-1 sm:mt-2 text-transparent bg-clip-text bg-gradient-to-r from-accent-gold via-yellow-300 to-accent-gold">
                    {slide.titleHighlight}
                  </span>
                </h1>

                <p className="text-center text-base sm:text-lg md:text-xl text-white/80 max-w-3xl mx-auto leading-relaxed mb-8 sm:mb-12 font-light">
                  {slide.description}
                </p>
              </>
            )}

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 justify-center items-center mb-12 sm:mb-16">
              <Link
                href={slide.cta.href}
                className="w-full sm:w-auto group relative inline-flex items-center justify-center gap-3 bg-accent-gold hover:bg-accent-gold-light text-heritage-brown px-8 sm:px-10 py-3.5 sm:py-4 font-serif font-bold text-base sm:text-lg shadow-gold transition-all duration-300 hover:scale-105 hover:shadow-gold-lg"
              >
                {slide.cta.label}
                <svg className="w-5 h-5 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
              </Link>
              <Link
                href={slide.ctaSecondary.href}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 border-2 border-white/30 text-white hover:bg-white/10 backdrop-blur-sm px-8 sm:px-10 py-3.5 sm:py-4 font-serif font-semibold text-base sm:text-lg transition-all duration-300"
              >
                {slide.ctaSecondary.label}
              </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 max-w-4xl mx-auto">
              {slide.stats.map((stat, i) => (
                <div key={i} className="bg-white/[0.08] backdrop-blur-sm border border-white/10 p-5 sm:p-6 text-center hover:bg-white/[0.12] transition-colors duration-300">
                  <div className={`text-3xl sm:text-4xl lg:text-5xl font-bold ${stat.color} mb-1`}>{stat.value}</div>
                  <div className="text-white/90 font-medium text-sm sm:text-base">{stat.label}</div>
                  <div className="text-white/50 text-xs sm:text-sm mt-1">{stat.sub}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Arrows */}
      <button
        onClick={() => setCurrent(prev => (prev - 1 + slides.length) % slides.length)}
        aria-label="Previous slide"
        className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white transition-all duration-300 hover:scale-110 group"
      >
        <svg className="w-5 h-5 sm:w-6 sm:h-6 transition-transform group-hover:-translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
      </button>
      <button
        onClick={() => setCurrent(prev => (prev + 1) % slides.length)}
        aria-label="Next slide"
        className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white transition-all duration-300 hover:scale-110 group"
      >
        <svg className="w-5 h-5 sm:w-6 sm:h-6 transition-transform group-hover:translate-x-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
      </button>

      {/* Dot Indicators */}
      <div className="absolute bottom-6 sm:bottom-10 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3">
        {slides.map((s, i) => (
          <button
            key={s.id}
            onClick={() => goTo(i)}
            aria-label={`Go to slide ${i + 1}`}
            className={`relative transition-all duration-500 ${
              i === current
                ? 'w-10 sm:w-12 h-3 bg-accent-gold rounded-full shadow-gold'
                : 'w-3 h-3 bg-white/40 hover:bg-white/60 rounded-full'
            }`}
          >
            {i === current && <span className="absolute inset-0 rounded-full bg-accent-gold animate-pulse opacity-40" />}
          </button>
        ))}
      </div>

      {/* Progress Bar */}
      {!isPaused && (
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/10 z-20">
          <div className="h-full bg-accent-gold/70 carousel-progress" key={`progress-${current}`} />
        </div>
      )}

      {/* Bottom fade */}
      <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-accent-cream-light/80 to-transparent z-[5]" />
    </section>
  )
}
