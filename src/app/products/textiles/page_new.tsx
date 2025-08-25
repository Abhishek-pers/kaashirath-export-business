import DynamicProducts from '@/components/products/DynamicProducts'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Premium Textiles for Export | Kaashirath Export Business',
  description: 'Premium quality Indian textiles including cotton sarees, silk fabrics, and traditional garments. Government subsidized export prices with international quality standards.',
  keywords: 'textiles export, cotton sarees, silk fabrics, Indian textiles, government subsidy, export quality',
}

export default function TextilesPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <DynamicProducts 
        category="textiles"
        title="Premium Textiles for Export"
        subtitle="Traditional Indian Textiles with Government Export Subsidies"
        limit={24}
      />
      
      {/* Additional Textiles-specific Content */}
      <div className="container mx-auto px-4 py-12">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Why Choose Our Textiles?</h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-blue-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-2">Quality Assured</h3>
              <p className="text-gray-600">All textiles undergo rigorous quality checks and meet international export standards.</p>
            </div>
            
            <div className="text-center">
              <div className="bg-green-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-2">Government Subsidized</h3>
              <p className="text-gray-600">Benefit from up to 5% government export subsidies on all textile products.</p>
            </div>
            
            <div className="text-center">
              <div className="bg-purple-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold mb-2">Global Reach</h3>
              <p className="text-gray-600">Exported to 50+ countries with proven track record in international markets.</p>
            </div>
          </div>
        </div>
        
        {/* Textile Categories */}
        <div className="mt-12 bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Textile Categories</h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-lg border border-blue-200">
              <h3 className="text-lg font-semibold text-blue-900 mb-2">Cotton Products</h3>
              <ul className="text-blue-700 text-sm space-y-1">
                <li>• Cotton Sarees</li>
                <li>• Plain Cotton Fabric</li>
                <li>• Printed Cotton Fabric</li>
                <li>• Cotton Garments</li>
              </ul>
            </div>
            
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-lg border border-purple-200">
              <h3 className="text-lg font-semibold text-purple-900 mb-2">Silk Products</h3>
              <ul className="text-purple-700 text-sm space-y-1">
                <li>• Pure Silk Fabric</li>
                <li>• Silk Sarees</li>
                <li>• Silk Scarves</li>
                <li>• Silk Garments</li>
              </ul>
            </div>
            
            <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-lg border border-green-200">
              <h3 className="text-lg font-semibold text-green-900 mb-2">Traditional Wear</h3>
              <ul className="text-green-700 text-sm space-y-1">
                <li>• Handloom Sarees</li>
                <li>• Kurtas & Kurtis</li>
                <li>• Traditional Dresses</li>
                <li>• Ethnic Accessories</li>
              </ul>
            </div>
            
            <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-6 rounded-lg border border-orange-200">
              <h3 className="text-lg font-semibold text-orange-900 mb-2">Home Textiles</h3>
              <ul className="text-orange-700 text-sm space-y-1">
                <li>• Bed Sheets</li>
                <li>• Curtains</li>
                <li>• Table Linens</li>
                <li>• Cushion Covers</li>
              </ul>
            </div>
          </div>
        </div>
        
        {/* Certifications */}
        <div className="mt-12 bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Quality Certifications</h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center p-4 border border-gray-200 rounded-lg">
              <div className="text-2xl font-bold text-green-600 mb-2">ISO 9001</div>
              <p className="text-sm text-gray-600">Quality Management</p>
            </div>
            <div className="text-center p-4 border border-gray-200 rounded-lg">
              <div className="text-2xl font-bold text-blue-600 mb-2">OEKO-TEX</div>
              <p className="text-sm text-gray-600">Textile Safety</p>
            </div>
            <div className="text-center p-4 border border-gray-200 rounded-lg">
              <div className="text-2xl font-bold text-purple-600 mb-2">GOTS</div>
              <p className="text-sm text-gray-600">Organic Textile</p>
            </div>
            <div className="text-center p-4 border border-gray-200 rounded-lg">
              <div className="text-2xl font-bold text-orange-600 mb-2">BCI</div>
              <p className="text-sm text-gray-600">Better Cotton</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
