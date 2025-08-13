'use client'

import { useState, useEffect } from 'react'
import DynamicProducts from '../../../components/products/DynamicProducts'
import { Leaf, Snowflake, Clock, Shield } from 'lucide-react'

export default function VegetablesPage() {
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 500)
    return () => clearTimeout(timer)
  }, [])

  const features = [
    {
      icon: <Leaf className="w-6 h-6 text-green-600" />,
      title: "Farm Fresh",
      description: "Directly sourced from organic farms within 24 hours"
    },
    {
      icon: <Snowflake className="w-6 h-6 text-blue-600" />,
      title: "Cold Chain",
      description: "Temperature-controlled storage and transportation"
    },
    {
      icon: <Clock className="w-6 h-6 text-orange-600" />,
      title: "Quick Processing",
      description: "Rapid processing to maintain nutritional value"
    },
    {
      icon: <Shield className="w-6 h-6 text-purple-600" />,
      title: "Quality Assured",
      description: "Pesticide-free with international safety standards"
    }
  ]

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50">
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
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            Fresh <span className="text-green-200">Vegetables</span>
          </h1>
          <p className="text-xl md:text-2xl mb-8 opacity-90">
            Premium fresh vegetables from the fertile lands of Uttar Pradesh
          </p>
          <div className="bg-green-400 text-black px-6 py-3 rounded-full inline-block font-semibold">
            🥬 Government Subsidized Exports • Farm Fresh Quality
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12 text-gray-800">
            Why Choose Our Vegetables?
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="text-center group hover:transform hover:scale-105 transition-all duration-300">
                <div className="bg-gray-50 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4 group-hover:bg-gradient-to-r group-hover:from-green-500 group-hover:to-emerald-500 group-hover:text-white transition-all duration-300">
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
            Our Vegetable Collection
          </h2>
          <DynamicProducts category="vegetables" />
        </div>
      </section>

      {/* Freshness Guarantee */}
      <section className="py-16 bg-gradient-to-r from-green-600 to-emerald-600 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-8">Freshness & Quality Guarantee</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            <div className="bg-white/10 rounded-lg p-6 backdrop-blur-sm">
              <h3 className="text-xl font-semibold mb-4">24-Hour Harvest</h3>
              <p className="opacity-90">Fresh vegetables picked within 24 hours of shipment</p>
            </div>
            <div className="bg-white/10 rounded-lg p-6 backdrop-blur-sm">
              <h3 className="text-xl font-semibold mb-4">Cold Chain Logistics</h3>
              <p className="opacity-90">Temperature-controlled storage and transportation</p>
            </div>
            <div className="bg-white/10 rounded-lg p-6 backdrop-blur-sm">
              <h3 className="text-xl font-semibold mb-4">Organic Certified</h3>
              <p className="opacity-90">Pesticide-free vegetables with organic certification</p>
            </div>
          </div>
        </div>
      </section>

      {/* Contact CTA */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-6 text-gray-800">Ready to Import Fresh Vegetables?</h2>
          <p className="text-xl text-gray-600 mb-8">Get cold-chain delivery quotes for your fresh produce requirements</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="/contact"
              className="bg-gradient-to-r from-green-600 to-emerald-600 text-white px-8 py-3 rounded-lg font-semibold hover:from-green-700 hover:to-emerald-700 transition-all duration-300 transform hover:scale-105"
            >
              Request Quote
            </a>
            <a
              href="/products"
              className="border-2 border-green-600 text-green-600 px-8 py-3 rounded-lg font-semibold hover:bg-green-600 hover:text-white transition-all duration-300"
            >
              View All Products
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
