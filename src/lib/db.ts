/**
 * 🗄️ KAASHIRATH DATABASE UTILITY LIBRARY
 * Centralized database operations using Prisma Client
 * Handles all business logic for the textile export business
 */

import { PrismaClient, Prisma } from '@prisma/client'
import bcrypt from 'bcryptjs'

// Global Prisma instance to avoid multiple connections
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma = globalForPrisma.prisma ?? new PrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

// 👥 USER OPERATIONS
export class UserService {
  // Create new user
  static async createUser(userData: {
    email: string
    password: string
    name: string
    role?: 'ADMIN' | 'MANAGER' | 'USER'
  }) {
    const hashedPassword = await bcrypt.hash(userData.password, 12)
    
    return await prisma.user.create({
      data: {
        ...userData,
        password: hashedPassword,
        role: userData.role || 'USER',
        isActive: true,
        emailVerified: false
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        createdAt: true
      }
    })
  }

  // Authenticate user
  static async authenticateUser(email: string, password: string) {
    const user = await prisma.user.findUnique({
      where: { email, isActive: true },
      select: {
        id: true,
        email: true,
        password: true,
        name: true,
        role: true,
        isActive: true,
        emailVerified: true
      }
    })

    if (!user) {
      throw new Error('User not found')
    }

    const isValidPassword = await bcrypt.compare(password, user.password)
    if (!isValidPassword) {
      throw new Error('Invalid password')
    }

    // Create user session
    const session = await prisma.userSession.create({
      data: {
        userId: user.id,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 24 hours
      }
    })

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        isActive: user.isActive,
        emailVerified: user.emailVerified
      },
      sessionId: session.id
    }
  }

  // Get user by ID
  static async getUserById(id: string) {
    return await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        emailVerified: true,
        createdAt: true,
        updatedAt: true
      }
    })
  }

  // Update user
  static async updateUser(id: string, updateData: Partial<{
    name: string
    email: string
    role: 'ADMIN' | 'MANAGER' | 'USER'
    isActive: boolean
  }>) {
    return await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        updatedAt: true
      }
    })
  }
}

// 📧 CONTACT/INQUIRY OPERATIONS
export class ContactService {
  // Create new contact/inquiry
  static async createContact(contactData: {
    name: string
    email: string
    phone?: string
    company?: string
    country?: string
    subject: string
    message: string
    source?: 'WEBSITE' | 'EMAIL' | 'PHONE' | 'TRADE_SHOW'
  }) {
    return await prisma.contact.create({
      data: {
        ...contactData,
        status: 'NEW',
        priority: 'MEDIUM',
        source: contactData.source || 'WEBSITE'
      }
    })
  }

  // Get all contacts with pagination
  static async getContacts(page = 1, limit = 10, filters?: {
    status?: 'NEW' | 'IN_PROGRESS' | 'QUOTED' | 'CONVERTED' | 'CLOSED'
    priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'
  }) {
    const skip = (page - 1) * limit

    const where: Prisma.ContactWhereInput = {}
    if (filters?.status) where.status = filters.status
    if (filters?.priority) where.priority = filters.priority

    const [contacts, total] = await Promise.all([
      prisma.contact.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
        include: {
          followUps: true
        }
      }),
      prisma.contact.count({ where })
    ])

    return {
      contacts,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    }
  }

  // Update contact status
  static async updateContactStatus(id: string, status: 'NEW' | 'IN_PROGRESS' | 'QUOTED' | 'CONVERTED' | 'CLOSED') {
    return await prisma.contact.update({
      where: { id },
      data: { status, updatedAt: new Date() }
    })
  }

  // Add follow-up to contact
  static async addFollowUp(contactId: string, userId: string, notes: string, nextFollowUpDate?: Date) {
    return await prisma.contactFollowUp.create({
      data: {
        contactId,
        userId,
        notes,
        nextFollowUpDate
      }
    })
  }
}

