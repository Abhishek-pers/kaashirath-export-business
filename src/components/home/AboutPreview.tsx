import Link from 'next/link'
import { ArrowRight, Award, Globe, Users } from 'lucide-react'

const AboutPreview = () => {
  return (
    <section className="section-padding bg-gray-50">
      <div className="container-max">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Content */}
          <div className="space-y-8">
            <div className="space-y-4">
              <div className="inline-flex items-center px-3 py-1 bg-primary-100 text-primary-700 text-sm font-medium">
                <span className="w-2 h-2 bg-primary-600 mr-2"></span>
                About काशीरथ KAASHIRATH
              </div>
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight">
                Exporting Excellence Since 2019
              </h2>
              <div className="w-16 h-1 bg-gradient-to-r from-primary-600 to-accent-orange"></div>
            </div>
            
            <div className="space-y-6">
              <p className="text-2xl font-serif italic text-accent-gold">
                "From Fabric to Flavour to Freshness — We Ship Excellence."
              </p>
              <p className="text-xl text-gray-700 leading-relaxed">
                One-Stop Export Gateway to Quality and Tradition
              </p>
              <p className="text-gray-600 leading-relaxed">
                We are a government-supported export business connecting global buyers with the 
                authentic treasures of Bhaarat - from premium textiles and aromatic spices to 
                fresh produce and wholesome grains, all certified for quality and excellence.
              </p>
            </div>
            
            <p className="text-gray-600 leading-relaxed">
              Based in Uttar Pradesh, we leverage government subsidies to offer competitive 
              pricing without compromising on quality. Our mission is to connect buyers across 
              the globe with authentic, sustainable, and ethically produced products from 
              skilled artisans and manufacturers.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-6">
              <div className="text-center group">
                <div className="w-16 h-16 professional-gradient flex items-center justify-center mx-auto mb-4 shadow-sharp group-hover:shadow-sharp-lg transition-all duration-300">
                  <Award className="w-8 h-8 text-white" />
                </div>
                <h3 className="font-bold text-gray-900 mb-2">Quality Assured</h3>
                <p className="text-sm text-gray-600">Government certified products</p>
              </div>
              
              <div className="text-center group">
                <div className="w-16 h-16 professional-gradient flex items-center justify-center mx-auto mb-4 shadow-sharp group-hover:shadow-sharp-lg transition-all duration-300">
                  <Globe className="w-8 h-8 text-white" />
                </div>
                <h3 className="font-bold text-gray-900 mb-2">Global Reach</h3>
                <p className="text-sm text-gray-600">Worldwide shipping available</p>
              </div>
              
              <div className="text-center group">
                <div className="w-16 h-16 professional-gradient flex items-center justify-center mx-auto mb-4 shadow-sharp group-hover:shadow-sharp-lg transition-all duration-300">
                  <Users className="w-8 h-8 text-white" />
                </div>
                <h3 className="font-bold text-gray-900 mb-2">Trusted Partner</h3>
                <p className="text-sm text-gray-600">Supporting local artisans</p>
              </div>
            </div>

            <Link 
              href="/about"
              className="btn-primary inline-flex items-center space-x-2 shadow-sharp hover:shadow-sharp-lg transform hover:-translate-y-0.5 transition-all duration-300"
            >
              <span>Learn More</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>

          {/* Professional Card Design */}
          <div className="relative">
            <div className="card-sharp-lg p-12 border-l-4 border-primary-600">
              <div className="text-center">
                <div className="w-24 h-24 professional-gradient flex items-center justify-center mx-auto mb-6 shadow-sharp">
                  <span className="text-3xl font-bold text-white">KP</span>
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-4">Heritage Crafts</h3>
                <p className="text-gray-600 mb-6">From Uttar Pradesh with Excellence</p>
                
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div className="p-4 bg-primary-50 border-l-2 border-primary-600">
                    <div className="text-2xl font-bold text-primary-600">500+</div>
                    <div className="text-sm text-gray-600">Products</div>
                  </div>
                  <div className="p-4 bg-accent-orange/10 border-l-2 border-accent-orange">
                    <div className="text-2xl font-bold text-accent-orange">50+</div>
                    <div className="text-sm text-gray-600">Countries</div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Accent Elements */}
            <div className="absolute -top-4 -right-4 w-8 h-8 bg-accent-orange shadow-sharp"></div>
            <div className="absolute -bottom-4 -left-4 w-6 h-6 bg-primary-600 shadow-sharp"></div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default AboutPreview
