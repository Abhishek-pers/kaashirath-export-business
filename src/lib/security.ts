import crypto from 'crypto'

// Advanced input sanitization
export const sanitizeInput = (input: string): string => {
  if (!input || typeof input !== 'string') return ''
  
  return input
    // Remove HTML tags and scripts
    .replace(/<script[^>]*>.*?<\/script>/gi, '')
    .replace(/<[\/\!]*?[^<>]*?>/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '')
    // Remove SQL injection patterns
    .replace(/(\b(SELECT|INSERT|UPDATE|DELETE|DROP|CREATE|ALTER|EXEC|UNION)\b)/gi, '')
    // Remove dangerous characters
    .replace(/[<>'"]/g, '')
    .trim()
}

// Generate secure random tokens
export const generateSecureToken = (length: number = 32): string => {
  return crypto.randomBytes(length).toString('hex')
}

// Hash sensitive data
export const hashData = (data: string): string => {
  return crypto.createHash('sha256').update(data).digest('hex')
}

// Validate email format with enhanced security
export const validateEmail = (email: string): boolean => {
  if (!email || typeof email !== 'string') return false
  
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
  const isValid = emailRegex.test(email)
  
  // Additional security checks
  const suspiciousPatterns = [
    /script/i, /javascript/i, /vbscript/i, /onload/i, /onerror/i
  ]
  
  return isValid && !suspiciousPatterns.some(pattern => pattern.test(email))
}

// Validate phone numbers
export const validatePhone = (phone: string): boolean => {
  if (!phone || typeof phone !== 'string') return false
  
  const phoneRegex = /^\+?[\d\s\-\(\)]{10,15}$/
  return phoneRegex.test(phone.replace(/\s/g, ''))
}

// Credit card validation with enhanced security
export const validateCreditCard = (cardNumber: string): boolean => {
  if (!cardNumber || typeof cardNumber !== 'string') return false
  
  // Remove spaces and dashes
  const cleanCard = cardNumber.replace(/[\s\-]/g, '')
  
  // Check if it's only digits
  if (!/^\d+$/.test(cleanCard)) return false
  
  // Check length (13-19 digits for most cards)
  if (cleanCard.length < 13 || cleanCard.length > 19) return false
  
  // Luhn algorithm check
  let sum = 0
  let isEven = false
  
  for (let i = cleanCard.length - 1; i >= 0; i--) {
    let digit = parseInt(cleanCard[i])
    
    if (isEven) {
      digit *= 2
      if (digit > 9) digit -= 9
    }
    
    sum += digit
    isEven = !isEven
  }
  
  return sum % 10 === 0
}

// Enhanced file upload validation
export const validateFileUpload = (file: File | any, allowedTypes: string[] = [], maxSize: number = 5 * 1024 * 1024): boolean => {
  if (!file) return false
  
  // Check file size
  if (file.size > maxSize) return false
  
  // Check file type
  if (allowedTypes.length > 0 && !allowedTypes.includes(file.type)) return false
  
  // Check file extension
  const fileName = file.name || ''
  const allowedExtensions = ['.xlsx', '.xls', '.csv', '.pdf', '.jpg', '.jpeg', '.png', '.gif']
  const fileExtension = fileName.toLowerCase().substring(fileName.lastIndexOf('.'))
  
  return allowedExtensions.includes(fileExtension)
}

// Rate limiting helper with memory cleanup
export class RateLimiter {
  private requests: Map<string, { count: number; resetTime: number }> = new Map()
  private cleanupInterval: NodeJS.Timeout

  constructor() {
    // Cleanup old entries every 5 minutes
    this.cleanupInterval = setInterval(() => {
      const now = Date.now()
      this.requests.forEach((value, key) => {
        if (now > value.resetTime) {
          this.requests.delete(key)
        }
      })
    }, 5 * 60 * 1000)
  }

  isRateLimited(identifier: string, maxRequests: number, windowMs: number): boolean {
    const now = Date.now()
    const requestData = this.requests.get(identifier)

    if (!requestData || now > requestData.resetTime) {
      this.requests.set(identifier, { count: 1, resetTime: now + windowMs })
      return false
    }

    if (requestData.count >= maxRequests) {
      return true
    }

    requestData.count++
    return false
  }

  cleanup() {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval)
    }
  }
}

// Security logging
export const logSecurityEvent = (event: string, details: any = {}) => {
  const timestamp = new Date().toISOString()
  const logEntry = {
    timestamp,
    event,
    details: {
      ...details,
      // Remove sensitive information
      password: details.password ? '[REDACTED]' : undefined,
      cardNumber: details.cardNumber ? '[REDACTED]' : undefined,
      cvv: details.cvv ? '[REDACTED]' : undefined
    }
  }
  
  console.log('🔒 SECURITY EVENT:', JSON.stringify(logEntry, null, 2))
  
  // In production, send to security monitoring service
  // await sendToSecurityService(logEntry)
}

// CSRF token validation
export const generateCSRFToken = (): string => {
  return crypto.randomBytes(32).toString('hex')
}

export const validateCSRFToken = (token: string, expectedToken: string): boolean => {
  if (!token || !expectedToken) return false
  return crypto.timingSafeEqual(
    Buffer.from(token, 'hex'),
    Buffer.from(expectedToken, 'hex')
  )
}