// 📦 PRODUCT OPERATIONS
export class ProductService {
  // Get all products with pagination and filters
  static async getProducts(page = 1, limit = 12, filters?: {
    categoryId?: string
    isActive?: boolean
    isFeatured?: boolean
    search?: string
  }) {
    const skip = (page - 1) * limit

    const where: Prisma.ProductWhereInput = {}
    if (filters?.categoryId) where.categoryId = filters.categoryId
    if (filters?.isActive !== undefined) where.isActive = filters.isActive
    if (filters?.isFeatured !== undefined) where.isFeatured = filters.isFeatured
    if (filters?.search) {
      where.OR = [
        { name: { contains: filters.search, mode: 'insensitive' } },
        { description: { contains: filters.search, mode: 'insensitive' } },
        { sku: { contains: filters.search, mode: 'insensitive' } }
      ]
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          category: true,
          specifications: true,
          variants: true
        },
        orderBy: [
          { isFeatured: 'desc' },
          { createdAt: 'desc' }
        ],
        skip,
        take: limit
      }),
      prisma.product.count({ where })
    ])

    return {
      products,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    }
  }

  // Get product by ID or SKU
  static async getProduct(identifier: string, byField: 'id' | 'sku' = 'id') {
    const where = byField === 'id' ? { id: identifier } : { sku: identifier }
    
    return await prisma.product.findUnique({
      where,
      include: {
        category: true,
        specifications: true,
        variants: true,
        images: true
      }
    })
  }

  // Get product categories
  static async getCategories() {
    return await prisma.productCategory.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' }
    })
  }

  // Create new product
  static async createProduct(productData: Prisma.ProductCreateInput) {
    return await prisma.product.create({
      data: productData,
      include: {
        category: true,
        specifications: true
      }
    })
  }
}

// 💰 QUOTE OPERATIONS
export class QuoteService {
  // Create new quote
  static async createQuote(quoteData: {
    contactId: string
    userId: string
    products: Array<{
      productId: string
      quantity: number
      unitPrice: number
      specifications?: any
    }>
    notes?: string
    validUntil?: Date
  }) {
    const { products, ...quote } = quoteData

    return await prisma.quote.create({
      data: {
        ...quote,
        status: 'DRAFT',
        currency: 'USD',
        validUntil: quoteData.validUntil || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        items: {
          create: products.map(product => ({
            productId: product.productId,
            quantity: product.quantity,
            unitPrice: product.unitPrice,
            totalPrice: product.quantity * product.unitPrice,
            specifications: product.specifications || {}
          }))
        }
      },
      include: {
        contact: true,
        user: true,
        items: {
          include: {
            product: true
          }
        }
      }
    })
  }

  // Get quotes with pagination
  static async getQuotes(page = 1, limit = 10, filters?: {
    status?: 'DRAFT' | 'SENT' | 'ACCEPTED' | 'REJECTED' | 'EXPIRED'
    userId?: string
  }) {
    const skip = (page - 1) * limit

    const where: Prisma.QuoteWhereInput = {}
    if (filters?.status) where.status = filters.status
    if (filters?.userId) where.userId = filters.userId

    const [quotes, total] = await Promise.all([
      prisma.quote.findMany({
        where,
        include: {
          contact: true,
          user: {
            select: { name: true, email: true }
          },
          items: {
            include: {
              product: {
                select: { name: true, sku: true }
              }
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      }),
      prisma.quote.count({ where })
    ])

    return {
      quotes,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    }
  }

  // Update quote status
  static async updateQuoteStatus(id: string, status: 'DRAFT' | 'SENT' | 'ACCEPTED' | 'REJECTED' | 'EXPIRED') {
    return await prisma.quote.update({
      where: { id },
      data: { status, updatedAt: new Date() }
    })
  }
}

// 📊 ANALYTICS OPERATIONS
export class AnalyticsService {
  // Track event
  static async trackEvent(eventData: {
    eventType: string
    page?: string
    userAgent?: string
    ipAddress?: string
    userId?: string
    sessionId?: string
    metadata?: any
  }) {
    return await prisma.analyticsEvent.create({
      data: {
        ...eventData,
        timestamp: new Date()
      }
    })
  }

  // Get analytics summary
  static async getAnalyticsSummary(dateRange?: { from: Date; to: Date }) {
    const where: Prisma.AnalyticsEventWhereInput = {}
    if (dateRange) {
      where.timestamp = {
        gte: dateRange.from,
        lte: dateRange.to
      }
    }

    const [
      totalEvents,
      pageViews,
      uniqueVisitors,
      topPages,
      contactForms,
      productViews
    ] = await Promise.all([
      prisma.analyticsEvent.count({ where }),
      prisma.analyticsEvent.count({
        where: { ...where, eventType: 'PAGE_VIEW' }
      }),
      prisma.analyticsEvent.groupBy({
        by: ['ipAddress'],
        where,
        _count: true
      }),
      prisma.analyticsEvent.groupBy({
        by: ['page'],
        where: { ...where, eventType: 'PAGE_VIEW' },
        _count: true,
        orderBy: { _count: { page: 'desc' } },
        take: 10
      }),
      prisma.analyticsEvent.count({
        where: { ...where, eventType: 'CONTACT_FORM' }
      }),
      prisma.analyticsEvent.count({
        where: { ...where, eventType: 'PRODUCT_VIEW' }
      })
    ])

    return {
      totalEvents,
      pageViews,
      uniqueVisitors: uniqueVisitors.length,
      topPages: topPages.map(page => ({
        page: page.page,
        views: page._count
      })),
      contactForms,
      productViews
    }
  }
}

// 🔔 NOTIFICATION OPERATIONS
export class NotificationService {
  // Send notification
  static async sendNotification(notificationData: {
    userId?: string
    type: 'EMAIL' | 'SMS' | 'PUSH'
    title: string
    content: string
    templateId?: string
    metadata?: any
  }) {
    return await prisma.notification.create({
      data: {
        ...notificationData,
        status: 'PENDING'
      }
    })
  }

  // Get user notifications
  static async getUserNotifications(userId: string, unreadOnly = false) {
    const where: Prisma.NotificationWhereInput = { userId }
    if (unreadOnly) where.isRead = false

    return await prisma.notification.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: 50
    })
  }

  // Mark notification as read
  static async markAsRead(id: string) {
    return await prisma.notification.update({
      where: { id },
      data: { isRead: true, readAt: new Date() }
    })
  }
}

// 🛡️ SECURITY OPERATIONS
export class SecurityService {
  // Log security event
  static async logSecurityEvent(eventData: {
    eventType: string
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
    description: string
    userId?: string
    ipAddress?: string
    userAgent?: string
    metadata?: any
  }) {
    return await prisma.securityLog.create({
      data: {
        ...eventData,
        timestamp: new Date()
      }
    })
  }

