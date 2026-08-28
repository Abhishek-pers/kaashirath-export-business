import { NextRequest, NextResponse } from 'next/server'
import jwt from 'jsonwebtoken'
import { ProductSearchHelper, CustomerRequestTracker, AnalyticsHelper } from '@/lib/chatHelpers'
import { requireJwtSecret } from '@/lib/authSecret'

// AI Chat Agent Types
export interface ChatMessage {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: Date | string
  metadata?: {
    intent?: string
    entities?: Record<string, any>
    actions?: string[]
    confidence?: number
  }
}

export interface ChatSession {
  id: string
  userId?: string
  userType: 'client' | 'admin'
  messages: ChatMessage[]
  context: {
    currentIntent?: string
    extractedData?: Record<string, any>
    lastAction?: string
    conversationStage?: string
  }
  createdAt: Date
  updatedAt: Date
}

// Intent Classification for Natural Language Processing
class IntentClassifier {
  private clientIntents = {
    // Product Discovery
    'find_products': {
      keywords: ['find', 'search', 'look for', 'show me', 'need', 'want', 'looking for'],
      entities: ['textiles', 'spices', 'garments', 'grains', 'vegetables', 'saree', 'fabric']
    },
    'get_quote': {
      keywords: ['quote', 'price', 'cost', 'how much', 'pricing', 'estimate'],
      entities: ['quantity', 'bulk', 'wholesale', 'minimum order']
    },
    'place_order': {
      keywords: ['buy', 'purchase', 'order', 'checkout', 'payment'],
      entities: ['cart', 'add to cart', 'quantity']
    },
    'contact_support': {
      keywords: ['contact', 'help', 'support', 'talk to', 'speak with', 'assistance'],
      entities: ['phone', 'email', 'manager', 'sales']
    },
    'shipping_info': {
      keywords: ['shipping', 'delivery', 'export', 'international', 'logistics'],
      entities: ['country', 'location', 'time', 'cost']
    },
    'government_subsidy': {
      keywords: ['subsidy', 'government', 'discount', 'certification', 'benefits'],
      entities: ['percentage', 'eligibility']
    }
  }

  private adminIntents = {
    // Product Management
    'upload_products': {
      keywords: ['upload', 'add products', 'new products', 'excel', 'import'],
      entities: ['excel', 'csv', 'spreadsheet', 'file']
    },
    'generate_excel': {
      keywords: ['generate excel', 'create spreadsheet', 'template', 'format'],
      entities: ['products', 'categories', 'samples']
    },
    'track_requests': {
      keywords: ['track', 'requests', 'inquiries', 'orders', 'customers'],
      entities: ['pending', 'completed', 'follow-up']
    },
    'find_customers': {
      keywords: ['find customers', 'contact customers', 'customer list', 'leads'],
      entities: ['country', 'product interest', 'pending']
    },
    'analytics': {
      keywords: ['analytics', 'reports', 'statistics', 'performance', 'insights'],
      entities: ['sales', 'traffic', 'conversion']
    },
    'website_help': {
      keywords: ['how to', 'help me', 'tutorial', 'guide', 'operate'],
      entities: ['admin panel', 'dashboard', 'features']
    }
  }

  classifyIntent(message: string, userType: 'client' | 'admin'): {
    intent: string
    confidence: number
    entities: string[]
  } {
    const intents = userType === 'client' ? this.clientIntents : this.adminIntents
    const messageLower = message.toLowerCase()
    
    let bestMatch: { intent: string; confidence: number; entities: string[] } = { 
      intent: 'unknown', 
      confidence: 0, 
      entities: [] 
    }

    for (const [intentName, intentData] of Object.entries(intents)) {
      let score = 0
      const foundEntities: string[] = []

      // Check keywords
      for (const keyword of intentData.keywords) {
        if (messageLower.includes(keyword)) {
          score += 0.4
        }
      }

      // Check entities
      for (const entity of intentData.entities) {
        if (messageLower.includes(entity)) {
          score += 0.3
          foundEntities.push(entity)
        }
      }

      if (score > bestMatch.confidence) {
        bestMatch = {
          intent: intentName,
          confidence: score,
          entities: foundEntities
        }
      }
    }

    return bestMatch
  }
}

// Response Generator
class ResponseGenerator {
  private classifier = new IntentClassifier()

