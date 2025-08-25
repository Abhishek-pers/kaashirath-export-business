'use client'

import { useState } from 'react'

interface HoneypotFieldProps {
  onBotDetected?: () => void
}

// Invisible honeypot field to catch bots
export default function HoneypotField({ onBotDetected }: HoneypotFieldProps) {
  const [honeypotValue, setHoneypotValue] = useState('')
  
  const handleHoneypotChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setHoneypotValue(value)
    
    // If this field is filled, it's likely a bot
    if (value.trim() !== '') {
      console.warn('Bot detected: Honeypot field filled')
      if (onBotDetected) {
        onBotDetected()
      }
      
      // Log the bot detection
      if (process.env.NODE_ENV === 'production') {
        fetch('/api/security/log', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'bot_detected',
            details: 'Honeypot field filled',
            timestamp: Date.now(),
            userAgent: navigator.userAgent
          })
        }).catch(err => console.error('Failed to log bot detection:', err))
      }
    }
  }
  
  // Hidden field that humans won't see but bots might fill
  return (
    <div style={{ 
      position: 'absolute',
      left: '-9999px',
      opacity: 0,
      height: 0,
      overflow: 'hidden',
      zIndex: -1
    }}>
      <label htmlFor="website-url">Website URL (leave blank)</label>
      <input
        type="text"
        id="website-url"
        name="website"
        value={honeypotValue}
        onChange={handleHoneypotChange}
        tabIndex={-1}
        autoComplete="off"
        style={{ display: 'none' }}
      />
    </div>
  )
}
