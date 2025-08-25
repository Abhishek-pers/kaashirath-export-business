# 📋 PRODUCTION DEPLOYMENT CHECKLIST

## 🚨 PRE-DEPLOYMENT SECURITY REQUIREMENTS

### **1. Environment Variables Setup**
```bash
# Create .env.production file
# NEVER commit this file to version control

# JWT & Authentication
JWT_SECRET=your_super_secure_random_string_256_bits
BCRYPT_ROUNDS=12
SESSION_SECRET=another_secure_random_string

# Database Configuration
DATABASE_URL=postgresql://user:password@localhost:5432/kaashirath_db
REDIS_URL=redis://localhost:6379

# Email Configuration (Choose one)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-specific-password

# OR SendGrid
SENDGRID_API_KEY=SG.your_sendgrid_api_key

# Payment Gateways
STRIPE_SECRET_KEY=sk_live_your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
PAYPAL_CLIENT_ID=your_paypal_client_id
PAYPAL_CLIENT_SECRET=your_paypal_client_secret
RAZORPAY_KEY_ID=rzp_live_your_key_id
RAZORPAY_KEY_SECRET=your_razorpay_secret

# Security
CORS_ORIGIN=https://your-domain.com
ALLOWED_ORIGINS=https://your-domain.com,https://www.your-domain.com
RATE_LIMIT_MAX=100
RATE_LIMIT_WINDOW=900000

# Monitoring & Analytics
SENTRY_DSN=your_sentry_dsn
GOOGLE_ANALYTICS_ID=GA-your-analytics-id

# File Upload
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### **2. Database Migration Scripts**
```sql
-- Create production database
CREATE DATABASE kaashirath_export_production;
CREATE USER kaashirath_user WITH ENCRYPTED PASSWORD 'secure_password';
GRANT ALL PRIVILEGES ON DATABASE kaashirath_export_production TO kaashirath_user;

-- Run migrations
psql -U kaashirath_user -d kaashirath_export_production -f migrations/001_initial_schema.sql
```

### **3. Remove Development Code**
```bash
# Search and remove all console.log statements
grep -r "console\." src/ --include="*.ts" --include="*.tsx" > console_statements.txt
# Replace all with proper logging
```

## 🗄️ DATABASE IMPLEMENTATION PLAN

### **Step 1: Install Database Dependencies**
```bash
npm install prisma @prisma/client
npm install bcryptjs jsonwebtoken
npm install @types/bcryptjs @types/jsonwebtoken
```

### **Step 2: Prisma Schema Setup**
```prisma
// prisma/schema.prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id        Int      @id @default(autoincrement())
  email     String   @unique
  password  String
  role      Role     @default(CLIENT)
  name      String
  company   String?
  phone     String?
  country   String?
  isActive  Boolean  @default(true)
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  
  quotes    Quote[]
  orders    Order[]
  
  @@map("users")
}

model Contact {
  id              Int      @id @default(autoincrement())
  name            String
  email           String
  phone           String?
  country         String?
  productInterest String?
  message         String
  inquiryId       String   @unique
  status          ContactStatus @default(PENDING)
  createdAt       DateTime @default(now())
  
  @@map("contacts")
}

model Quote {
  id                 Int      @id @default(autoincrement())
  quoteId            String   @unique
  clientId           Int
  client             User     @relation(fields: [clientId], references: [id])
  clientDetails      Json
  products           Json
  subtotal           Decimal  @db.Decimal(12, 2)
  estimatedShipping  Decimal  @db.Decimal(12, 2)
  estimatedTotal     Decimal  @db.Decimal(12, 2)
  specialRequirements String?
  urgency            Urgency  @default(STANDARD)
  expectedDelivery   DateTime?
  status             QuoteStatus @default(PENDING)
  proformaGenerated  Boolean  @default(false)
  proformaSentAt     DateTime?
  createdAt          DateTime @default(now())
  
  orders             Order[]
  
  @@map("quotes")
}