  async generateResponse(
    message: string, 
    userType: 'client' | 'admin', 
    context: any = {}
  ): Promise<{
    response: string
    actions: string[]
    suggestedActions: string[]
    data?: any
  }> {
    const intent = this.classifier.classifyIntent(message, userType)
    
    if (userType === 'client') {
      return this.generateClientResponse(intent, message, context)
    } else {
      return this.generateAdminResponse(intent, message, context)
    }
  }

  private async generateClientResponse(intent: any, message: string, context: any) {
    switch (intent.intent) {
      case 'find_products':
        const searchResults = await ProductSearchHelper.searchProducts(intent.entities)
        return {
          response: this.getProductSearchResponse(intent.entities) + 
                   (searchResults.length > 0 ? 
                    `\n\n🔍 Found ${searchResults.length} products matching your search!` : 
                    "\n\n💡 Browse our categories to discover amazing products."),
          actions: ['search_products', 'show_categories'],
          suggestedActions: ['View All Products', 'Get Quote', 'Contact Sales'],
          data: { 
            searchTerms: intent.entities,
            products: searchResults.slice(0, 3) // Show top 3 results
          }
        }

      case 'get_quote':
        return {
          response: "I'd be happy to help you get a quote! Let me gather some details:",
          actions: ['start_quote_form'],
          suggestedActions: ['Fill Quote Form', 'Call Sales Team', 'View Pricing'],
          data: { step: 'quote_initiation' }
        }

      case 'place_order':
        return {
          response: "Great! I'll help you place an order. Let me show you our products and guide you through the process.",
          actions: ['show_products', 'start_checkout'],
          suggestedActions: ['Browse Products', 'View Cart', 'Quick Order'],
          data: { step: 'order_initiation' }
        }

      case 'contact_support':
        return {
          response: "I'm here to help! You can contact our team through multiple channels:",
          actions: ['show_contact_info'],
          suggestedActions: ['Call Now', 'Send Email', 'Live Chat'],
          data: {
            contacts: [
              { type: 'phone', value: '+91-XXXXXXXXXX', label: 'Sales Team' },
              { type: 'email', value: 'sales@kaashirathenterprises.com', label: 'Business Inquiries' },
              { type: 'whatsapp', value: '+91-XXXXXXXXXX', label: 'Quick Support' }
            ]
          }
        }

      case 'government_subsidy':
        return {
          response: "Excellent question! Our products come with government subsidies ranging from 10-25%. Here's how it works:",
          actions: ['show_subsidy_info'],
          suggestedActions: ['Learn More', 'Calculate Savings', 'Apply Subsidy'],
          data: { subsidyInfo: true }
        }

      default:
        return {
          response: "I understand you're looking for help. I can assist you with finding products, getting quotes, placing orders, or contacting our team. What would you like to do?",
          actions: ['show_help_menu'],
          suggestedActions: ['Find Products', 'Get Quote', 'Contact Us', 'View Categories']
        }
    }
  }

