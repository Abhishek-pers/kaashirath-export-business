import jwt from 'jsonwebtoken'
import { requireJwtSecret } from '@/lib/authSecret'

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

export interface SupplierIdentity {
  supplierId: string
  email: string
  companyName: string
}

/**
 * Discriminated union so that `if (!result.success) return` narrows `supplier` to
 * a defined value in callers. The previous inferred return type widened `success`
 * to `boolean`, so every call site had to treat `supplier` as possibly undefined.
 */
export type SupplierVerification =
  | { success: true; supplier: SupplierIdentity; message?: undefined }
  | { success: false; supplier?: undefined; message: string }

// Resolved per call rather than at module load: a top-level call would throw during
// the build's static analysis if JWT_SECRET were not present in the build environment.
export function verifySupplierToken(token: string): SupplierVerification {
  try {
    const decoded = jwt.verify(token, requireJwtSecret()) as any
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
