'use client'

import { useEffect } from 'react'

interface SecurityMonitorProps {
  userId?: string
  sessionId?: string
}

// Security event types
type SecurityEvent = {
  type: 'suspicious_activity' | 'rate_limit' | 'invalid_input' | 'bot_detected'
  details: string
  timestamp: number
  userAgent: string
  ip?: string
}

// Security monitoring hook
export function useSecurityMonitor() {
  const logSecurityEvent = (event: Omit<SecurityEvent, 'timestamp' | 'userAgent'>) => {
    const securityEvent: SecurityEvent = {
      ...event,
      timestamp: Date.now(),
      userAgent: navigator.userAgent
    }
    
    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.warn('Security Event:', securityEvent)
    }
    
    // In production, send to monitoring service
    if (process.env.NODE_ENV === 'production') {
      // Send to your monitoring endpoint
      fetch('/api/security/log', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(securityEvent)
      }).catch(err => console.error('Failed to log security event:', err))
    }
  }
  
  return { logSecurityEvent }
}

// Invisible security monitor component
export default function SecurityMonitor({ userId, sessionId }: SecurityMonitorProps) {
  const { logSecurityEvent } = useSecurityMonitor()
  
  useEffect(() => {
    // Monitor for suspicious browser behavior
    let suspiciousClickCount = 0
    let lastClickTime = 0
    
    const handleClick = () => {
      const now = Date.now()
      if (now - lastClickTime < 100) { // Clicks faster than 100ms
        suspiciousClickCount++
        if (suspiciousClickCount > 5) {
          logSecurityEvent({
            type: 'bot_detected',
            details: 'Rapid clicking detected - possible bot behavior'
          })
          suspiciousClickCount = 0 // Reset counter
        }
      } else {
        suspiciousClickCount = 0 // Reset if normal click speed
      }
      lastClickTime = now
    }
    
    // Monitor for rapid form submissions
    let formSubmissionCount = 0
    let lastSubmissionTime = 0
    
    const handleSubmit = () => {
      const now = Date.now()
      if (now - lastSubmissionTime < 5000) { // Less than 5 seconds apart
        formSubmissionCount++
        if (formSubmissionCount > 2) {
          logSecurityEvent({
            type: 'suspicious_activity',
            details: 'Rapid form submissions detected'
          })
        }
      } else {
        formSubmissionCount = 0
      }
      lastSubmissionTime = now
    }
    
    // Monitor for console access (developer tools)
    let devToolsWarning = false
    const detectDevTools = () => {
      if (!devToolsWarning && (window.outerHeight - window.innerHeight > 200 || window.outerWidth - window.innerWidth > 200)) {
        devToolsWarning = true
        logSecurityEvent({
          type: 'suspicious_activity',
          details: 'Developer tools possibly opened'
        })
      }
    }
    
    // Add event listeners
    document.addEventListener('click', handleClick)
    document.addEventListener('submit', handleSubmit)
    window.addEventListener('resize', detectDevTools)
    
    // Initial dev tools check
    detectDevTools()
    
    // Cleanup
    return () => {
      document.removeEventListener('click', handleClick)
      document.removeEventListener('submit', handleSubmit)
      window.removeEventListener('resize', detectDevTools)
    }
  }, [logSecurityEvent])
  
  // Component renders nothing (invisible)
  return null
}
