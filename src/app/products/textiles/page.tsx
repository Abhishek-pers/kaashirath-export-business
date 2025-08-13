'use client'

import { useState, useEffect } from 'react'
import DynamicProducts from '../../../components/products/DynamicProducts'
import { Scissors, Award, Palette, Globe } from 'lucide-react'

export default function TextilesPage() {
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 500)
    return () => clearTimeout(timer)
  }, [])

  const features = [
    {
      icon: <Scissors className="w-6 h-6 text-blue-600" />,
      title: "Expert Craftsmanship",
      description: "Skilled artisans with generations of textile expertise"
    },
    {
      icon: <Award className="w-6 h-6 text-indigo-600" />,
      title: "Premium Quality",
      description: "Finest cotton, silk, and handloom materials"
    },
    {
      icon: <Palette className="w-6 h-6 text-purple-600" />,
      title: "Traditional Designs",
      description: "Authentic Indian patterns with modern appeal"
    },
    {
      icon: <Globe className="w-6 h-6 text-blue-700" />,
      title: "Export Ready",
      description: "International standards with competitive pricing"
    }
  ]

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
        <div className="container mx-auto px-4 py-12">
          <div className="animate-pulse">
            <div className="h-12 bg-gray-200 rounded-lg mb-8 w-1/2 mx-auto"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="bg-white rounded-lg shadow-md p-6">
                  <div className="h-48 bg-gray-200 rounded-lg mb-4"></div>
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            Premium <span className="text-blue-200">Textiles & Fabrics</span>
          </h1>
          <p className="text-xl md:text-2xl mb-8 opacity-90">
            Traditional Indian craftsmanship meets international quality standards
          </p>
          <div className="bg-blue-400 text-blue-900 px-6 py-3 rounded-full inline-block font-semibold">
            🧵 Government Subsidized Exports • Handloom Excellence
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-800">
            Why Choose Our Textiles?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="text-center group hover:transform hover:scale-105 transition-all duration-300">
                <div className="bg-gray-50 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4 group-hover:bg-gradient-to-r group-hover:from-blue-500 group-hover:to-indigo-500 group-hover:text-white transition-all duration-300">
                  {feature.icon}
                </div>
                <h3 className="text-xl font-semibold mb-2 text-gray-800">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Dynamic Products Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-800">
            Our Textile Collection
          </h2>
          <DynamicProducts category="textiles" />
        </div>
      </section>

      {/* Quality Assurance */}
      <section className="py-16 bg-gradient-to-r from-blue-600 to-indigo-600 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-8">Quality & Heritage</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="bg-white/10 rounded-lg p-6 backdrop-blur-sm">
              <h3 className="text-xl font-semibold mb-4">Handloom Heritage</h3>
              <p className="opacity-90">Traditional techniques preserved through generations</p>
            </div>
            <div className="bg-white/10 rounded-lg p-6 backdrop-blur-sm">
              <h3 className="text-xl font-semibold mb-4">Export Quality</h3>
              <p className="opacity-90">International standards with authentic Indian touch</p>
            </div>
            <div className="bg-white/10 rounded-lg p-6 backdrop-blur-sm">
              <h3 className="text-xl font-semibold mb-4">Sustainable Production</h3>
              <p className="opacity-90">Eco-friendly processes with fair trade practices</p>
            </div>
          </div>
        </div>
      </section>

      {/* Contact CTA */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-6 text-gray-800">Ready to Import Premium Textiles?</h2>
          <p className="text-xl text-gray-600 mb-8">Get wholesale pricing and custom manufacturing quotes</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="/contact"
              className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-8 py-3 rounded-lg font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all duration-300 transform hover:scale-105"
            >
              Request Quote
            </a>
            <a
              href="/products"
              className="border-2 border-blue-600 text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-blue-600 hover:text-white transition-all duration-300"
            >
              View All Products
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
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