  private async generateAdminResponse(intent: any, message: string, context: any) {
    switch (intent.intent) {
      case 'upload_products':
        return {
          response: "I'll help you upload products! You can upload via Excel file. Would you like me to guide you through the process or generate a template?",
          actions: ['show_upload_guide', 'generate_template'],
          suggestedActions: ['Upload Excel', 'Generate Template', 'View Current Products'],
          data: { uploadHelp: true }
        }

      case 'generate_excel':
        return {
          response: "I'll generate an Excel template for you! What type of products do you want to add?",
          actions: ['create_excel_template'],
          suggestedActions: ['All Categories', 'Textiles Only', 'Spices Only', 'Custom Template'],
          data: { templateGeneration: true }
        }

      case 'track_requests':
        const requests = await CustomerRequestTracker.getRequestsByFilter('recent')
        return {
          response: `📊 Here's your customer request summary:\n\n` +
                   `• Recent inquiries: ${requests.length}\n` +
                   `• Pending follow-ups: ${requests.filter(r => r.status === 'pending').length}\n` +
                   `• High priority: ${requests.filter(r => r.priority === 'high').length}\n\n` +
                   "What would you like to focus on?",
          actions: ['fetch_requests', 'show_analytics'],
          suggestedActions: ['Pending Requests', 'Recent Inquiries', 'High Priority', 'Export List'],
          data: { 
            tracking: true,
            summary: {
              recent: requests.length,
              pending: requests.filter(r => r.status === 'pending').length,
              highPriority: requests.filter(r => r.priority === 'high').length
            }
          }
        }

      case 'find_customers':
        return {
          response: "I'll help you find and manage customer contacts. What type of customers are you looking for?",
          actions: ['search_customers', 'filter_leads'],
          suggestedActions: ['Recent Inquiries', 'By Country', 'By Product Interest', 'Pending Follow-ups'],
          data: { customerSearch: true }
        }

      case 'analytics':
        const insights = await AnalyticsHelper.getBusinessInsights()
        return {
          response: `📈 Here are your business insights:\n\n` +
                   `• Total inquiries: ${insights.totalInquiries || 0}\n` +
                   `• Pending requests: ${insights.pendingRequests || 0}\n` +
                   `• Top countries: ${insights.topCountries?.map((c: any) => c.country).join(', ') || 'N/A'}\n` +
                   `• Popular products: ${insights.topProducts?.map((p: any) => p.product).join(', ') || 'N/A'}\n\n` +
                   "Would you like detailed analytics or specific reports?",
          actions: ['load_analytics', 'generate_report'],
          suggestedActions: ['Detailed Analytics', 'Country Report', 'Product Report', 'Export Data'],
          data: { 
            analytics: true,
            insights
          }
        }

      case 'website_help':
        return {
          response: "I'm here to help you operate the website efficiently! What would you like to learn about?",
          actions: ['show_admin_guide'],
          suggestedActions: ['Product Management', 'Customer Tracking', 'Analytics', 'Excel Operations'],
          data: { helpMode: true }
        }

      default:
        return {
          response: "I'm your admin assistant! I can help you with uploading products, tracking customers, generating Excel templates, analytics, and more. What would you like to do?",
          actions: ['show_admin_menu'],
          suggestedActions: ['Upload Products', 'Track Requests', 'Generate Excel', 'View Analytics']
        }
    }
  }

  private getProductSearchResponse(entities: string[]): string {
    if (entities.length === 0) {
      return "I'll help you find the perfect products! We specialize in textiles, spices, garments, grains, and vegetables. What are you looking for?"
    }

    const productTypes = entities.filter(e => 
      ['textiles', 'spices', 'garments', 'grains', 'vegetables', 'saree', 'fabric'].includes(e)
    )

    if (productTypes.length > 0) {
      return `Great! I found that you're interested in ${productTypes.join(', ')}. Let me show you our best products in ${productTypes.length === 1 ? 'this category' : 'these categories'}:`
    }

    return "I'll search our product catalog for you. We have premium quality products with government subsidies. Let me show you what we have:"
  }
}

// Chat Agent API Handler
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { message, sessionId, userType = 'client' } = body

    // Determine user type if not provided
    let actualUserType = userType
    const authToken = request.cookies.get('auth-token')?.value
    
    if (authToken) {
      try {
        const decoded = jwt.verify(authToken, requireJwtSecret()) as any
        if (decoded.role === 'admin') {
          actualUserType = 'admin'
        }
      } catch (error) {
        // Continue with client type
      }
    }

    const responseGenerator = new ResponseGenerator()
    const result = await responseGenerator.generateResponse(message, actualUserType)

    // Create chat message
    const chatMessage: ChatMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      role: 'assistant',
      content: result.response,
      timestamp: new Date(),
      metadata: {
        actions: result.actions,
        confidence: 0.8
      }
    }

    return NextResponse.json({
      success: true,
      message: chatMessage,
      actions: result.actions,
      suggestedActions: result.suggestedActions,
      data: result.data,
      userType: actualUserType
    })

  } catch (error) {
    console.error('Chat Agent Error:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to process chat message',
        message: {
          id: `error_${Date.now()}`,
          role: 'assistant',
          content: "I'm sorry, I'm having trouble processing your request right now. Please try again or contact our support team.",
          timestamp: new Date()
        }
      },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  return NextResponse.json({
    message: "Kaashirath AI Chat Agent is ready!",
    capabilities: {
      client: ['product_search', 'quote_generation', 'order_assistance', 'support'],
      admin: ['product_management', 'excel_generation', 'customer_tracking', 'analytics']
    }
  })
}
