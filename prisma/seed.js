const { PrismaClient } = require('@prisma/client')
const bcrypt = require('bcryptjs')

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seeding...')

  // 1. Create System Settings
  console.log('Creating system settings...')
  const settingsData = [
    {
      key: 'company_name',
      value: 'Kaashirath Export Business',
      category: 'company',
      description: 'Official company name'
    },
    {
      key: 'company_email',
      value: 'info@kaashirath.com',
      category: 'company',
      description: 'Main company email'
    },
    {
      key: 'company_phone',
      value: '+91-9876543210',
      category: 'company',
      description: 'Primary contact number'
    },
    {
      key: 'min_order_value',
      value: '1000',
      category: 'business',
      description: 'Minimum order value in USD'
    },
    {
      key: 'currency',
      value: 'USD',
      category: 'business',
      description: 'Primary business currency'
    }
  ]

  for (const setting of settingsData) {
    await prisma.systemSetting.upsert({
      where: { key: setting.key },
      update: {},
      create: setting
    })
  }

  // 2. Create Admin User
  console.log('Creating admin user...')
  const hashedPassword = await bcrypt.hash('Admin@2024!', 12)
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@kaashirath.com' },
    update: {},
    create: {
      email: 'admin@kaashirath.com',
      password: hashedPassword,
      name: 'System Administrator',
      role: 'ADMIN',
      isActive: true,
      emailVerified: true,
      metadata: JSON.stringify({
        department: 'Administration',
        joinDate: new Date().toISOString(),
        permissions: ['full_access']
      })
    }
  })

  // 3. Create Product Categories
  console.log('Creating product categories...')
  const categories = [
    {
      name: 'Textiles',
      description: 'Traditional and modern textile products',
      slug: 'textiles',
      isActive: true
    },
    {
      name: 'Garments',
      description: 'Ready-made clothing and apparels',
      slug: 'garments',
      isActive: true
    },
    {
      name: 'Spices',
      description: 'Premium quality Indian spices',
      slug: 'spices',
      isActive: true
    },
    {
      name: 'Grains & Cereals',
      description: 'Agricultural products and grains',
      slug: 'grains',
      isActive: true
    }
  ]

  const createdCategories = []
  for (const category of categories) {
    const created = await prisma.productCategory.upsert({
      where: { slug: category.slug },
      update: {},
      create: category
    })
    createdCategories.push(created)
  }

  // 4. Create Sample Products
  console.log('Creating sample products...')
  const products = [
    {
      name: 'Premium Basmati Rice',
      description: 'Export quality long-grain Basmati rice from Uttar Pradesh.',
      sku: 'KE-RICE-001',
      categoryId: createdCategories.find(c => c.slug === 'grains').id,
      basePrice: 1200,
      currency: 'USD',
      unit: 'MT',
      minOrderQuantity: 5,
      stockQuantity: 1000,
      weight: 1000,
      weightUnit: 'KG',
      isActive: true,
      isFeatured: true,
      metadata: JSON.stringify({
        origin: 'Uttar Pradesh',
        grade: 'Export Quality',
        packaging: '25kg, 50kg bags',
        shelfLife: '24 months'
      })
    },
    {
      name: 'Cotton Fabric Rolls',
      description: 'Premium quality cotton fabric suitable for garment manufacturing.',
      sku: 'KE-TEXT-001',
      categoryId: createdCategories.find(c => c.slug === 'textiles').id,
      basePrice: 3.5,
      currency: 'USD',
      unit: 'METER',
      minOrderQuantity: 1000,
      stockQuantity: 50000,
      weight: 0.2,
      weightUnit: 'KG',
      isActive: true,
      isFeatured: true,
      metadata: JSON.stringify({
        fabricType: '100% Cotton',
        gsm: '140-160',
        width: '58-60 inches'
      })
    },
    {
      name: 'Turmeric Powder',
      description: 'Premium quality turmeric powder with high curcumin content.',
      sku: 'KE-SPICE-001',
      categoryId: createdCategories.find(c => c.slug === 'spices').id,
      basePrice: 2800,
      currency: 'USD',
      unit: 'MT',
      minOrderQuantity: 1,
      stockQuantity: 100,
      weight: 1000,
      weightUnit: 'KG',
      isActive: true,
      isFeatured: true,
      metadata: JSON.stringify({
        curcumin: '3-5%',
        moisture: 'Max 10%',
        packaging: '25kg PP bags'
      })
    }
  ]

  for (const product of products) {
    await prisma.product.upsert({
      where: { sku: product.sku },
      update: {},
      create: product
    })
    console.log(`Created product: ${product.name}`)
  }

  // 5. Create Sample Contact/Inquiry
  console.log('Creating sample inquiry...')
  try {
    await prisma.contact.create({
      data: {
        inquiryId: 'INQ-' + Date.now(),
        name: 'John Smith',
        email: 'john.smith@globalimports.com',
        phone: '+1-555-0123',
        company: 'Global Imports LLC',
        country: 'United States',
        productInterest: 'Basmati Rice',
        message: 'We are interested in importing premium Basmati rice for the US market.',
        source: 'WEBSITE',
        status: 'NEW',
        priority: 'HIGH',
        metadata: JSON.stringify({
          company_size: '50-100 employees',
          referral_source: 'Google Search'
        })
      }
    })
  } catch (e) {
    console.log('Contact already exists, skipping...')
  }

  // 6. Create Notification Templates
  console.log('Creating notification templates...')
  const notificationTemplates = [
    {
      name: 'Welcome Email',
      subject: 'Welcome to Kaashirath Export Business',
      content: `Dear {{name}},

Welcome to Kaashirath Export Business! We're excited to have you as our partner.

Best regards,
Kaashirath Export Team`,
      type: 'EMAIL',
      isActive: true
    },
    {
      name: 'Quote Request Acknowledgment',
      subject: 'Quote Request Received - {{inquiry_id}}',
      content: `Dear {{name}},

Thank you for your interest in our products. We have received your inquiry.

Best regards,
Kaashirath Export Team`,
      type: 'EMAIL',
      isActive: true
    }
  ]

  for (const template of notificationTemplates) {
    await prisma.notificationTemplate.upsert({
      where: { name: template.name },
      update: {},
      create: template
    })
  }

  console.log('✅ Database seeding completed successfully!')
  console.log('')
  console.log('📊 Summary:')
  console.log(`- Admin User: admin@kaashirath.com (password: Admin@2024!)`)
  console.log(`- Product Categories: ${categories.length}`)
  console.log(`- Sample Products: ${products.length}`)
  console.log(`- Sample Inquiry: 1`)
  console.log(`- Notification Templates: ${notificationTemplates.length}`)
  console.log('')
  console.log('🚀 You can now start using the application!')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error('❌ Error during seeding:', e)
    await prisma.$disconnect()
    process.exit(1)
  })
