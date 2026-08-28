import { ExportCharges, ClientOrder, ProformaInvoice, SupplierProduct } from '@/types/supplier'
import { calculateExportCharges } from './exportCharges'

interface InvoiceGenerationData {
  clientOrder: ClientOrder
  selectedProducts: {
    product: SupplierProduct
    quantity: number
    unitPrice: number
  }[]
  companyDetails: {
    name: string
    address: string
    gstin: string
    iecCode: string
    phone: string
    email: string
    website: string
  }
  client: {
    name: string
    email: string
    company: string
    address: string
    country: string
    phone?: string
  }
}

export function generateProformaInvoice(data: InvoiceGenerationData): ProformaInvoice {
  const { clientOrder, selectedProducts, companyDetails, client } = data

  // Calculate line items for ProformaInvoice format
  const items = selectedProducts.map((item, index) => {
    const totalPrice = item.quantity * item.unitPrice
    return {
      slNo: index + 1,
      productName: `${item.product.name} - ${item.product.specifications || 'Premium Quality'}`,
      hsnCode: item.product.hsnCode,
      quantity: item.quantity,
      unitOfMeasure: item.product.unit,
      unitPrice: item.unitPrice,
      currency: 'USD',
      totalPrice: totalPrice
    }
  })

  // Calculate subtotal
  const subtotal = items.reduce((sum, item) => sum + item.totalPrice, 0)

  // Calculate export charges.
  // The arguments were previously passed in the wrong order entirely - subtotal was
  // supplied where the product array belongs and the product array where the shipping
  // mode belongs - so every computed charge was garbage.
  const exportChargesResult = calculateExportCharges(
    selectedProducts.map(item => ({
      hsnCode: item.product.hsnCode,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      weight: (item.product as { weight?: number }).weight ?? 1
    })),
    clientOrder.deliveryLocation.country,
    'FOB',
    clientOrder.paymentTerms.method as 'LC' | 'TT' | 'ADVANCE',
    'sea'
  )

  // Map export charges to ProformaInvoice format
  const exportCharges = {
    documentation: exportChargesResult.breakdown.documentation || 2500,
    customs: exportChargesResult.breakdown.customsClearance || 0,
    forwarding: exportChargesResult.breakdown.freight || 0,
    packing: 5000, // Standard packing charges
    inspection: 3000, // Quality inspection charges
    shipping: exportChargesResult.breakdown.freight || 0,
    insurance: exportChargesResult.breakdown.insurance || 0,
    banking: exportChargesResult.breakdown.banking || 0,
    gst: exportChargesResult.breakdown.gst || 0
  }

  const totalCharges = Object.values(exportCharges).reduce((sum, charge) => sum + charge, 0)
  const grandTotal = subtotal + totalCharges

  // Generate validity date (30 days from now)
  const issueDate = new Date().toISOString().split('T')[0]
  const expiryDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]

  const proformaInvoice: ProformaInvoice = {
    id: `PI${Date.now()}`,
    orderId: clientOrder.id,
    client: {
      name: client.name,
      email: client.email,
      company: client.company,
      address: client.address,
      country: client.country
    },
    items,
    subtotal,
    exportCharges,
    totalCharges,
    grandTotal,
    incoterms: clientOrder.incoterms,
    paymentTerms: getPaymentTermsDescription(clientOrder.paymentTerms),
    validity: '30 days from date of issue',
    currency: 'USD',
    issueDate,
    expiryDate
  }

  return proformaInvoice
}

function getPaymentTermsDescription(paymentTerms: ClientOrder['paymentTerms']): string {
  const { method, advance, balance } = paymentTerms
  
  switch (method) {
    case 'LC':
      return 'Letter of Credit at sight'
    case 'TT':
      return `${advance}% T/T advance, ${balance}`
    case 'ADVANCE':
      return '100% advance payment before shipment'
    case 'DP':
      return 'Documents against Payment'
    case 'DA':
      return 'Documents against Acceptance'
    default:
      return `${advance}% advance, balance ${balance}`
  }
}

