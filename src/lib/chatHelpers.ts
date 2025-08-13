import { NextRequest, NextResponse } from 'next/server'
import * as XLSX from 'xlsx'
import fs from 'fs'
import path from 'path'

// Excel Template Generator for Admin Chat Agent
class ExcelTemplateGenerator {
  static async generateTemplate(templateType: string = 'all'): Promise<Buffer> {
    const templates = {
      all: {
        headers: [
          'Product Name',
          'Category', 
          'Price (₹)',
          'Subsidy Percentage (%)',
          'MOQ (Minimum Order Quantity)',
          'Description',
          'Specifications',
          'Origin'
        ],
        sampleData: [
          ['Premium Cotton Saree', 'textiles', 1500, 20, 50, 'Premium quality cotton saree with traditional designs', 'Pure cotton, handwoven, multiple colors available', 'Varanasi, India'],
          ['Organic Turmeric Powder', 'spices', 150, 15, 100, 'Pure organic turmeric powder, premium grade', '100% organic, lab tested, 1kg pack', 'Kerala, India'],
          ['Designer Cotton Kurta', 'garments', 800, 18, 25, 'Traditional cotton kurta with modern fit', 'Pure cotton, comfortable fit, multiple sizes', 'Jaipur, India']
        ]
      },
      textiles: {
        headers: [
          'Product Name',
          'Category',
          'Price (₹)',
          'Subsidy Percentage (%)',
          'MOQ (Minimum Order Quantity)',
          'Fabric Type',
          'Pattern',
          'Color Options',
          'Length (meters)',
          'Width (cm)',
          'Origin'
        ],
        sampleData: [
          ['Banarasi Silk Saree', 'textiles', 2500, 25, 20, 'Pure Silk', 'Traditional Brocade', 'Red, Gold, Blue', 6.5, 110, 'Varanasi'],
          ['Cotton Fabric Roll', 'textiles', 800, 15, 100, 'Pure Cotton', 'Plain', 'White, Cream, Blue', 10, 115, 'Gujarat']
        ]
      },
      spices: {
        headers: [
          'Product Name',
          'Category',
          'Price (₹)',
          'Subsidy Percentage (%)',
          'MOQ (Minimum Order Quantity)',
          'Grade',
          'Processing Type',
          'Packaging',
          'Shelf Life (months)',
          'Certification',
          'Origin'
        ],
        sampleData: [
          ['Premium Red Chili Powder', 'spices', 200, 12, 50, 'Grade A', 'Traditional Ground', '1kg Pack', 24, 'Organic Certified', 'Andhra Pradesh'],
          ['Whole Black Pepper', 'spices', 800, 18, 25, 'Premium', 'Sun Dried', '500g Pack', 36, 'Export Quality', 'Kerala']
        ]
      }
    }

    const template = templates[templateType as keyof typeof templates] || templates.all

    // Create workbook
    const wb = XLSX.utils.book_new()
    
    // Create data array with headers and sample data
    const data = [template.headers, ...template.sampleData]
    
    // Create worksheet
    const ws = XLSX.utils.aoa_to_sheet(data)
    
    // Style the header row
    const range = XLSX.utils.decode_range(ws['!ref'] || 'A1')
    for (let col = range.s.c; col <= range.e.c; col++) {
      const cellAddress = XLSX.utils.encode_cell({ r: 0, c: col })
      if (!ws[cellAddress]) continue
      ws[cellAddress].s = {
        font: { bold: true, color: { rgb: 'FFFFFF' } },
        fill: { fgColor: { rgb: '4F46E5' } }
      }
    }

    // Set column widths
    ws['!cols'] = template.headers.map(() => ({ wch: 20 }))

    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(wb, ws, 'Products')

    // Add instructions sheet
    const instructionsData = [
      ['UPLOAD INSTRUCTIONS'],
      [''],
      ['1. Fill in the product details in the "Products" sheet'],
      ['2. Required fields: Product Name, Category, Price, MOQ'],
      ['3. Categories: textiles, spices, garments, grains, vegetables'],
      ['4. Price should be in Indian Rupees (₹)'],
      ['5. Subsidy Percentage: 0-30% (government subsidy applicable)'],
      ['6. MOQ: Minimum Order Quantity in units'],
      ['7. Save the file and upload through Admin Portal'],
      [''],
      ['SAMPLE CATEGORIES:'],
      ['• textiles - Sarees, Fabrics, Cloth materials'],
      ['• spices - Turmeric, Chili, Pepper, Cardamom'],
      ['• garments - Kurtas, Shirts, Traditional wear'],
      ['• grains - Rice, Wheat, Millets'],
      ['• vegetables - Onions, Potatoes (processed/dried)'],
      [''],
      ['For support: admin@kaashirathenterprises.com']
    ]

    const instructionsWs = XLSX.utils.aoa_to_sheet(instructionsData)
    instructionsWs['!cols'] = [{ wch: 50 }]
    XLSX.utils.book_append_sheet(wb, instructionsWs, 'Instructions')

    // Generate buffer
    return XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })
  }
}

