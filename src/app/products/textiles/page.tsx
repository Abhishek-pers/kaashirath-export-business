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
