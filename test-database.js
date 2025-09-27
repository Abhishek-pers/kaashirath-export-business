// Test script to verify database operations work correctly
const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

async function testDatabase() {
  console.log('🧪 Testing Database Operations...\n')

  try {
    // 1. Test Users
    console.log('1️⃣ Testing Users:')
    const users = await prisma.user.findMany()
    console.log(`   ✅ Found ${users.length} users`)
    
    if (users.length > 0) {
      const adminUser = users.find(u => u.role === 'ADMIN')
      if (adminUser) {
        console.log(`   ✅ Admin user found: ${adminUser.email}`)
      }
    }

    // 2. Test Products
    console.log('\n2️⃣ Testing Products:')
    const products = await prisma.product.findMany({
      include: {
        category: true
      }
    })
    console.log(`   ✅ Found ${products.length} products`)
    
    if (products.length > 0) {
      console.log(`   ✅ Sample product: ${products[0].name} - $${products[0].basePrice} (${products[0].category.name})`)
    }

    // 3. Test Contacts
    console.log('\n3️⃣ Testing Contacts:')
    const contacts = await prisma.contact.findMany()
    console.log(`   ✅ Found ${contacts.length} contacts/inquiries`)
    
    if (contacts.length > 0) {
      console.log(`   ✅ Sample inquiry: ${contacts[0].name} - ${contacts[0].productInterest}`)
    }

    // 4. Test Product Categories
    console.log('\n4️⃣ Testing Product Categories:')
    const categories = await prisma.productCategory.findMany()
    console.log(`   ✅ Found ${categories.length} categories`)
    categories.forEach(cat => {
      console.log(`   ✅ ${cat.name} (${cat.slug})`)
    })

    // 5. Test System Settings
    console.log('\n5️⃣ Testing System Settings:')
    const settings = await prisma.systemSetting.findMany()
    console.log(`   ✅ Found ${settings.length} settings`)
    const companyName = settings.find(s => s.key === 'company_name')
    if (companyName) {
      console.log(`   ✅ Company: ${companyName.value}`)
    }

    console.log('\n🎉 All database operations completed successfully!')
    console.log('\n📊 Database Summary:')
    console.log(`   - Users: ${users.length}`)
    console.log(`   - Products: ${products.length}`)
    console.log(`   - Categories: ${categories.length}`)
    console.log(`   - Inquiries: ${contacts.length}`)
    console.log(`   - System Settings: ${settings.length}`)

    await prisma.$disconnect()
    process.exit(0)

  } catch (error) {
    console.error('❌ Database test failed:', error)
    await prisma.$disconnect()
    process.exit(1)
  }
}

testDatabase()
