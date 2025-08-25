// Types for supplier management system
export interface Supplier {
  id: string
  name: string
  email: string
  phone: string
  address: string
  city: string
  state: string
  pincode: string
  gstNumber?: string
  panNumber?: string
  bankDetails?: {
    accountNumber: string
    ifscCode: string
    bankName: string
    accountHolderName: string
  }
  categories: string[]
  isVerified: boolean
  rating: number
  joinedDate: string
  lastLogin?: string
}

export interface SupplierProduct {
  id: string
  supplierId: string
  name: string
  category: string
  hsnCode: string
  description: string
  specifications?: string
  basePrice: number
  currency: 'INR' | 'USD' | 'EUR'
  unit: string
  moq: number
  availability: number
  leadTime: string
  images?: string[]
  location: {
    city: string
    state: string
    pincode: string
  }
  qualityCertifications?: string[]
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface ExportCharges {
  documentationFee: number // Per shipment
  customsClearance: number // Percentage of FOB value
  forwardingCharges: number // Per kg or cbm
  packingCharges: number // Per unit or kg
  inspectionCharges: number // Per shipment
  shippingCharges: {
    ltl: number // Per kg for Less Than Load
    ftl: number // Per container for Full Truck Load
    air: number // Per kg for air freight
    sea: number // Per CBM for sea freight
  }
  insuranceRate: number // Percentage of CIF value
  bankCharges: {
    lc: number // Letter of Credit charges (flat fee)
    tt: number // Telegraphic Transfer charges
    advance: number // Advance payment processing
  }
  gstRate: number // GST percentage (typically 18% on services)
}

export interface ClientOrder {
  id: string
  clientId: string
  products: {
    productId: string
    productName: string
    hsnCode: string
    quantity: number
    unit: string
    specifications?: string
  }[]
  deliveryLocation: {
    country: string
    port?: string
    city: string
    address: string
  }
  incoterms: 'FOB' | 'CIF' | 'EXW' | 'FCA' | 'CFR' | 'DDP' | 'DAP'
  paymentTerms: {
    method: 'LC' | 'TT' | 'ADVANCE' | 'DP' | 'DA'
    advance: number // Percentage
    balance: string // Terms like "on shipment", "on delivery"
  }
  urgency: 'low' | 'medium' | 'high'
  targetPrice?: number
  requiredDate: string
  status: 'received' | 'planning' | 'quoted' | 'confirmed' | 'in_progress' | 'shipped' | 'delivered'
  createdAt: string
}

export interface ProcurementPlan {
  orderId: string
  suppliers: {
    supplierId: string
    products: {
      productId: string
      quantity: number
      unitPrice: number
      totalPrice: number
      leadTime: string
      location: string
    }[]
    totalValue: number
    transportationCost: number
    estimatedDelivery: string
  }[]
  totalCost: number
  marginPercentage: number
  finalPrice: number
  exportCharges: ExportCharges
  profitability: number
  riskAssessment: 'low' | 'medium' | 'high'
  createdAt: string
}

export interface ProformaInvoice {
  id: string
  orderId: string
  client: {
    name: string
    email: string
    company: string
    address: string
    country: string
  }
  items: {
    slNo: number
    productName: string
    hsnCode: string
    quantity: number
    unitOfMeasure: string
    unitPrice: number
    currency: string
    totalPrice: number
  }[]
  subtotal: number
  exportCharges: {
    documentation: number
    customs: number
    forwarding: number
    packing: number
    inspection: number
    shipping: number
    insurance: number
    banking: number
    gst: number
  }
  totalCharges: number
  grandTotal: number
  incoterms: string
  paymentTerms: string
  validity: string
  currency: string
  issueDate: string
  expiryDate: string
}
