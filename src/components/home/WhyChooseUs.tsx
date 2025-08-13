'use client';

import { Award, DollarSign, Package, Shield, Truck, Users } from 'lucide-react'

const WhyChooseUs = () => {
  const features = [
    {
      icon: Shield,
      title: 'Government-verified exporter',
      description: 'Certified by Uttar Pradesh government with all necessary export licenses and quality certifications',
      accent: 'bg-accent-green'
    },
    {
      icon: DollarSign,
      title: 'Competitive pricing via subsidy benefits',
      description: 'Up to 30% cost savings through government subsidies passed on to our international customers',
      accent: 'bg-accent-gold'
    },
    {
      icon: Package,
      title: 'Custom order and bulk shipping options',
      description: 'Flexible order quantities and customization options with efficient worldwide shipping',
      accent: 'bg-primary-600'
    },
    {
      icon: Award,
      title: 'Premium Quality Assurance',
      description: 'Every product undergoes strict quality control measures ensuring international standards',
      accent: 'bg-accent-orange'
    },
    {
      icon: Truck,
      title: 'Reliable Global Shipping',
      description: 'Secure packaging and timely delivery to over 50 countries worldwide',
      accent: 'bg-accent-red'
    },
    {
      icon: Users,
      title: 'Supporting Local Artisans',
      description: 'Directly working with skilled craftsmen and women, preserving traditional techniques',
      accent: 'bg-primary-500'
    }
  ]

  return (
    <section className="section-padding bg-secondary-50">
      <div className="container-max">
        <div className="text-center mb-16">
          <div className="inline-block mb-6">
            <div className="w-12 h-1 bg-professional-gradient mx-auto mb-4"></div>
            <h2 className="text-4xl lg:text-5xl font-bold text-secondary-900 mb-4">
              Why Choose काशीरथ KAASHIRATH
            </h2>
            <div className="w-24 h-1 bg-professional-gradient mx-auto"></div>
          </div>
          <p className="text-xl text-secondary-600 max-w-3xl mx-auto leading-relaxed">
            We combine traditional craftsmanship with modern business practices to deliver 
            exceptional value to our global customers
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => {
            const Icon = feature.icon
            return (
              <div key={index} className="group">
                <div className="card-sharp bg-white p-8 hover:shadow-sharp-lg transition-all duration-300 h-full transform hover:-translate-y-2 border-l-4 border-primary-600">
                  <div className="flex flex-col items-center text-center space-y-6">
                    <div className="relative">
                      <div className={`w-16 h-16 ${feature.accent} flex items-center justify-center shadow-sharp group-hover:shadow-sharp-lg transition-all duration-300`}>
                        <Icon className="w-8 h-8 text-white" />
                      </div>
                      <div className="absolute -top-2 -right-2 w-6 h-6 bg-primary-600 shadow-sharp"></div>
                    </div>
                    
                    <h3 className="text-xl font-bold text-secondary-900">
                      {feature.title}
                    </h3>
                    
                    <p className="text-secondary-600 leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* Stats Section */}
        <div className="mt-16 card-sharp bg-professional-gradient p-12 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 transform rotate-45 translate-x-16 -translate-y-16"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 transform rotate-45 -translate-x-12 translate-y-12"></div>
          
          <div className="relative z-10">
            <div className="text-center mb-12">
              <h3 className="text-3xl lg:text-4xl font-bold text-white mb-4">
                Our Impact
              </h3>
              <p className="text-blue-100 max-w-2xl mx-auto text-lg">
                Proudly serving customers worldwide while supporting local communities
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              <div className="text-center card-sharp bg-white/10 p-6 backdrop-blur-sm">
                <div className="text-4xl md:text-5xl font-bold text-white mb-2">500+</div>
                <div className="text-blue-100 font-medium">Products</div>
              </div>
              <div className="text-center card-sharp bg-white/10 p-6 backdrop-blur-sm">
                <div className="text-4xl md:text-5xl font-bold text-white mb-2">50+</div>
                <div className="text-blue-100 font-medium">Countries</div>
              </div>
              <div className="text-center card-sharp bg-white/10 p-6 backdrop-blur-sm">
                <div className="text-4xl md:text-5xl font-bold text-white mb-2">1000+</div>
                <div className="text-blue-100 font-medium">Artisans</div>
              </div>
              <div className="text-center card-sharp bg-white/10 p-6 backdrop-blur-sm">
                <div className="text-4xl md:text-5xl font-bold text-white mb-2">5+</div>
                <div className="text-blue-100 font-medium">Years</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default WhyChooseUs