// Customer Request Tracker for Admin Chat Agent
class CustomerRequestTracker {
  static async getCustomerRequests(): Promise<any[]> {
    try {
      // Read from analytics or request logs
      const analyticsPath = path.join(process.cwd(), 'data', 'analytics.json')
      
      if (!fs.existsSync(analyticsPath)) {
        return []
      }

      const analyticsData = JSON.parse(fs.readFileSync(analyticsPath, 'utf8'))
      
      // Process and format customer requests
      const requests = []
      
      if (analyticsData.inquiries) {
        requests.push(...analyticsData.inquiries.map((inquiry: any) => ({
          id: inquiry.id,
          type: 'inquiry',
          customerName: inquiry.name,
          email: inquiry.email,
          phone: inquiry.phone,
          company: inquiry.company,
          country: inquiry.country,
          productInterest: inquiry.productInterest,
          message: inquiry.message,
          status: inquiry.status || 'pending',
          createdAt: inquiry.timestamp,
          priority: inquiry.inquiryType === 'quote' ? 'high' : 'normal'
        })))
      }

      if (analyticsData.contacts) {
        requests.push(...analyticsData.contacts.map((contact: any) => ({
          id: contact.id,
          type: 'contact',
          customerName: contact.name,
          email: contact.email,
          phone: contact.phone,
          message: contact.message,
          status: contact.status || 'pending',
          createdAt: contact.timestamp,
          priority: 'normal'
        })))
      }

      // Sort by priority and date
      return requests.sort((a, b) => {
        if (a.priority === 'high' && b.priority !== 'high') return -1
        if (b.priority === 'high' && a.priority !== 'high') return 1
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      })

    } catch (error) {
      console.error('Error fetching customer requests:', error)
      return []
    }
  }

  static async getRequestsByFilter(filter: string): Promise<any[]> {
    const allRequests = await this.getCustomerRequests()
    
    switch (filter) {
      case 'pending':
        return allRequests.filter(req => req.status === 'pending')
      case 'high_priority':
        return allRequests.filter(req => req.priority === 'high')
      case 'recent':
        const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000)
        return allRequests.filter(req => new Date(req.createdAt) > oneDayAgo)
      case 'quotes':
        return allRequests.filter(req => req.productInterest || req.type === 'quote')
      default:
        return allRequests
    }
  }
}

