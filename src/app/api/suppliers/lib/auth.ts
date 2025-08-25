import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key'

// Mock suppliers data (in real app, this would be from database)
const suppliers = [
  {
    id: 'SUP001',
    email: 'supplier@gujarattextiles.com',
    companyName: 'Gujarat Textiles Ltd'
  },
  {
    id: 'SUP002', 
    email: 'supplier@keralaspices.com',
    companyName: 'Kerala Spices Co'
  },
  {
    id: 'SUP003',
    email: 'supplier@punjabgrains.com', 
    companyName: 'Punjab Grains Pvt Ltd'
  }
]

// Verify JWT token for suppliers
export function verifySupplierToken(token: string) {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any
    const supplier = suppliers.find(s => s.id === decoded.supplierId)
    
    if (!supplier) {
      return { success: false, message: 'Supplier not found' }
    }
    
    return { 
      success: true, 
      supplier: {
        supplierId: supplier.id,
        email: supplier.email,
        companyName: supplier.companyName
      }
    }
  } catch (error) {
    return { success: false, message: 'Invalid token' }
  }
}
