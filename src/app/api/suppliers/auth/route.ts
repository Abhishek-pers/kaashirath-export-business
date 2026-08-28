import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { requireJwtSecret } from '@/lib/authSecret'

// Mock database - replace with actual database
let suppliers: any[] = [
  {
    id: 'SUP001',
    email: 'supplier@gujarattextiles.com',
    password: '$2b$12$4CGBTbEBeQlWwwMs8VgSg.UAyTDfYg6m.YXHcSrGU/Q2YlMW6ZhvO', // password: supplier123
    companyName: 'Gujarat Textiles Ltd',
    contactPerson: 'Rajesh Patel',
    phone: '+91-9876543210',
    address: {
      street: '123 Textile Hub, Ahmedabad',
      city: 'Ahmedabad',
      state: 'Gujarat',
      pincode: '380001',
      country: 'India'
    },
    gstNumber: '24ABCDE1234F1Z5',
    panNumber: 'ABCDE1234F',
    productCategories: ['Textiles', 'Cotton'],
    bankDetails: {
      accountNumber: '1234567890',
      ifscCode: 'SBIN0001234',
      bankName: 'State Bank of India',
      accountHolderName: 'Gujarat Textiles Ltd'
    },
    isVerified: true,
    isActive: true,
    documents: {
      gstCertificate: 'uploaded',
      panCard: 'uploaded',
      bankStatement: 'uploaded',
      tradeLicense: 'uploaded'
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'SUP002',
    email: 'supplier@keralaspices.com',
    password: '$2b$12$4CGBTbEBeQlWwwMs8VgSg.UAyTDfYg6m.YXHcSrGU/Q2YlMW6ZhvO', // password: supplier123
    companyName: 'Kerala Spices Co',
    contactPerson: 'Priya Nair',
    phone: '+91-9876543211',
    address: {
      street: '456 Spice Garden, Kochi',
      city: 'Kochi',
      state: 'Kerala',
      pincode: '682001',
      country: 'India'
    },
    gstNumber: '32FGHIJ5678K1L6',
    panNumber: 'FGHIJ5678K',
    productCategories: ['Spices', 'Cardamom', 'Pepper'],
    bankDetails: {
      accountNumber: '2345678901',
      ifscCode: 'HDFC0002345',
      bankName: 'HDFC Bank',
      accountHolderName: 'Kerala Spices Co'
    },
    isVerified: true,
    isActive: true,
    documents: {
      gstCertificate: 'uploaded',
      panCard: 'uploaded',
      bankStatement: 'uploaded',
      tradeLicense: 'uploaded'
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  },
  {
    id: 'SUP003',
    email: 'supplier@punjabgrains.com',
    password: '$2b$12$4CGBTbEBeQlWwwMs8VgSg.UAyTDfYg6m.YXHcSrGU/Q2YlMW6ZhvO', // password: supplier123
    companyName: 'Punjab Grains Pvt Ltd',
    contactPerson: 'Harpreet Singh',
    phone: '+91-9876543212',
    address: {
      street: '789 Grain Market, Ludhiana',
      city: 'Ludhiana',
      state: 'Punjab',
      pincode: '141001',
      country: 'India'
    },
    gstNumber: '03KLMNO9012P1Q7',
    panNumber: 'KLMNO9012P',
    productCategories: ['Grains', 'Wheat', 'Rice'],
    bankDetails: {
      accountNumber: '3456789012',
      ifscCode: 'PUNB0003456',
      bankName: 'Punjab National Bank',
      accountHolderName: 'Punjab Grains Pvt Ltd'
    },
    isVerified: true,
    isActive: true,
    documents: {
      gstCertificate: 'uploaded',
      panCard: 'uploaded',
      bankStatement: 'uploaded',
      tradeLicense: 'uploaded'
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }
]

// Route files may only export HTTP method handlers, so this helper is module-private.
// The exported copy used by other routes lives in ../lib/auth.ts.
function verifySupplierToken(token: string) {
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

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { action, ...data } = body

    if (action === 'login') {
      return handleLogin(data)
    } else if (action === 'register') {
      return handleRegister(data)
    }

    return NextResponse.json(
      { success: false, message: 'Invalid action' },
      { status: 400 }
    )
  } catch (error) {
    console.error('Auth error:', error)
    return NextResponse.json(
      { success: false, message: 'Authentication failed' },
      { status: 500 }
    )
  }
}

async function handleLogin(data: any) {
  const { email, password } = data

  // Find supplier by email.
  //
  // These handlers used to console.log the submitted plaintext password and the
  // stored bcrypt hash on every attempt, which leaked credentials into server logs
  // and any log aggregator downstream. Authentication logging must never include
  // the secret itself.
  const supplier = suppliers.find(s => s.email === email)
  if (!supplier) {
    return NextResponse.json(
      { success: false, message: 'Invalid credentials' },
      { status: 401 }
    )
  }

  // Verify password
  const isValid = await bcrypt.compare(password, supplier.password)
  if (!isValid) {
    return NextResponse.json(
      { success: false, message: 'Invalid credentials' },
      { status: 401 }
    )
  }

  // Generate JWT token
  const token = jwt.sign(
    { 
      supplierId: supplier.id, 
      email: supplier.email,
      companyName: supplier.companyName 
    },
    requireJwtSecret(),
    { expiresIn: '7d' }
  )

  // Remove password from response
  const { password: _, ...supplierData } = supplier

  return NextResponse.json({
    success: true,
    token,
    supplier: supplierData
  })
}

async function handleRegister(data: any) {
  const {
    email,
    password,
    companyName,
    contactPerson,
    phone,
    address,
    city,
    state,
    pincode,
    country,
    gstNumber,
    panNumber,
    productCategories,
    bankDetails
  } = data

  // Check if supplier already exists
  const existingSupplier = suppliers.find(s => s.email === email)
  if (existingSupplier) {
    return NextResponse.json(
      { success: false, message: 'Supplier already exists' },
      { status: 400 }
    )
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 12)

  // Create new supplier
  const newSupplier = {
    id: `SUP${Date.now()}`,
    email,
    password: hashedPassword,
    companyName,
    contactPerson,
    phone,
    address: {
      street: address,
      city,
      state,
      pincode,
      country: country || 'India'
    },
    gstNumber,
    panNumber,
    productCategories: Array.isArray(productCategories) ? productCategories : [],
    bankDetails: bankDetails || {},
    isVerified: false,
    isActive: false,
    documents: {
      gstCertificate: 'pending',
      panCard: 'pending',
      bankStatement: 'pending',
      tradeLicense: 'pending'
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  }

  // Add to suppliers array
  suppliers.push(newSupplier)

  // Generate JWT token
  const token = jwt.sign(
    { 
      supplierId: newSupplier.id, 
      email: newSupplier.email,
      companyName: newSupplier.companyName 
    },
    requireJwtSecret(),
    { expiresIn: '7d' }
  )

  // Remove password from response
  const { password: _, ...supplierData } = newSupplier

  return NextResponse.json({
    success: true,
    message: 'Registration successful. Please wait for admin approval.',
    token,
    supplier: supplierData
  })
}