model Product {
  id                Int     @id @default(autoincrement())
  name              String
  category          String
  hsnCode           String?
  description       String?
  unitPrice         Decimal @db.Decimal(10, 2)
  minOrderQuantity  Int
  stockQuantity     Int
  supplierId        Int?
  images            Json?
  specifications    Json?
  isActive          Boolean @default(true)
  createdAt         DateTime @default(now())
  
  @@map("products")
}

model Order {
  id              Int      @id @default(autoincrement())
  orderId         String   @unique
  clientId        Int
  client          User     @relation(fields: [clientId], references: [id])
  quoteId         Int?
  quote           Quote?   @relation(fields: [quoteId], references: [id])
  products        Json
  totalAmount     Decimal  @db.Decimal(12, 2)
  paymentMethod   String?
  paymentStatus   PaymentStatus @default(PENDING)
  shippingAddress Json
  orderStatus     OrderStatus @default(PENDING)
  createdAt       DateTime @default(now())
  
  @@map("orders")
}

enum Role {
  ADMIN
  CLIENT
}

enum ContactStatus {
  PENDING
  CONTACTED
  CONVERTED
  CLOSED
}

enum QuoteStatus {
  PENDING
  PROCESSING
  SENT
  ACCEPTED
  REJECTED
  EXPIRED
}

enum Urgency {
  STANDARD
  URGENT
  EXPEDITED
}

enum PaymentStatus {
  PENDING
  PROCESSING
  COMPLETED
  FAILED
  REFUNDED
}

enum OrderStatus {
  PENDING
  CONFIRMED
  PROCESSING
  SHIPPED
  DELIVERED
  CANCELLED
}
```

### **Step 3: Database Client Implementation**
```typescript
// src/lib/database.ts
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma = globalForPrisma.prisma ?? new PrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
```

## 📧 EMAIL SYSTEM SETUP

### **Option 1: SendGrid Setup**
```typescript
// src/lib/email.ts
import sgMail from '@sendgrid/mail'

sgMail.setApiKey(process.env.SENDGRID_API_KEY!)

export const sendContactConfirmation = async (email: string, name: string, inquiryId: string) => {
  const msg = {
    to: email,
    from: 'noreply@kaashirath.com',
    subject: 'Thank you for your inquiry - Kaashirath Exports',
    html: `
      <h2>Thank you for contacting Kaashirath Exports</h2>
      <p>Dear ${name},</p>
      <p>We have received your inquiry with ID: <strong>${inquiryId}</strong></p>
      <p>Our team will contact you within 24 hours.</p>
      <hr>
      <p>Best regards,<br>Kaashirath Exports Team</p>
    `
  }
  
  await sgMail.send(msg)
}

export const sendAdminNotification = async (contactData: any) => {
  const msg = {
    to: 'admin@kaashirath.com',
    from: 'system@kaashirath.com',
    subject: `New Inquiry: ${contactData.inquiryId}`,
    html: `
      <h3>New Contact Inquiry</h3>
      <p><strong>Name:</strong> ${contactData.name}</p>
      <p><strong>Email:</strong> ${contactData.email}</p>
      <p><strong>Inquiry ID:</strong> ${contactData.inquiryId}</p>
      <p><strong>Message:</strong> ${contactData.message}</p>
    `
  }
  
  await sgMail.send(msg)
}
```

## 🔐 AUTHENTICATION SYSTEM UPDATE

### **Replace Hardcoded Users**
```typescript
// src/app/api/auth/register/route.ts
import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/database'

export async function POST(request: NextRequest) {
  try {
    const { email, password, name, company, phone, country } = await request.json()
    
    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    })
    
    if (existingUser) {
      return NextResponse.json(
        { error: 'User already exists' },
        { status: 400 }
      )
    }
    
    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12)
    
    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        company,
        phone,
        country,
        role: 'CLIENT'
      }
    })
    
    return NextResponse.json({
      message: 'User registered successfully',
      userId: user.id
    })
  } catch (error) {
    return NextResponse.json(
      { error: 'Registration failed' },
      { status: 500 }
    )
  }
}
```

## 🚀 HOSTING DEPLOYMENT OPTIONS

### **Option 1: Vercel + Supabase (Recommended for MVP)**
```bash
# 1. Deploy to Vercel
npm install -g vercel
vercel --prod

