import { ExportCharges } from '../types/supplier'

// Standard export charges from India (based on industry standards)
export const EXPORT_CHARGES_CONFIG: ExportCharges = {
  documentationFee: 2500, // Rs 2500 per shipment
  customsClearance: 0.5, // 0.5% of FOB value
  forwardingCharges: 15, // Rs 15 per kg
  packingCharges: 8, // Rs 8 per kg
  inspectionCharges: 3500, // Rs 3500 per shipment
  shippingCharges: {
    ltl: 25, // Rs 25 per kg for Less Than Load
    ftl: 45000, // Rs 45000 per container (20ft)
    air: 85, // Rs 85 per kg for air freight
    sea: 1200 // Rs 1200 per CBM for sea freight
  },
  insuranceRate: 0.3, // 0.3% of CIF value
  bankCharges: {
    lc: 8500, // Rs 8500 for Letter of Credit
    tt: 1500, // Rs 1500 for TT
    advance: 850 // Rs 850 for advance payment
  },
  gstRate: 18 // 18% GST on export services
}

// Country-specific additional charges
export const COUNTRY_SPECIFIC_CHARGES: Record<string, {
  additionalDuty: number
  certificateFee: number
  portCharges: number
}> = {
  USA: {
    additionalDuty: 0.2, // 0.2% additional
    certificateFee: 1200,
    portCharges: 2500
  },
  UK: {
    additionalDuty: 0.15,
    certificateFee: 1500,
    portCharges: 2200
  },
  UAE: {
    additionalDuty: 0.1,
    certificateFee: 800,
    portCharges: 1800
  },
  GERMANY: {
    additionalDuty: 0.25,
    certificateFee: 1800,
    portCharges: 2800
  },
  // Add more countries as needed
}

// HSN Code specific charges (for textiles, spices, etc.)
export const HSN_SPECIFIC_CHARGES: Record<string, {
  additionalInspection: number
  certificationFee: number
  specialHandling: number
}> = {
  // Textiles (Chapter 50-63)
  '5007': { additionalInspection: 800, certificationFee: 1200, specialHandling: 500 },
  '6214': { additionalInspection: 600, certificationFee: 1000, specialHandling: 400 },
  
  // Spices (Chapter 09)
  '0904': { additionalInspection: 1500, certificationFee: 2000, specialHandling: 800 }, // Pepper
  '0910': { additionalInspection: 1200, certificationFee: 1800, specialHandling: 600 }, // Ginger
  
  // Grains (Chapter 10)
  '1006': { additionalInspection: 2000, certificationFee: 2500, specialHandling: 1000 }, // Rice
  '1001': { additionalInspection: 1800, certificationFee: 2200, specialHandling: 900 }, // Wheat
}

// Calculate total export charges
export function calculateExportCharges(
  products: Array<{
    hsnCode: string
    quantity: number
    unitPrice: number
    weight: number
  }>,
  destinationCountry: string,
  incoterms: string,
  paymentMethod: 'LC' | 'TT' | 'ADVANCE',
  shippingMode: 'air' | 'sea' | 'ltl' | 'ftl'
): {
  breakdown: Record<string, number>
  totalCharges: number
  fobValue: number
  cifValue: number
} {
  const fobValue = products.reduce((sum, p) => sum + (p.quantity * p.unitPrice), 0)
  const totalWeight = products.reduce((sum, p) => sum + (p.quantity * p.weight), 0)
  
  const charges = {
    documentation: EXPORT_CHARGES_CONFIG.documentationFee,
    customs: fobValue * (EXPORT_CHARGES_CONFIG.customsClearance / 100),
    forwarding: totalWeight * EXPORT_CHARGES_CONFIG.forwardingCharges,
    packing: totalWeight * EXPORT_CHARGES_CONFIG.packingCharges,
    inspection: EXPORT_CHARGES_CONFIG.inspectionCharges,
    shipping: 0,
    insurance: 0,
    banking: 0,
    gst: 0,
    countrySpecific: 0,
    hsnSpecific: 0
  }
  
  // Calculate shipping charges based on mode
  switch (shippingMode) {
    case 'air':
      charges.shipping = totalWeight * EXPORT_CHARGES_CONFIG.shippingCharges.air
      break
    case 'sea':
      const cbm = totalWeight / 300 // Approximate CBM calculation
      charges.shipping = cbm * EXPORT_CHARGES_CONFIG.shippingCharges.sea
      break
    case 'ltl':
      charges.shipping = totalWeight * EXPORT_CHARGES_CONFIG.shippingCharges.ltl
      break
    case 'ftl':
      charges.shipping = EXPORT_CHARGES_CONFIG.shippingCharges.ftl
      break
  }
  
  // Banking charges
  switch (paymentMethod) {
    case 'LC':
      charges.banking = EXPORT_CHARGES_CONFIG.bankCharges.lc
      break
    case 'TT':
      charges.banking = EXPORT_CHARGES_CONFIG.bankCharges.tt
      break
    case 'ADVANCE':
      charges.banking = EXPORT_CHARGES_CONFIG.bankCharges.advance
      break
  }
  
  // Country specific charges
  const countryCharges = COUNTRY_SPECIFIC_CHARGES[destinationCountry.toUpperCase()]
  if (countryCharges) {
    charges.countrySpecific = countryCharges.certificateFee + countryCharges.portCharges +
      (fobValue * countryCharges.additionalDuty / 100)
  }
  
  // HSN specific charges
  products.forEach(product => {
    const hsnCharges = HSN_SPECIFIC_CHARGES[product.hsnCode]
    if (hsnCharges) {
      charges.hsnSpecific += hsnCharges.additionalInspection + 
        hsnCharges.certificationFee + hsnCharges.specialHandling
    }
  })
  
  const subtotalCharges = Object.values(charges).reduce((sum, charge) => sum + charge, 0)
  
  // Calculate insurance (for CIF terms)
  if (incoterms === 'CIF') {
    charges.insurance = (fobValue + subtotalCharges) * (EXPORT_CHARGES_CONFIG.insuranceRate / 100)
  }
  
  // Calculate GST on services
  const serviceCharges = charges.documentation + charges.customs + charges.forwarding + 
    charges.inspection + charges.banking + charges.countrySpecific
  charges.gst = serviceCharges * (EXPORT_CHARGES_CONFIG.gstRate / 100)
  
  const totalCharges = Object.values(charges).reduce((sum, charge) => sum + charge, 0)
  const cifValue = fobValue + totalCharges
  
  return {
    breakdown: charges,
    totalCharges,
    fobValue,
    cifValue
  }
}
