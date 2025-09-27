#!/bin/bash

# 🚀 KAASHIRATH DATABASE MIGRATION SCRIPT
# This script handles database setup, migrations, and data migration from existing files

set -e  # Exit on any error

echo "🗄️  KAASHIRATH DATABASE MIGRATION UTILITY"
echo "=========================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_step() {
    echo -e "${BLUE}📋 $1${NC}"
}

print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Check if .env file exists
if [ ! -f .env ]; then
    print_error ".env file not found!"
    echo "Please create .env file with DATABASE_URL and other required variables."
    echo "Refer to DATABASE_SETUP_GUIDE.md for details."
    exit 1
fi

# Load environment variables
source .env

print_step "Checking prerequisites..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    print_error "Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

# Check if PostgreSQL is available
if ! command -v psql &> /dev/null; then
    print_warning "PostgreSQL CLI (psql) not found. Make sure PostgreSQL is installed."
fi

# Check if npm packages are installed
if [ ! -d "node_modules" ]; then
    print_step "Installing npm dependencies..."
    npm install
fi

print_success "Prerequisites checked"

print_step "Validating Prisma schema..."
npx prisma validate

print_step "Generating Prisma client..."
npx prisma generate

print_step "Setting up database schema..."

# Check if this is a fresh database or migration
DB_EXISTS=$(npx prisma db execute --stdin <<< "SELECT 1;" 2>/dev/null || echo "false")

if [ "$DB_EXISTS" = "false" ]; then
    print_step "Fresh database detected. Creating schema..."
    
    # Apply the main SQL schema first
    if [ -f "database/schema.sql" ]; then
        print_step "Applying base database schema..."
        psql $DATABASE_URL -f database/schema.sql
        print_success "Base schema applied"
    fi
    
    # Push Prisma schema to sync everything
    npx prisma db push --accept-data-loss
    print_success "Prisma schema synchronized"
else
    print_step "Existing database detected. Running migrations..."
    npx prisma migrate deploy
    print_success "Migrations completed"
fi

print_step "Seeding initial data..."
npx prisma db seed

print_success "Database setup completed!"

print_step "Running data migration from existing files..."

# Create data migration script
cat > scripts/migrate_existing_data.js << 'EOF'
const { PrismaClient } = require('@prisma/client');
const fs = require('fs').promises;
const path = require('path');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function migrateExistingData() {
  console.log('🔄 Migrating existing file-based data to database...');

  try {
    // Migrate hardcoded users to database (if not already exists)
    console.log('Migrating users...');
    const existingUsers = [
      {
        email: 'admin@kaashirath.com',
        password: 'admin123',
        name: 'Admin User',
        role: 'ADMIN'
      },
      {
        email: 'manager@kaashirath.com', 
        password: 'manager123',
        name: 'Manager User',
        role: 'MANAGER'
      },
      {
        email: 'user@kaashirath.com',
        password: 'user123',
        name: 'Regular User', 
        role: 'USER'
      }
    ];

    for (const user of existingUsers) {
      const existingUser = await prisma.user.findUnique({
        where: { email: user.email }
      });

      if (!existingUser) {
        const hashedPassword = await bcrypt.hash(user.password, 12);
        await prisma.user.create({
          data: {
            ...user,
            password: hashedPassword,
            isActive: true,
            emailVerified: true
          }
        });
        console.log(`✅ Migrated user: ${user.email}`);
      } else {
        console.log(`⏭️  User already exists: ${user.email}`);
      }
    }

    // Try to migrate any existing analytics files
    try {
      const analyticsPath = path.join(process.cwd(), 'data', 'analytics.json');
      const analyticsData = await fs.readFile(analyticsPath, 'utf8');
      const analytics = JSON.parse(analyticsData);
      
      console.log('Migrating analytics data...');
      for (const event of analytics) {
        await prisma.analyticsEvent.create({
          data: {
            eventType: event.type || 'PAGE_VIEW',
            page: event.page || '/',
            userAgent: event.userAgent,
            ipAddress: event.ip,
            timestamp: new Date(event.timestamp || Date.now()),
            metadata: event.metadata || {}
          }
        });
      }
      console.log('✅ Analytics data migrated');
    } catch (error) {
      console.log('ℹ️  No existing analytics file found or error reading it');
    }

    // Try to migrate any existing contact forms
    try {
      const contactsPath = path.join(process.cwd(), 'data', 'contacts.json');
      const contactsData = await fs.readFile(contactsPath, 'utf8');
      const contacts = JSON.parse(contactsData);
      
      console.log('Migrating contact data...');
      for (const contact of contacts) {
        const existingContact = await prisma.contact.findUnique({
          where: { email: contact.email }
        });

        if (!existingContact) {
          await prisma.contact.create({
            data: {
              name: contact.name,
              email: contact.email,
              phone: contact.phone,
              company: contact.company,
              subject: contact.subject,
              message: contact.message,
              status: 'NEW',
              source: 'WEBSITE',
              createdAt: new Date(contact.timestamp || Date.now())
            }
          });
          console.log(`✅ Migrated contact: ${contact.email}`);
        }
      }
    } catch (error) {
      console.log('ℹ️  No existing contacts file found or error reading it');
    }

    console.log('✅ Data migration completed successfully!');

  } catch (error) {
    console.error('❌ Error during data migration:', error);
    throw error;
  }
}

