import { Award, DollarSign, Factory, Shield, TrendingDown, Users } from 'lucide-react'

export default function GovernmentSubsidyPage() {
  const benefits = [
    {
      icon: DollarSign,
      title: 'Cost Benefits up to 20-30%',
      description: 'Significant cost savings on raw materials, production, and export processes through government subsidies',
      details: [
        'Subsidized raw material costs',
        'Reduced production overheads',
        'Export incentive benefits',
        'Tax advantages for exporters'
      ]
    },
    {
      icon: Shield,
      title: 'Quality Control & Certification',
      description: 'State-approved quality control processes ensuring international standards',
      details: [
        'Government quality certification',
        'Regular facility inspections',
        'Compliance with international standards',
        'Certified testing laboratories'
      ]
    },
    {
      icon: Factory,
      title: 'State-Supported Infrastructure',
      description: 'Access to modern infrastructure and technology through government initiatives',
      details: [
        'Modern production facilities',
        'Advanced machinery access',
        'Logistics support',
        'Technology upgradation schemes'
      ]
    }
  ]

  const schemes = [
    {
      name: 'UP Handloom & Textile Development Scheme',
      description: 'Comprehensive support for handloom and textile manufacturers',
      benefits: ['Raw material subsidy', 'Equipment financing', 'Skill development programs']
    },
    {
      name: 'Export Promotion Scheme',
      description: 'Special incentives for export-oriented textile businesses',
      benefits: ['Export credit assistance', 'Market development support', 'Quality certification']
    },
    {
      name: 'Artisan Welfare Program',
      description: 'Supporting traditional craftsmen and preserving heritage skills',
      benefits: ['Direct artisan support', 'Skill training', 'Fair wage guarantee']
    }
  ]

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-primary-600 to-primary-700 text-white section-padding">
        <div className="container-max">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6 font-serif">
              Government Subsidy Benefits
            </h1>
            <div className="w-20 h-1 bg-heritage-gold rounded-full mx-auto mb-6"></div>
            <p className="text-xl text-primary-100 leading-relaxed">
              Discover how Uttar Pradesh's handloom and textile subsidy programs 
              benefit our customers with competitive pricing and quality assurance
            </p>
          </div>
        </div>
      </section>

      {/* Main Benefits */}
      <section className="section-padding bg-white">
        <div className="container-max">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 font-serif">
              How Government Support Benefits You
            </h2>
            <div className="w-20 h-1 heritage-gradient rounded-full mx-auto mb-4"></div>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Our government partnerships enable us to offer exceptional value while maintaining 
              the highest quality standards
            </p>
          </div>

          <div className="space-y-12">
            {benefits.map((benefit, index) => {
              const Icon = benefit.icon
              return (
                <div key={index} className={`grid grid-cols-1 lg:grid-cols-2 gap-12 items-center ${index % 2 === 1 ? 'lg:grid-flow-col-dense' : ''}`}>
                  <div className={`space-y-6 ${index % 2 === 1 ? 'lg:col-start-2' : ''}`}>
                    <div className="flex items-center space-x-4">
                      <div className="w-16 h-16 heritage-gradient rounded-xl flex items-center justify-center">
                        <Icon className="w-8 h-8 text-white" />
                      </div>
                      <h3 className="text-2xl font-bold text-gray-900">{benefit.title}</h3>
                    </div>
                    
                    <p className="text-lg text-gray-700 leading-relaxed">
                      {benefit.description}
                    </p>

                    <ul className="space-y-3">
                      {benefit.details.map((detail, idx) => (
                        <li key={idx} className="flex items-center space-x-3">
                          <div className="w-6 h-6 heritage-gradient rounded-full flex items-center justify-center flex-shrink-0">
                            <span className="text-white text-sm">✓</span>
                          </div>
                          <span className="text-gray-700">{detail}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className={`${index % 2 === 1 ? 'lg:col-start-1' : ''}`}>
                    <div className="aspect-square bg-gradient-to-br from-primary-100 to-primary-200 rounded-2xl flex items-center justify-center">
                      <div className="text-center p-8">
                        <div className="w-24 h-24 heritage-gradient rounded-full flex items-center justify-center mx-auto mb-4">
                          <Icon className="w-12 h-12 text-white" />
                        </div>
                        <h4 className="text-xl font-semibold text-gray-800 mb-2">{benefit.title}</h4>
                        <p className="text-gray-600">Government Certified Benefits</p>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Cost Savings Highlight */}
      <section className="section-padding bg-gray-50">
        <div className="container-max">
          <div className="bg-gradient-to-r from-heritage-saffron to-heritage-gold rounded-2xl p-8 md:p-12 text-white">
            <div className="text-center mb-8">
              <TrendingDown className="w-16 h-16 text-white mx-auto mb-4" />
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Up to 30% Cost Savings</h2>
              <p className="text-lg text-white/90 max-w-2xl mx-auto">
                Our government subsidy benefits translate directly into savings for our customers
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="text-4xl font-bold mb-2">20-25%</div>
                <div className="text-white/90">Raw Material Savings</div>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold mb-2">15-20%</div>
                <div className="text-white/90">Production Cost Reduction</div>
              </div>
              <div className="text-center">
                <div className="text-4xl font-bold mb-2">10-15%</div>
                <div className="text-white/90">Export Process Benefits</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Government Schemes */}
      <section className="section-padding bg-white">
        <div className="container-max">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 font-serif">
              Key Government Schemes
            </h2>
            <div className="w-20 h-1 heritage-gradient rounded-full mx-auto mb-4"></div>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              We participate in multiple government initiatives to bring you the best value
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {schemes.map((scheme, index) => (
              <div key={index} className="bg-gradient-to-br from-gray-50 to-gray-100 p-8 rounded-xl">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-12 h-12 heritage-gradient rounded-lg flex items-center justify-center">
                    <Award className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900">{scheme.name}</h3>
                </div>
                
                <p className="text-gray-700 mb-4">{scheme.description}</p>
                
                <ul className="space-y-2">
                  {scheme.benefits.map((benefit, idx) => (
                    <li key={idx} className="flex items-center space-x-2">
                      <div className="w-4 h-4 heritage-gradient rounded-full flex items-center justify-center">
                        <span className="text-white text-xs">✓</span>
                      </div>
                      <span className="text-sm text-gray-700">{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Certification & Quality */}
      <section className="section-padding bg-gray-50">
        <div className="container-max">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h2 className="text-3xl font-bold text-gray-900 font-serif">
                Government Certification & Quality Assurance
              </h2>
              
              <p className="text-lg text-gray-700 leading-relaxed">
                Our products undergo rigorous quality control processes mandated by government 
                standards. This ensures that every item meets international quality requirements 
                while maintaining authentic Indian craftsmanship.
              </p>

              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <Shield className="w-6 h-6 text-heritage-gold mt-1" />
                  <div>
                    <h4 className="font-semibold text-gray-900">Quality Certification</h4>
                    <p className="text-gray-600 text-sm">All products certified by state-approved testing laboratories</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <Factory className="w-6 h-6 text-heritage-gold mt-1" />
                  <div>
                    <h4 className="font-semibold text-gray-900">Modern Infrastructure</h4>
                    <p className="text-gray-600 text-sm">Access to state-of-the-art production facilities and technology</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <Users className="w-6 h-6 text-heritage-gold mt-1" />
                  <div>
                    <h4 className="font-semibold text-gray-900">Skilled Workforce</h4>
                    <p className="text-gray-600 text-sm">Government-trained artisans ensuring consistent quality</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="aspect-square bg-gradient-to-br from-primary-100 to-primary-200 rounded-2xl flex items-center justify-center">
              <div className="text-center p-8">
                <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center mx-auto mb-4">
                  <Award className="w-16 h-16 text-primary-600" />
                </div>
                <h3 className="text-2xl font-semibold text-gray-800 mb-2">Certified Quality</h3>
                <p className="text-gray-600">Government approved standards</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section-padding bg-gradient-to-r from-primary-600 to-primary-700 text-white">
        <div className="container-max text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6 font-serif">
            Experience the Benefits Today
          </h2>
          <p className="text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
            Take advantage of our government-supported pricing and quality assurance. 
            Contact us for a custom quote and see the difference for yourself.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="/contact" className="bg-white text-primary-600 hover:bg-primary-50 font-semibold py-3 px-8 rounded-lg transition-colors">
              Get Your Quote
            </a>
            <a href="/products" className="border-2 border-white text-white hover:bg-white hover:text-primary-600 font-semibold py-3 px-8 rounded-lg transition-colors">
              Browse Products
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