function getPortOfLoading(destination: string): string {
  // Indian export ports based on destination
  const portMapping: { [key: string]: string } = {
    'USA': 'JNPT Mumbai',
    'United States': 'JNPT Mumbai',
    'UK': 'JNPT Mumbai',
    'United Kingdom': 'JNPT Mumbai',
    'Germany': 'JNPT Mumbai',
    'UAE': 'JNPT Mumbai',
    'Australia': 'Chennai Port',
    'Singapore': 'Chennai Port',
    'Bangladesh': 'Kolkata Port',
    'Nepal': 'ICD Tughlakabad (Delhi)',
    'Canada': 'JNPT Mumbai',
    'Netherlands': 'JNPT Mumbai'
  }
  
  return portMapping[destination] || 'JNPT Mumbai'
}

function getPortOfDischarge(destination: string): string {
  const portMapping: { [key: string]: string } = {
    'USA': 'Los Angeles / New York',
    'United States': 'Los Angeles / New York',
    'UK': 'Felixstowe / Southampton',
    'United Kingdom': 'Felixstowe / Southampton',
    'Germany': 'Hamburg / Bremen',
    'UAE': 'Jebel Ali, Dubai',
    'Australia': 'Sydney / Melbourne',
    'Singapore': 'Port of Singapore',
    'Bangladesh': 'Chittagong Port',
    'Nepal': 'Birgunj (Land Route)',
    'Canada': 'Vancouver / Montreal',
    'Netherlands': 'Rotterdam'
  }
  
  return portMapping[destination] || 'As per buyer\'s requirement'
}

export function formatProformaInvoiceForPrint(invoice: ProformaInvoice): string {
  return `
PROFORMA INVOICE

Invoice No: ${invoice.id}
Date: ${invoice.issueDate}
Valid Until: ${invoice.expiryDate}

TO:
${invoice.client.company}
${invoice.client.name}
${invoice.client.address}
${invoice.client.country}
Email: ${invoice.client.email}

PRODUCT DETAILS:
${invoice.items.map(item => `
${item.slNo}. ${item.productName}
   HSN Code: ${item.hsnCode}
   Quantity: ${item.quantity} ${item.unitOfMeasure}
   Unit Price: ${item.currency} ${item.unitPrice.toLocaleString()}
   Total: ${item.currency} ${item.totalPrice.toLocaleString()}
`).join('')}

SUBTOTAL: ${invoice.currency} ${invoice.subtotal.toLocaleString()}

EXPORT CHARGES:
Documentation: ${invoice.currency} ${invoice.exportCharges.documentation.toLocaleString()}
Customs Clearance: ${invoice.currency} ${invoice.exportCharges.customs.toLocaleString()}
Forwarding: ${invoice.currency} ${invoice.exportCharges.forwarding.toLocaleString()}
Packing: ${invoice.currency} ${invoice.exportCharges.packing.toLocaleString()}
Inspection: ${invoice.currency} ${invoice.exportCharges.inspection.toLocaleString()}
Shipping: ${invoice.currency} ${invoice.exportCharges.shipping.toLocaleString()}
Insurance: ${invoice.currency} ${invoice.exportCharges.insurance.toLocaleString()}
Banking: ${invoice.currency} ${invoice.exportCharges.banking.toLocaleString()}
GST: ${invoice.currency} ${invoice.exportCharges.gst.toLocaleString()}

TOTAL CHARGES: ${invoice.currency} ${invoice.totalCharges.toLocaleString()}

GRAND TOTAL: ${invoice.currency} ${invoice.grandTotal.toLocaleString()}

TERMS:
Incoterms: ${invoice.incoterms}
Payment Terms: ${invoice.paymentTerms}
Validity: ${invoice.validity}
Currency: ${invoice.currency}

TERMS AND CONDITIONS:
1. This Proforma Invoice is valid for 30 days from the date of issue
2. Prices are firm and not subject to change unless otherwise agreed
3. Delivery schedule is subject to receipt of confirmed purchase order and advance payment
4. Any changes in government policies, taxes, or duties will be charged extra
5. Disputes, if any, will be settled under Delhi jurisdiction only
6. All export licenses and clearances are responsibility of the exporter
7. Import licenses and clearances are responsibility of the importer

---
This is a system generated Proforma Invoice.
  `.trim()
}