# 2. Set environment variables in Vercel dashboard
# 3. Connect Supabase database
# 4. Run migrations
```

### **Option 2: AWS Comprehensive Setup**
```bash
# 1. Set up RDS PostgreSQL
# 2. Deploy to Elastic Beanstalk or ECS
# 3. Configure CloudFront CDN
# 4. Set up SES for emails
# 5. Configure Route 53 for DNS
```

### **Option 3: Google Cloud Platform**
```bash
# 1. Set up Cloud SQL
# 2. Deploy to Cloud Run
# 3. Configure Cloud CDN
# 4. Set up Cloud DNS
```

## 📊 MONITORING & ANALYTICS SETUP

### **1. Error Tracking (Sentry)**
```typescript
// src/lib/monitoring.ts
import * as Sentry from '@sentry/nextjs'

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
})

export { Sentry }
```

### **2. Application Logging**
```typescript
// src/lib/logger.ts
import winston from 'winston'

export const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  defaultMeta: { service: 'kaashirath-api' },
  transports: [
    new winston.transports.File({ filename: 'logs/error.log', level: 'error' }),
    new winston.transports.File({ filename: 'logs/combined.log' }),
  ],
})

// Replace all console.log with logger.info
```

## 🔒 SECURITY HARDENING

### **1. Rate Limiting**
```typescript
// src/middleware/rateLimiting.ts
import rateLimit from 'express-rate-limit'

export const createRateLimit = (windowMs: number, max: number) => 
  rateLimit({
    windowMs,
    max,
    message: 'Too many requests from this IP',
    standardHeaders: true,
    legacyHeaders: false,
  })
```

### **2. Input Validation**
```typescript
// src/lib/validation.ts
import { z } from 'zod'

export const contactSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  phone: z.string().optional(),
  country: z.string().optional(),
  message: z.string().min(10).max(1000)
})

export const quoteSchema = z.object({
  clientDetails: z.object({
    name: z.string().min(2),
    email: z.string().email(),
    company: z.string().optional()
  }),
  products: z.array(z.object({
    name: z.string(),
    quantity: z.number().positive(),
    specifications: z.string().optional()
  }))
})
```

## 📋 FINAL DEPLOYMENT CHECKLIST

### **Before Going Live:**
- [ ] ✅ All environment variables configured
- [ ] ✅ Database migrations completed
- [ ] ✅ All console.log statements removed
- [ ] ✅ Email system tested
- [ ] ✅ Payment webhooks configured
- [ ] ✅ SSL certificates installed
- [ ] ✅ Domain configured
- [ ] ✅ Error monitoring active
- [ ] ✅ Backup system configured
- [ ] ✅ Load testing completed
- [ ] ✅ Security penetration testing done
- [ ] ✅ GDPR compliance implemented
- [ ] ✅ Terms of service and privacy policy added

### **Post-Launch:**
- [ ] Monitor error rates
- [ ] Check email deliverability
- [ ] Verify payment processing
- [ ] Monitor database performance
- [ ] Check user registration flow
- [ ] Verify contact form submissions
- [ ] Test admin functionalities
- [ ] Monitor server resources

## 💰 ESTIMATED COSTS BREAKDOWN

### **Development Costs:**
- Database setup & migration: $2,000-3,000
- Authentication system: $1,500-2,000
- Email system implementation: $1,000-1,500
- Security hardening: $2,000-3,000
- Testing & deployment: $1,000-2,000
- **Total Development: $7,500-11,500**

### **Monthly Hosting Costs:**
- **Starter Plan:** Vercel Pro + Supabase = $65/month
- **Business Plan:** AWS/GCP setup = $200-400/month
- **Enterprise Plan:** Full infrastructure = $800-1,500/month

**CRITICAL: Do not skip any security steps. A compromised website will cost far more than proper implementation.**
