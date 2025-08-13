'use client'

import { useState, useEffect } from 'react'
import DynamicProducts from '../../../components/products/DynamicProducts'
import { Wheat, Award, Truck, Globe } from 'lucide-react'

export default function GrainsPage() {
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 500)
    return () => clearTimeout(timer)
  }, [])

  const features = [
    {
      icon: <Wheat className="w-6 h-6 text-amber-600" />,
      title: "Fresh Harvest",
      description: "Directly sourced from premium farms across Uttar Pradesh"
    },
    {
      icon: <Award className="w-6 h-6 text-green-600" />,
      title: "Grade A Quality",
      description: "Superior grading with minimal impurities and moisture"
    },
    {
      icon: <Truck className="w-6 h-6 text-blue-600" />,
      title: "Bulk Supply",
      description: "Large quantity exports with competitive pricing"
    },
    {
      icon: <Globe className="w-6 h-6 text-purple-600" />,
      title: "Global Standards",
      description: "Export quality packaging and international certification"
    }
  ]

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 to-yellow-50">
        <div className="container mx-auto px-4 py-12">
          <div className="animate-pulse">
            <div className="h-12 bg-gray-200 rounded-lg mb-8 w-1/2"></div>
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
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-yellow-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-amber-600 via-yellow-600 to-orange-600 text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            Premium <span className="text-yellow-200">Grains & Cereals</span>
          </h1>
          <p className="text-xl md:text-2xl mb-8 opacity-90">
            Nutritious grains from the fertile plains of Uttar Pradesh
          </p>
          <div className="bg-yellow-400 text-black px-6 py-3 rounded-full inline-block font-semibold">
            🌾 Government Subsidized Exports • Grade A Quality Certified
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-800">
            Why Choose Our Grains?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="text-center group hover:transform hover:scale-105 transition-all duration-300">
                <div className="bg-gray-50 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4 group-hover:bg-gradient-to-r group-hover:from-amber-500 group-hover:to-yellow-500 group-hover:text-white transition-all duration-300">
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
            Our Grain Collection
          </h2>
          <DynamicProducts category="grains" />
        </div>
      </section>

      {/* Quality Standards */}
      <section className="py-16 bg-gradient-to-r from-amber-600 to-orange-600 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-8">Quality Standards & Certification</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="bg-white/10 rounded-lg p-6 backdrop-blur-sm">
              <h3 className="text-xl font-semibold mb-4">Moisture Control</h3>
              <p className="opacity-90">Optimal moisture levels maintained for long shelf life</p>
            </div>
            <div className="bg-white/10 rounded-lg p-6 backdrop-blur-sm">
              <h3 className="text-xl font-semibold mb-4">Purity Standards</h3>
              <p className="opacity-90">99%+ purity with minimal foreign matter content</p>
            </div>
            <div className="bg-white/10 rounded-lg p-6 backdrop-blur-sm">
              <h3 className="text-xl font-semibold mb-4">Export Packaging</h3>
              <p className="opacity-90">International standard packaging for global markets</p>
            </div>
          </div>
        </div>
      </section>

      {/* Contact CTA */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-6 text-gray-800">Ready to Import Premium Grains?</h2>
          <p className="text-xl text-gray-600 mb-8">Get bulk pricing and shipping quotes for your grain requirements</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="/contact"
              className="bg-gradient-to-r from-amber-600 to-orange-600 text-white px-8 py-3 rounded-lg font-semibold hover:from-amber-700 hover:to-orange-700 transition-all duration-300 transform hover:scale-105"
            >
              Request Quote
            </a>
            <a
              href="/products"
              className="border-2 border-amber-600 text-amber-600 px-8 py-3 rounded-lg font-semibold hover:bg-amber-600 hover:text-white transition-all duration-300"
            >
              View All Products
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
