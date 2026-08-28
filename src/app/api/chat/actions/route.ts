import { NextRequest, NextResponse } from 'next/server'
import { ExcelTemplateGenerator, CustomerRequestTracker, ProductSearchHelper, AnalyticsHelper } from '@/lib/chatHelpers'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { action, data = {} } = body

    switch (action) {
      case 'generate_excel_template':
        const templateType = data.templateType || 'all'
        const excelBuffer = await ExcelTemplateGenerator.generateTemplate(templateType)
        
        // Node Buffer is not a valid BodyInit; hand the response a plain Uint8Array view.
        return new NextResponse(new Uint8Array(excelBuffer), {
          headers: {
            'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'Content-Disposition': `attachment; filename="product_template_${templateType}.xlsx"`
          }
        })

      case 'search_products':
        const searchResults = await ProductSearchHelper.searchProducts(
          data.searchTerms || [],
          data.category
        )
        return NextResponse.json({
          success: true,
          products: searchResults,
          count: searchResults.length
        })

      case 'get_featured_products':
        const featuredProducts = await ProductSearchHelper.getFeaturedProducts()
        return NextResponse.json({
          success: true,
          products: featuredProducts,
          count: featuredProducts.length
        })

      case 'get_customer_requests':
        const filter = data.filter || 'all'
        const requests = await CustomerRequestTracker.getRequestsByFilter(filter)
        return NextResponse.json({
          success: true,
          requests,
          count: requests.length,
          filter
        })

      case 'get_analytics':
        const insights = await AnalyticsHelper.getBusinessInsights()
        return NextResponse.json({
          success: true,
          analytics: insights
        })

      case 'get_products_by_category':
        const categoryProducts = await ProductSearchHelper.getProductsByCategory(data.category)
        return NextResponse.json({
          success: true,
          products: categoryProducts,
          category: data.category,
          count: categoryProducts.length
        })

      default:
        return NextResponse.json(
          { success: false, error: 'Unknown action' },
          { status: 400 }
        )
    }

  } catch (error) {
    console.error('Chat Action Error:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: 'Failed to process action',
        details: (error as Error).message 
      },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const action = searchParams.get('action')

  try {
    switch (action) {
      case 'quick_stats':
        const stats = await AnalyticsHelper.getBusinessInsights()
        return NextResponse.json({
          success: true,
          stats: {
            totalInquiries: stats.totalInquiries || 0,
            pendingRequests: stats.pendingRequests || 0,
            totalProducts: await ProductSearchHelper.searchProducts([]).then(p => p.length)
          }
        })

      default:
        return NextResponse.json({
          success: true,
          message: 'Chat Actions API is ready',
          availableActions: [
            'generate_excel_template',
            'search_products', 
            'get_customer_requests',
            'get_analytics',
            'get_products_by_category'
          ]
        })
    }
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to get data' },
      { status: 500 }
    )
  }
}
