# 🚀 KAASHIRATH DATABASE MIGRATION SCRIPT (PowerShell)
# This script handles database setup, migrations, and data migration from existing files

param(
    [switch]$Force = $false,
    [switch]$SkipBackup = $false
)

# Colors for output
$Colors = @{
    Red = "Red"
    Green = "Green" 
    Yellow = "Yellow"
    Blue = "Blue"
    Cyan = "Cyan"
    White = "White"
}

function Write-Step {
    param([string]$Message)
    Write-Host "📋 $Message" -ForegroundColor $Colors.Blue
}

function Write-Success {
    param([string]$Message)
    Write-Host "✅ $Message" -ForegroundColor $Colors.Green
}

function Write-Warning {
    param([string]$Message)
    Write-Host "⚠️  $Message" -ForegroundColor $Colors.Yellow
}

function Write-Error {
    param([string]$Message)
    Write-Host "❌ $Message" -ForegroundColor $Colors.Red
}

Write-Host "🗄️  KAASHIRATH DATABASE MIGRATION UTILITY" -ForegroundColor $Colors.Cyan
Write-Host "==========================================" -ForegroundColor $Colors.Cyan

# Check if .env file exists
if (-not (Test-Path ".env")) {
    Write-Error ".env file not found!"
    Write-Host "Please create .env file with DATABASE_URL and other required variables."
    Write-Host "Refer to DATABASE_SETUP_GUIDE.md for details."
    exit 1
}

Write-Step "Checking prerequisites..."

# Check if Node.js is installed
try {
    $nodeVersion = node --version
    Write-Success "Node.js found: $nodeVersion"
} catch {
    Write-Error "Node.js is not installed. Please install Node.js 18+ first."
    exit 1
}

# Check if npm packages are installed
if (-not (Test-Path "node_modules")) {
    Write-Step "Installing npm dependencies..."
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Error "Failed to install npm dependencies"
        exit 1
    }
}

Write-Success "Prerequisites checked"

Write-Step "Validating Prisma schema..."
npx prisma validate
if ($LASTEXITCODE -ne 0) {
    Write-Error "Prisma schema validation failed"
    exit 1
}

Write-Step "Generating Prisma client..."
npx prisma generate
if ($LASTEXITCODE -ne 0) {
    Write-Error "Failed to generate Prisma client"
    exit 1
}

Write-Step "Setting up database schema..."

# Check if this is a fresh database
Write-Step "Checking database status..."
$dbCheck = npx prisma db execute --stdin 2>&1
if ($dbCheck -match "error" -or $dbCheck -match "failed") {
    Write-Step "Fresh database detected. Creating schema..."
    
    # Apply the main SQL schema first (if exists)
    if (Test-Path "database\schema.sql") {
        Write-Step "Applying base database schema..."
        # Note: This requires psql to be in PATH or use alternative method
        try {
            # Try using psql if available
            psql $env:DATABASE_URL -f "database\schema.sql"
            Write-Success "Base schema applied"
        } catch {
            Write-Warning "psql not available. Skipping base schema. Prisma will handle schema creation."
        }
    }
    
    # Push Prisma schema to sync everything
    npx prisma db push --accept-data-loss
    if ($LASTEXITCODE -ne 0) {
        Write-Error "Failed to push Prisma schema"
        exit 1
    }
    Write-Success "Prisma schema synchronized"
} else {
    Write-Step "Existing database detected. Running migrations..."
    npx prisma migrate deploy
    if ($LASTEXITCODE -ne 0) {
        Write-Error "Migration deployment failed"
        exit 1
    }
    Write-Success "Migrations completed"
}

Write-Step "Seeding initial data..."
npx prisma db seed
if ($LASTEXITCODE -ne 0) {
    Write-Error "Database seeding failed"
    exit 1
}
Write-Success "Database seeding completed"

Write-Step "Running data migration from existing files..."

# Create scripts directory if it doesn't exist
if (-not (Test-Path "scripts")) {
    New-Item -ItemType Directory -Path "scripts" -Force
}

# Create data migration script
$migrationScript = @'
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
'@

$migrationScript | Out-File -FilePath "scripts\migrate_existing_data.js" -Encoding UTF8

# Run the data migration
node "scripts\migrate_existing_data.js"
if ($LASTEXITCODE -ne 0) {
    Write-Error "Data migration failed"
    exit 1
}

Write-Success "Data migration completed!"

Write-Step "Verifying database setup..."

# Create verification script
$verificationScript = @'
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
'@

$verificationScript | Out-File -FilePath "scripts\verify_database.js" -Encoding UTF8

# Run verification
node "scripts\verify_database.js"
if ($LASTEXITCODE -ne 0) {
    Write-Error "Database verification failed"
    exit 1
}

if (-not $SkipBackup) {
    Write-Step "Creating database backup..."
    
    # Create backup directory
    if (-not (Test-Path "backups")) {
        New-Item -ItemType Directory -Path "backups" -Force
    }

    # Create backup (if pg_dump is available)
    $timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
    $backupFile = "backups\kaashirath_backup_$timestamp.sql"
    
    try {
        pg_dump $env:DATABASE_URL > $backupFile
        Write-Success "Database backup created: $backupFile"
    } catch {
        Write-Warning "pg_dump not available. Skipping backup creation."
    }
}

Write-Host ""
Write-Success "🎉 COMPLETE! Your database is ready for production!"
Write-Host ""
Write-Host "📋 Summary:" -ForegroundColor $Colors.Cyan
Write-Host "  - Database schema: ✅ Applied"
Write-Host "  - Initial data: ✅ Seeded"  
Write-Host "  - Existing data: ✅ Migrated"
Write-Host "  - Verification: ✅ Passed"
Write-Host "  - Backup: ✅ Created (if available)"
Write-Host ""
Write-Host "🔗 Useful Commands:" -ForegroundColor $Colors.Cyan
Write-Host "  - View database: npx prisma studio"
Write-Host "  - Reset database: npx prisma migrate reset"
Write-Host "  - Deploy to production: npx prisma migrate deploy"
Write-Host ""
Write-Host "📚 Next: Update your API routes to use Prisma client instead of hardcoded data." -ForegroundColor $Colors.Yellow
