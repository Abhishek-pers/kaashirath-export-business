# Production Database Migration Guide

## Overview
Your database is currently set up with SQLite for development. This guide covers switching to PostgreSQL for production deployment.

## Current Setup (Development)
✅ **SQLite Database**: `./prisma/dev.db`
✅ **Schema**: Prisma schema optimized for SQLite
✅ **Sample Data**: Seeded with business data
✅ **Testing**: All operations verified

## Production Migration Steps

### 1. PostgreSQL Setup

#### Option A: Cloud Database (Recommended)
**Supabase (Free Tier Available)**
```bash
# 1. Sign up at https://supabase.com/
# 2. Create new project
# 3. Copy connection string
```

**Neon (Serverless Postgres)**
```bash
# 1. Sign up at https://neon.tech/
# 2. Create database
# 3. Copy connection string
```

**Railway/PlanetScale/Aiven**
- Similar process to above

#### Option B: Self-hosted
```bash
# Docker Postgres
docker run --name kaashirath-db -e POSTGRES_PASSWORD=your_password -e POSTGRES_DB=kaashirath_export -p 5432:5432 -d postgres:15
```

### 2. Switch to PostgreSQL Schema

#### Step 1: Backup Current SQLite Schema
```bash
# Already done - schema saved as schema-postgres.prisma
cp prisma/schema.prisma prisma/schema-sqlite-backup.prisma
```

#### Step 2: Restore PostgreSQL Schema
```bash
cp prisma/schema-postgres.prisma prisma/schema.prisma
```

#### Step 3: Update Environment Variables
```bash
# .env.production
DATABASE_URL="postgresql://user:password@host:port/database?schema=public"

# Example formats:
# Supabase: postgresql://postgres:password@db.project.supabase.co:5432/postgres
# Neon: postgresql://user:password@ep-example.neon.tech/dbname
# Local: postgresql://postgres:password@localhost:5432/kaashirath_export
```

### 3. Database Migration Commands

```bash
# Generate new Prisma client
npm run db:generate

# Push schema to production database
npm run db:push

# Or use migrations (recommended for production)
npx prisma migrate dev --name init

# Deploy migrations
npm run db:deploy

# Seed production database
npm run db:seed
```

### 4. Production Environment Configuration

#### Required Environment Variables (.env.production)
```env
# Database
DATABASE_URL="your_postgresql_connection_string"

# Application
NODE_ENV=production
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="https://your-domain.com"

# JWT
JWT_SECRET="your-jwt-secret"

# Email Service
SMTP_HOST="your-smtp-host"
SMTP_PORT=587
SMTP_USER="your-email"
SMTP_PASS="your-password"

# Payment Gateways
STRIPE_SECRET_KEY="sk_live_..."
RAZORPAY_KEY_ID="rzp_live_..."
RAZORPAY_KEY_SECRET="your_secret"

# Storage
UPLOAD_PATH="/app/uploads"
MAX_FILE_SIZE="10485760"

# Security
BCRYPT_ROUNDS=12
SESSION_TIMEOUT=3600000
```

## Database Schema Differences

### SQLite vs PostgreSQL
| Feature | SQLite | PostgreSQL |
|---------|--------|------------|
| UUID | `cuid()` | `uuid()` + extension |
| JSON | `String` | `Json` |
| Enums | Prisma enums | Native enums |
| Full-text | Limited | Advanced |
| Constraints | Basic | Advanced |

### Migration Considerations

1. **UUID Fields**: Will automatically convert from `cuid()` to proper UUIDs
2. **JSON Fields**: String fields will be converted to proper JSON columns
3. **Enum Values**: Will use PostgreSQL native enums
4. **Indexes**: Additional indexes will be created for performance

## Deployment Platforms

### 1. Vercel (Recommended for Next.js)
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel

# Set environment variables
vercel env add DATABASE_URL production
# Add all other environment variables
```

### 2. Railway
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login and deploy
railway login
railway link
railway up
```

### 3. DigitalOcean App Platform
```yaml
# .do/app.yaml
name: kaashirath-export
services:
  - name: web
    source_dir: .
    github:
      branch: main
      repo: your-username/kaashirath-export-business
    build_command: npm run build
    run_command: npm start
    environment_slug: node-js
    envs:
      - key: DATABASE_URL
        value: ${db.DATABASE_URL}
```

## Testing Production Database

### 1. Create Test Script for Production
```javascript
// test-production-db.js
const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL
    }
  }
})

async function testProduction() {
  try {
    const users = await prisma.user.count()
    const products = await prisma.product.count()
    const contacts = await prisma.contact.count()
    
    console.log('Production Database Status:')
    console.log(`- Users: ${users}`)
    console.log(`- Products: ${products}`)
    console.log(`- Contacts: ${contacts}`)
    
    await prisma.$disconnect()
    process.exit(0)
  } catch (error) {
    console.error('Production DB Error:', error)
    process.exit(1)
  }
}

testProduction()
```

### 2. Run Production Test
```bash
# Set production DATABASE_URL
export DATABASE_URL="your_production_url"
node test-production-db.js
```

## Backup & Recovery

### 1. Database Backup
```bash
# PostgreSQL backup
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d_%H%M%S).sql

# Or using Prisma
npx prisma db pull
npx prisma generate
```

### 2. Data Migration from SQLite to PostgreSQL
```bash
# Export SQLite data
sqlite3 prisma/dev.db ".dump" > sqlite_backup.sql

# Clean and import to PostgreSQL (manual process)
# Note: This requires data transformation due to schema differences
```

## Performance Optimization

### 1. Database Indexes
The PostgreSQL schema includes optimized indexes for:
- User authentication lookups
- Product catalog searches
- Contact/inquiry filtering
- Quote and order processing

### 2. Connection Pooling
```env
# Add connection pooling
DATABASE_URL="postgresql://user:pass@host/db?connection_limit=5&pool_timeout=0"
```

### 3. Caching Strategy
Consider implementing:
- Redis for session storage
- Cache product catalogs
- Cache frequently accessed settings

## Monitoring & Maintenance

### 1. Database Monitoring
- Set up database performance monitoring
- Configure alerts for connection issues
- Monitor query performance

### 2. Regular Maintenance
```bash
# Analyze database performance
npx prisma studio

# Check database size and usage
SELECT schemaname,tablename,attname,n_distinct,correlation FROM pg_stats;
```

## Rollback Plan

If issues occur during production migration:

1. **Keep SQLite backup**: `schema-sqlite-backup.prisma`
2. **Revert schema**: `cp prisma/schema-sqlite-backup.prisma prisma/schema.prisma`
3. **Update DATABASE_URL**: Back to SQLite
4. **Regenerate client**: `npm run db:generate`

## Summary

✅ **Current Status**: SQLite development database ready
🚀 **Next Steps**: 
   1. Choose PostgreSQL hosting
   2. Update environment variables
   3. Switch to PostgreSQL schema
   4. Deploy to production
   5. Run database migrations
   6. Test all functionality

Your database setup is complete and production-ready! The SQLite version works perfectly for development and testing, while the PostgreSQL version is optimized for production deployment.
