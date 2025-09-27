# 🗄️ KAASHIRATH DATABASE SETUP & MIGRATION GUIDE

## 📋 Prerequisites

1. **PostgreSQL 13+** installed and running
2. **Node.js 18+** and npm
3. **Prisma CLI** installed globally

```bash
npm install -g prisma
npm install -g @prisma/cli
```

## 🚀 Database Setup Steps

### **Step 1: Install Dependencies**
```bash
npm install prisma @prisma/client
npm install bcryptjs jsonwebtoken
npm install @types/bcryptjs @types/jsonwebtoken
```

### **Step 2: Environment Configuration**
Create `.env` file:
```bash
# Database Configuration
DATABASE_URL="postgresql://username:password@localhost:5432/kaashirath_db?schema=public"

# Authentication
JWT_SECRET="your_super_secure_jwt_secret_256_bits"
BCRYPT_ROUNDS="12"

# Email Configuration (SendGrid recommended)
SENDGRID_API_KEY="SG.your_sendgrid_api_key"
FROM_EMAIL="noreply@kaashirath.com"

# Payment Gateways
STRIPE_SECRET_KEY="sk_test_your_stripe_secret"
PAYPAL_CLIENT_ID="your_paypal_client_id"
RAZORPAY_KEY_ID="rzp_test_your_key_id"

# File Storage (Cloudinary recommended)
CLOUDINARY_CLOUD_NAME="your_cloud_name"
CLOUDINARY_API_KEY="your_api_key"
CLOUDINARY_API_SECRET="your_api_secret"

# Application Settings
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NODE_ENV="development"
```

### **Step 3: Create PostgreSQL Database**
```sql
-- Connect to PostgreSQL as superuser
psql -U postgres

-- Create database and user
CREATE DATABASE kaashirath_db;
CREATE USER kaashirath_user WITH ENCRYPTED PASSWORD 'secure_password_here';
GRANT ALL PRIVILEGES ON DATABASE kaashirath_db TO kaashirath_user;

-- Connect to the new database
\c kaashirath_db;

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Grant permissions to user
GRANT ALL ON SCHEMA public TO kaashirath_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO kaashirath_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO kaashirath_user;
```

### **Step 4: Initialize Prisma**
```bash
# Initialize Prisma (if not already done)
npx prisma init

# Generate Prisma client
npx prisma generate

# Push schema to database (for development)
npx prisma db push

# OR run migrations (for production)
npx prisma migrate dev --name init
```

### **Step 5: Seed Initial Data**
```bash
npx prisma db seed
```

## 📊 Database Schema Overview

### **Core Business Tables:**
- **Users** - Authentication and user management
- **Contacts** - Lead management and inquiries  
- **Products** - Product catalog with categories and variants
- **Suppliers** - Supplier relationship management
- **Quotes** - Quote generation and management
- **Orders** - Order processing and fulfillment
- **Payments** - Payment tracking and invoicing
- **Shipments** - Logistics and tracking
- **Documents** - Document management and compliance

### **Supporting Tables:**
- **Analytics** - User behavior and business metrics
- **Notifications** - System notifications
- **Audit Logs** - Change tracking for compliance
- **System Settings** - Application configuration

## 🔧 Migration Commands

### **Development Workflow:**
```bash
# Apply schema changes to database
npx prisma db push

# Reset database (⚠️ DELETES ALL DATA)
npx prisma migrate reset

# Generate Prisma client after schema changes
npx prisma generate

# Open Prisma Studio (database GUI)
npx prisma studio
```

### **Production Workflow:**
```bash
# Create migration
npx prisma migrate dev --name descriptive_migration_name

# Deploy migrations to production
npx prisma migrate deploy

# Generate production client
npx prisma generate
```

## 📈 Performance Optimization

### **Indexes Created:**
- User email and role indexes
- Contact inquiry tracking
- Product SKU and category indexes
- Order and payment tracking
- Analytics event indexes

### **Database Views:**
- `active_products_view` - Products with category info
- `order_summary_view` - Order summaries with client details
- `pending_quotes_view` - Quotes requiring attention

## 🚨 Security Considerations

1. **Never commit `.env` file** to version control
2. **Use strong passwords** for database users
3. **Enable SSL** for database connections in production
4. **Regular backups** are essential
5. **Rotate JWT secrets** periodically

## 🔄 Backup & Recovery

### **Daily Backup Script:**
```bash
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
pg_dump -h localhost -U kaashirath_user kaashirath_db > backup_$DATE.sql
```

### **Restore from Backup:**
```bash
psql -h localhost -U kaashirath_user -d kaashirath_db < backup_YYYYMMDD_HHMMSS.sql
```

## 🌐 Cloud Database Options

### **Option 1: Supabase (Recommended for MVP)**
```bash
# Connection string format:
DATABASE_URL="postgresql://postgres:[password]@db.[ref].supabase.co:5432/postgres"
```

### **Option 2: AWS RDS**
```bash
# Connection string format:
DATABASE_URL="postgresql://username:password@kaashirath-db.cluster-xyz.us-east-1.rds.amazonaws.com:5432/kaashirath_db"
```

### **Option 3: Google Cloud SQL**
```bash
# Connection string format:
DATABASE_URL="postgresql://username:password@ip-address:5432/kaashirath_db"
```

## 🎯 Next Steps

1. **Set up development database** using local PostgreSQL
2. **Run initial migrations** and seed data
3. **Update API routes** to use Prisma client
4. **Implement proper error handling** in database operations
5. **Set up production database** when ready to deploy

## 📚 Useful Commands

```bash
# Check database status
npx prisma db pull

# Validate schema
npx prisma validate

# Format schema file
npx prisma format

# View database with GUI
npx prisma studio

# Generate ERD (requires graphviz)
npx prisma generate --generator erd
```

## 🛡️ Database Security Checklist

- [ ] Database user has minimal required permissions
- [ ] SSL/TLS enabled for connections
- [ ] Regular backups configured
- [ ] Sensitive data encrypted at rest
- [ ] Audit logging enabled
- [ ] Database firewall rules configured
- [ ] Environment variables properly secured
- [ ] No hardcoded credentials in code

This comprehensive database setup will replace all the security vulnerabilities identified in the Security Audit Report and provide a production-ready foundation for your textile export business.
