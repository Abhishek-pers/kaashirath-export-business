import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting database seeding...')

  // 1. Create System Settings
  console.log('Creating system settings...')
  const systemSettings = await prisma.systemSetting.createMany({
    data: [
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
        key: 'company_address',
        value: 'Export House, Sector 15, Noida, Uttar Pradesh, India - 201301',
        category: 'company',
        description: 'Company address'
      },
      {
        key: 'gst_number',
        value: '09AABCU9603R1ZU',
        category: 'compliance',
        description: 'GST Registration Number'
      },
      {
        key: 'iec_number',
        value: '0306064294',
        category: 'compliance',
        description: 'Import Export Code'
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
      },
      {
        key: 'payment_terms',
        value: '30% advance, 70% against shipment',
        category: 'business',
        description: 'Standard payment terms'
      },
      {
        key: 'notification_email',
        value: 'notifications@kaashirath.com',
        category: 'system',
        description: 'Email for system notifications'
      }
    ],
    skipDuplicates: true
  })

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
      metadata: {
        department: 'Administration',
        joinDate: new Date().toISOString(),
        permissions: ['full_access']
      }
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
      name: 'Handloom Products',
      description: 'Traditional handwoven products',
      slug: 'handloom',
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
    },
    {
      name: 'Vegetables',
      description: 'Fresh and processed vegetables',
      slug: 'vegetables',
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
      description: 'Export quality long-grain Basmati rice from Uttar Pradesh. Aged for perfect aroma and taste.',
      sku: 'KE-RICE-001',
      categoryId: createdCategories.find(c => c.slug === 'grains')!.id,
      basePrice: 1200,
      currency: 'USD',
      unit: 'MT',
      minOrderQuantity: 5,
      stockQuantity: 1000,
      weight: 1000,
      weightUnit: 'KG',
      isActive: true,
      isFeatured: true,
      metadata: {
        origin: 'Uttar Pradesh',
        grade: 'Export Quality',
        packaging: '25kg, 50kg bags',
        shelfLife: '24 months',
        certifications: ['FSSAI', 'Export License']
      },
      specifications: [
        { name: 'Grain Length', value: '6.5-7.0mm', unit: 'MM' },
        { name: 'Moisture Content', value: '12-14%', unit: 'PERCENT' },
        { name: 'Broken Grains', value: 'Max 1%', unit: 'PERCENT' },
        { name: 'Purity', value: '99.5%', unit: 'PERCENT' }
      ]
    },
    {
      name: 'Cotton Fabric Rolls',
      description: 'Premium quality cotton fabric suitable for garment manufacturing.',
      sku: 'KE-TEXT-001',
      categoryId: createdCategories.find(c => c.slug === 'textiles')!.id,
      basePrice: 3.5,
      currency: 'USD',
      unit: 'METER',
      minOrderQuantity: 1000,
      stockQuantity: 50000,
      weight: 0.2,
      weightUnit: 'KG',
      isActive: true,
      isFeatured: true,
      metadata: {
        fabricType: '100% Cotton',
        gsm: '140-160',
        width: '58-60 inches',
        finish: 'Mercerized'
      },
      specifications: [
        { name: 'Width', value: '58-60', unit: 'INCH' },
        { name: 'GSM', value: '140-160', unit: 'GSM' },
        { name: 'Thread Count', value: '60x60', unit: 'TPI' },
        { name: 'Shrinkage', value: 'Max 3%', unit: 'PERCENT' }
      ]
    },
    {
      name: 'Turmeric Powder',
      description: 'Premium quality turmeric powder with high curcumin content.',
      sku: 'KE-SPICE-001',
      categoryId: createdCategories.find(c => c.slug === 'spices')!.id,
      basePrice: 2800,
      currency: 'USD',
      unit: 'MT',
      minOrderQuantity: 1,
      stockQuantity: 100,
      weight: 1000,
      weightUnit: 'KG',
      isActive: true,
      isFeatured: true,
      metadata: {
        curcumin: '3-5%',
        moisture: 'Max 10%',
        packaging: '25kg PP bags',
        origin: 'Uttar Pradesh'
      },
      specifications: [
        { name: 'Curcumin Content', value: '3-5%', unit: 'PERCENT' },
        { name: 'Moisture', value: 'Max 10%', unit: 'PERCENT' },
        { name: 'Ash Content', value: 'Max 9%', unit: 'PERCENT' },
        { name: 'Mesh Size', value: '80-100', unit: 'MESH' }
      ]
    },
    {
      name: 'Handloom Cotton Sarees',
      description: 'Traditional handwoven cotton sarees with authentic designs.',
      sku: 'KE-HAND-001',
      categoryId: createdCategories.find(c => c.slug === 'handloom')!.id,
      basePrice: 45,
      currency: 'USD',
      unit: 'PIECE',
      minOrderQuantity: 50,
      stockQuantity: 500,
      weight: 0.5,
      weightUnit: 'KG',
      isActive: true,
      isFeatured: true,
      metadata: {
        material: '100% Cotton',
        length: '6.5 meters',
        weave: 'Handloom',
        care: 'Dry clean recommended'
      },
      specifications: [
        { name: 'Length', value: '6.5', unit: 'METER' },
        { name: 'Width', value: '1.2', unit: 'METER' },
        { name: 'Weight', value: '500', unit: 'GRAM' },
        { name: 'Thread Count', value: '80x80', unit: 'TPI' }
      ]
    },
    {
      name: 'Organic Wheat Flour',
      description: 'Stone-ground organic wheat flour from certified farms.',
      sku: 'KE-GRAIN-002',
      categoryId: createdCategories.find(c => c.slug === 'grains')!.id,
      basePrice: 800,
      currency: 'USD',
      unit: 'MT',
      minOrderQuantity: 10,
      stockQuantity: 500,
      weight: 1000,
      weightUnit: 'KG',
      isActive: true,
      isFeatured: false,
      metadata: {
        organic: true,
        certification: 'USDA Organic',
        grinding: 'Stone ground',
        protein: '11-13%'
      },
      specifications: [
        { name: 'Protein Content', value: '11-13%', unit: 'PERCENT' },
        { name: 'Moisture', value: 'Max 14%', unit: 'PERCENT' },
        { name: 'Ash Content', value: 'Max 1.5%', unit: 'PERCENT' },
        { name: 'Gluten', value: '28-32%', unit: 'PERCENT' }
      ]
    }
  ]

  for (const product of products) {
    const { specifications, ...productData } = product
    const createdProduct = await prisma.product.upsert({
      where: { sku: product.sku },
      update: {},
      create: {
        ...productData,
        specifications: {
          create: specifications
        }
      }
    })
    console.log(`Created product: ${createdProduct.name}`)
  }

  // 5. Create Sample Suppliers
  console.log('Creating sample suppliers...')
  const suppliers = [
    {
      name: 'UP Cotton Mills Pvt Ltd',
      email: 'contact@upcottonmills.com',
      phone: '+91-9876543210',
      address: 'Industrial Area, Kanpur, Uttar Pradesh - 208012',
      contactPerson: 'Rajesh Kumar',
      rating: 4.5,
      isActive: true,
      isVerified: true,
      metadata: {
        specialization: 'Cotton Textiles',
        yearEstablished: '1995',
        certifications: ['ISO 9001', 'GOTS'],
        capacity: '1000 MT/month'
      }
    },
    {
      name: 'Spice Garden Exports',
      email: 'exports@spicegarden.com',
      phone: '+91-9876543211',
      address: 'Spice Market, Varanasi, Uttar Pradesh - 221001',
      contactPerson: 'Priya Sharma',
      rating: 4.8,
      isActive: true,
      isVerified: true,
      metadata: {
        specialization: 'Spices & Herbs',
        yearEstablished: '2001',
        certifications: ['FSSAI', 'Organic Certified'],
        capacity: '500 MT/month'
      }
    },
    {
      name: 'Heritage Handlooms',
      email: 'info@heritagehandlooms.com',
      phone: '+91-9876543212',
      address: 'Handloom Colony, Varanasi, Uttar Pradesh - 221005',
      contactPerson: 'Suresh Banarasi',
      rating: 4.3,
      isActive: true,
      isVerified: true,
      metadata: {
        specialization: 'Handloom Products',
        yearEstablished: '1980',
        certifications: ['GI Tag', 'Handicrafts Board'],
        capacity: '10000 pieces/month'
      }
    }
  ]

  for (const supplier of suppliers) {
    await prisma.supplier.upsert({
      where: { email: supplier.email },
      update: {},
      create: supplier
    })
    console.log(`Created supplier: ${supplier.name}`)
  }

  // 6. Create Sample Contacts/Inquiries
  console.log('Creating sample inquiries...')
  const inquiries = [
    {
      name: 'John Smith',
      email: 'john.smith@globalimports.com',
      phone: '+1-555-0123',
      company: 'Global Imports LLC',
      country: 'United States',
      subject: 'Bulk Basmati Rice Import Inquiry',
      message: 'We are interested in importing premium Basmati rice for the US market. Please provide pricing for 100MT monthly supply.',
      source: 'WEBSITE',
      status: 'NEW',
      priority: 'HIGH',
      metadata: {
        company_size: '50-100 employees',
        website: 'https://globalimports.com',
        referral_source: 'Google Search'
      }
    },
    {
      name: 'Sarah Johnson',
      email: 'sarah@fashionhub.uk',
      phone: '+44-20-7123-4567',
      company: 'Fashion Hub UK',
      country: 'United Kingdom',
      subject: 'Cotton Fabric for Fashion Industry',
      message: 'Looking for high-quality cotton fabrics for our fashion line. Need samples and bulk pricing.',
      source: 'EMAIL',
      status: 'IN_PROGRESS',
      priority: 'MEDIUM',
      metadata: {
        industry: 'Fashion & Apparel',
        annual_volume: '500-1000 MT',
        preferred_payment: 'LC at sight'
      }
    },
    {
      name: 'Ahmed Hassan',
      email: 'ahmed@middleeastspices.ae',
      phone: '+971-4-123-4567',
      company: 'Middle East Spices Trading',
      country: 'UAE',
      subject: 'Premium Spices Bulk Order',
      message: 'We need quotation for turmeric powder, red chili powder, and other spices. Monthly requirement 50MT.',
      source: 'TRADE_SHOW',
      status: 'QUOTED',
      priority: 'HIGH',
      metadata: {
        trade_show: 'Dubai Food Expo 2024',
        business_type: 'Wholesale Distribution',
        target_market: 'GCC Countries'
      }
    }
  ]

  for (const inquiry of inquiries) {
    await prisma.contact.upsert({
      where: { email: inquiry.email },
      update: {},
      create: inquiry
    })
    console.log(`Created inquiry: ${inquiry.subject}`)
  }

  // 7. Create Notification Templates
  console.log('Creating notification templates...')
  const notificationTemplates = [
    {
      name: 'Welcome Email',
      subject: 'Welcome to Kaashirath Export Business',
      content: `Dear {{name}},

Welcome to Kaashirath Export Business! We're excited to have you as our partner.

We specialize in exporting premium quality textiles, garments, spices, and agricultural products from Uttar Pradesh, India to global markets.

Our team will reach out to you within 24 hours to discuss your requirements.

Best regards,
Kaashirath Export Team`,
      type: 'EMAIL',
      isActive: true
    },
    {
      name: 'Quote Request Acknowledgment',
      subject: 'Quote Request Received - {{inquiry_id}}',
      content: `Dear {{name}},

Thank you for your interest in our products. We have received your inquiry for {{subject}}.

Our team is preparing a detailed quotation and will send it to you within 48 hours.

Inquiry Details:
- Reference: {{inquiry_id}}
- Products: {{products}}
- Quantity: {{quantity}}

For immediate assistance, please contact us at +91-9876543210.

Best regards,
Kaashirath Export Team`,
      type: 'EMAIL',
      isActive: true
    },
    {
      name: 'Order Confirmation',
      subject: 'Order Confirmed - {{order_id}}',
      content: `Dear {{customer_name}},

Your order has been confirmed and is now being processed.

Order Details:
- Order ID: {{order_id}}
- Total Value: {{total_amount}} {{currency}}
- Estimated Delivery: {{delivery_date}}

We will keep you updated on the progress of your order.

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

  // 8. Create Sample Analytics Data
  console.log('Creating sample analytics data...')
  const analyticsEvents = [
    {
      eventType: 'PAGE_VIEW',
      page: '/',
      metadata: {
        referrer: 'google.com',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        country: 'US',
        device: 'desktop'
      }
    },
    {
      eventType: 'PRODUCT_VIEW',
      page: '/products/textiles',
      metadata: {
        product_id: 'KE-TEXT-001',
        category: 'textiles',
        country: 'UK',
        device: 'mobile'
      }
    },
    {
      eventType: 'CONTACT_FORM',
      page: '/contact',
      metadata: {
        form_type: 'inquiry',
        country: 'UAE',
        device: 'desktop'
      }
    }
  ]

  for (const event of analyticsEvents) {
    await prisma.analyticsEvent.create({
      data: event
    })
  }

  // 9. Create Audit Log Entry
  await prisma.auditLog.create({
    data: {
      action: 'DATABASE_SEED',
      entityType: 'SYSTEM',
      entityId: 'system',
      changes: {
        description: 'Initial database seeding completed',
        created_records: {
          users: 1,
          categories: categories.length,
          products: products.length,
          suppliers: suppliers.length,
          contacts: inquiries.length,
          settings: systemSettings.count
        }
      },
      userId: adminUser.id,
      metadata: {
        seed_version: '1.0.0',
        timestamp: new Date().toISOString()
      }
    }
  })

  console.log('✅ Database seeding completed successfully!')
  console.log('')
  console.log('📊 Summary:')
  console.log(`- Admin User: admin@kaashirath.com (password: Admin@2024!)`)
  console.log(`- Product Categories: ${categories.length}`)
  console.log(`- Sample Products: ${products.length}`)
  console.log(`- Sample Suppliers: ${suppliers.length}`)
  console.log(`- Sample Inquiries: ${inquiries.length}`)
  console.log(`- System Settings: Configured`)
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