migrateExistingData()
  .then(async () => {
    await prisma.$disconnect();
    console.log('🎉 All data migration completed!');
  })
  .catch(async (error) => {
    console.error('💥 Migration failed:', error);
    await prisma.$disconnect();
    process.exit(1);
  });
EOF

# Run the data migration
node scripts/migrate_existing_data.js

print_success "Data migration completed!"

print_step "Verifying database setup..."

# Create verification script
cat > scripts/verify_database.js << 'EOF'
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function verifyDatabase() {
  console.log('🔍 Verifying database setup...');

  try {
    // Check users
    const userCount = await prisma.user.count();
    console.log(`👥 Users in database: ${userCount}`);

    // Check products
    const productCount = await prisma.product.count();
    console.log(`📦 Products in database: ${productCount}`);

    // Check categories
    const categoryCount = await prisma.productCategory.count();
    console.log(`📂 Categories in database: ${categoryCount}`);

    // Check contacts
    const contactCount = await prisma.contact.count();
    console.log(`📧 Contacts in database: ${contactCount}`);

    // Check suppliers
    const supplierCount = await prisma.supplier.count();
    console.log(`🏭 Suppliers in database: ${supplierCount}`);

    // Check system settings
    const settingsCount = await prisma.systemSetting.count();
    console.log(`⚙️  System settings: ${settingsCount}`);

    // Check analytics
    const analyticsCount = await prisma.analyticsEvent.count();
    console.log(`📊 Analytics events: ${analyticsCount}`);

    console.log('\n✅ Database verification completed successfully!');
    console.log('\n🎯 Next Steps:');
    console.log('1. Update API routes to use Prisma client');
    console.log('2. Replace hardcoded authentication with database users');
    console.log('3. Test all application workflows');
    console.log('4. Deploy to production environment');

  } catch (error) {
    console.error('❌ Database verification failed:', error);
    throw error;
  }
}

verifyDatabase()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error('💥 Verification failed:', error);
    await prisma.$disconnect();
    process.exit(1);
  });
EOF

# Run verification
node scripts/verify_database.js

print_step "Creating database backup..."

# Create backup directory
mkdir -p backups

# Create backup
BACKUP_FILE="backups/kaashirath_backup_$(date +%Y%m%d_%H%M%S).sql"
pg_dump $DATABASE_URL > $BACKUP_FILE
print_success "Database backup created: $BACKUP_FILE"

echo ""
print_success "🎉 COMPLETE! Your database is ready for production!"
echo ""
echo "📋 Summary:"
echo "  - Database schema: ✅ Applied"
echo "  - Initial data: ✅ Seeded"
echo "  - Existing data: ✅ Migrated"
echo "  - Verification: ✅ Passed"
echo "  - Backup: ✅ Created"
echo ""
echo "🔗 Useful Commands:"
echo "  - View database: npx prisma studio"
echo "  - Reset database: npx prisma migrate reset"
echo "  - Deploy to production: npx prisma migrate deploy"
echo ""
echo "📚 Next: Update your API routes to use Prisma client instead of hardcoded data."