  // Check user session
  static async validateSession(sessionId: string) {
    const session = await prisma.userSession.findUnique({
      where: { id: sessionId, isActive: true },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            name: true,
            role: true,
            isActive: true
          }
        }
      }
    })

    if (!session || session.expiresAt < new Date()) {
      if (session) {
        await prisma.userSession.update({
          where: { id: sessionId },
          data: { isActive: false }
        })
      }
      return null
    }

    // Update last activity
    await prisma.userSession.update({
      where: { id: sessionId },
      data: { lastActivity: new Date() }
    })

    return session
  }

  // Invalidate session
  static async invalidateSession(sessionId: string) {
    return await prisma.userSession.update({
      where: { id: sessionId },
      data: { isActive: false }
    })
  }
}

// 🏭 SUPPLIER OPERATIONS
export class SupplierService {
  // Get all suppliers
  static async getSuppliers() {
    return await prisma.supplier.findMany({
      where: { isActive: true },
      orderBy: [
        { rating: 'desc' },
        { name: 'asc' }
      ]
    })
  }

  // Get supplier by ID
  static async getSupplier(id: string) {
    return await prisma.supplier.findUnique({
      where: { id },
      include: {
        products: true,
        contracts: true
      }
    })
  }

  // Create supplier
  static async createSupplier(supplierData: Prisma.SupplierCreateInput) {
    return await prisma.supplier.create({
      data: supplierData
    })
  }
}

// Export prisma instance and all services
export {
  UserService,
  ContactService,
  ProductService,
  QuoteService,
  AnalyticsService,
  NotificationService,
  SecurityService,
  SupplierService
}

// Helper functions
export const dbHelpers = {
  // Get system setting
  async getSetting(key: string, defaultValue?: string) {
    const setting = await prisma.systemSetting.findUnique({
      where: { key }
    })
    return setting?.value || defaultValue || null
  },

  // Update system setting
  async updateSetting(key: string, value: string) {
    return await prisma.systemSetting.upsert({
      where: { key },
      update: { value },
      create: { key, value, category: 'system' }
    })
  },

  // Create audit log entry
  async createAuditLog(data: {
    action: string
    entityType: string
    entityId: string
    changes: any
    userId?: string
    metadata?: any
  }) {
    return await prisma.auditLog.create({
      data: {
        ...data,
        timestamp: new Date()
      }
    })
  }
}
