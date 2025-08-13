'use client'

import Image from 'next/image'
import { useState } from 'react'

interface LogoProps {
  size?: 'small' | 'medium' | 'large' | 'hero'
  className?: string
  showText?: boolean
  variant?: 'light' | 'dark'  // light = for dark backgrounds, dark = for light backgrounds
}

export default function Logo({ size = 'medium', className = '', showText = true, variant = 'light' }: LogoProps) {
  const [imageError, setImageError] = useState(false)

  const sizeClasses = {
    small: 'w-12 h-12',
    medium: 'w-16 h-16',
    large: 'w-24 h-24',
    hero: 'w-32 h-32'
  }

  const textSizeClasses = {
    small: { hindi: 'text-lg', english: 'text-sm' },
    medium: { hindi: 'text-2xl', english: 'text-lg' },
    large: { hindi: 'text-4xl', english: 'text-2xl' },
    hero: { hindi: 'text-6xl', english: 'text-4xl' }
  }

  // Get classes with fallback to prevent undefined errors
  const currentSizeClass = sizeClasses[size] || sizeClasses.medium
  const currentTextSizes = textSizeClasses[size] || textSizeClasses.medium

  // Color variants
  const colorClasses = variant === 'dark' ? {
    hindi: 'text-heritage-brown',
    english: 'text-heritage-burgundy'
  } : {
    hindi: 'text-white',
    english: 'text-accent-gold'
  }

  return (
    <div className={`flex flex-col items-center ${className}`}>
      {/* Logo Image or Fallback */}
      <div className={`${currentSizeClass} ${showText ? 'mb-4' : 'mb-0'} relative`}>
        {!imageError ? (
          <Image
            src="/images/kaashirath-logo.png"
            alt="काशीरथ KAASHIRATH Logo"
            fill
            className="object-contain"
            onError={() => setImageError(true)}
            priority={size === 'hero'}
          />
        ) : (
          // Fallback to heritage gradient circle with variant support
          <div className={`${currentSizeClass} bg-heritage-gradient rounded-full flex items-center justify-center text-white font-bold text-xl shadow-gold`}>
            <span className={variant === 'dark' ? 'text-heritage-burgundy' : 'text-accent-gold'}>काशी</span>
          </div>
        )}
      </div>

      {/* Logo Text */}
      {showText && (
        <div className="text-center">
          <h1 className={`${currentTextSizes.hindi} font-serif font-bold mb-2 leading-tight ${colorClasses.hindi}`}>
            काशीरथ
          </h1>
          <h2 className={`${currentTextSizes.english} font-sans font-bold mb-4 ${colorClasses.english} tracking-normal`}>
            KAASHIRATH
          </h2>
        </div>
      )}
    </div>
  )
}