// Product Search Helper for Client Chat Agent
class ProductSearchHelper {
  static async searchProducts(searchTerms: string[], category?: string): Promise<any[]> {
    try {
      const productsPath = path.join(process.cwd(), 'data', 'products.json')
      
      if (!fs.existsSync(productsPath)) {
        return []
      }

      const products = JSON.parse(fs.readFileSync(productsPath, 'utf8'))
      
      let filteredProducts = products

      // Filter by category if specified
      if (category) {
        filteredProducts = products.filter((p: any) => 
          p.category.toLowerCase() === category.toLowerCase()
        )
      }

      // Filter by search terms
      if (searchTerms.length > 0) {
        filteredProducts = filteredProducts.filter((product: any) => {
          const searchText = `${product.name} ${product.description} ${product.category} ${product.specifications}`.toLowerCase()
          return searchTerms.some(term => searchText.includes(term.toLowerCase()))
        })
      }

      // Add calculated final price with subsidy
      return filteredProducts.map((product: any) => ({
        ...product,
        finalPrice: product.price * (1 - (product.subsidyPercentage || 0) / 100),
        savingsAmount: product.price * ((product.subsidyPercentage || 0) / 100)
      })).slice(0, 10) // Limit to 10 results

    } catch (error) {
      console.error('Error searching products:', error)
      return []
    }
  }

  static async getProductsByCategory(category: string): Promise<any[]> {
    return this.searchProducts([], category)
  }

  static async getFeaturedProducts(): Promise<any[]> {
    const allProducts = await this.searchProducts([])
    
    // Get products with high subsidy or premium features
    return allProducts
      .filter(product => (product.subsidyPercentage || 0) >= 15)
      .slice(0, 6)
  }
}

// Analytics Helper for Admin Chat Agent
class AnalyticsHelper {
  static async getBusinessInsights(): Promise<any> {
    try {
      const analyticsPath = path.join(process.cwd(), 'data', 'analytics.json')
      
      if (!fs.existsSync(analyticsPath)) {
        return { message: 'No analytics data available yet' }
      }

      const data = JSON.parse(fs.readFileSync(analyticsPath, 'utf8'))
      
      return {
        totalInquiries: (data.inquiries || []).length,
        totalContacts: (data.contacts || []).length,
        pendingRequests: (data.inquiries || []).filter((i: any) => i.status === 'pending').length,
        highPriorityRequests: (data.inquiries || []).filter((i: any) => i.priority === 'high').length,
        topCountries: this.getTopCountries(data.inquiries || []),
        topProducts: this.getTopProductInterests(data.inquiries || []),
        recentActivity: this.getRecentActivity(data)
      }
    } catch (error) {
      console.error('Error getting analytics:', error)
      return { error: 'Failed to load analytics' }
    }
  }

  private static getTopCountries(inquiries: any[]): any[] {
    const countryCount: Record<string, number> = {}
    inquiries.forEach(inquiry => {
      if (inquiry.country) {
        countryCount[inquiry.country] = (countryCount[inquiry.country] || 0) + 1
      }
    })
    
    return Object.entries(countryCount)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([country, count]) => ({ country, count }))
  }

  private static getTopProductInterests(inquiries: any[]): any[] {
    const productCount: Record<string, number> = {}
    inquiries.forEach(inquiry => {
      if (inquiry.productInterest) {
        productCount[inquiry.productInterest] = (productCount[inquiry.productInterest] || 0) + 1
      }
    })
    
    return Object.entries(productCount)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([product, count]) => ({ product, count }))
  }

  private static getRecentActivity(data: any): any[] {
    const activities = []
    
    if (data.inquiries) {
      activities.push(...data.inquiries.map((i: any) => ({
        type: 'inquiry',
        message: `New inquiry from ${i.name} (${i.country})`,
        timestamp: i.timestamp
      })))
    }
    
    if (data.contacts) {
      activities.push(...data.contacts.map((c: any) => ({
        type: 'contact',
        message: `Contact form submission from ${c.name}`,
        timestamp: c.timestamp
      })))
    }
    
    return activities
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, 10)
  }
}

export {
  ExcelTemplateGenerator,
  CustomerRequestTracker,
  ProductSearchHelper,
  AnalyticsHelper
}
