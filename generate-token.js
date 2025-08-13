import jwt from 'jsonwebtoken'

// Generate a test admin token
const adminToken = jwt.sign(
  { 
    userId: 'admin_001', 
    role: 'admin', 
    email: 'admin@kaashirath.com' 
  }, 
  process.env.JWT_SECRET || 'kaashirath-secret-key',
  { expiresIn: '7d' }
)

console.log('Admin Token for testing:')
console.log(adminToken)
console.log('\nUse this token in localStorage with key: adminToken')
console.log(`localStorage.setItem('adminToken', '${adminToken}')`)
