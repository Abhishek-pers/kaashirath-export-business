import Link from 'next/link'
import { ArrowRight, Play } from 'lucide-react'

const HeroSection = () => {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-primary-900 via-primary-800 to-primary-700">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
        }}></div>
      </div>

      {/* Main Content */}
      <div className="relative z-20 container-max px-4 sm:px-6 lg:px-8 text-center">
        <div className="max-w-5xl mx-auto">
          {/* Badge */}
          <div className="inline-flex items-center px-4 py-2 bg-white/10 backdrop-blur-sm border border-white/20 text-white text-sm font-medium mb-8">
            <span className="w-2 h-2 bg-accent-orange mr-2"></span>
            Government Certified Exporter
          </div>

          <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold text-white mb-8 leading-tight">
            Premium Indian
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-accent-orange to-yellow-400">
              Textiles & Exports
            </span>
          </h1>
          
          <p className="text-xl md:text-2xl text-blue-100 mb-12 max-w-3xl mx-auto leading-relaxed font-light">
            Bringing the finest handloom products and textiles from Uttar Pradesh to global markets, 
            backed by government subsidies and international quality standards.
          </p>

          <div className="flex flex-col sm:flex-row gap-6 justify-center items-center mb-16">
            <Link 
              href="/products" 
              className="btn-accent inline-flex items-center space-x-3 text-lg px-10 py-4 text-white font-semibold shadow-sharp-lg hover:shadow-sharp-xl transform hover:-translate-y-1 transition-all duration-300"
            >
              <span>Explore Products</span>
              <ArrowRight className="w-5 h-5" />
            </Link>
            
            <Link 
              href="/contact" 
              className="bg-white/10 backdrop-blur-sm border-2 border-white/30 text-white hover:bg-white hover:text-primary-800 font-semibold py-4 px-10 transition-all duration-300 inline-flex items-center space-x-3 text-lg shadow-sharp"
            >
              <span>Get Quote</span>
            </Link>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 p-8 text-center">
              <div className="text-4xl md:text-5xl font-bold text-accent-orange mb-2">500+</div>
              <div className="text-blue-100 font-medium">Products Exported</div>
              <div className="text-blue-200 text-sm mt-1">Across 50+ Countries</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 p-8 text-center">
              <div className="text-4xl md:text-5xl font-bold text-yellow-400 mb-2">30%</div>
              <div className="text-blue-100 font-medium">Cost Savings</div>
              <div className="text-blue-200 text-sm mt-1">Through Gov. Subsidies</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 p-8 text-center">
              <div className="text-4xl md:text-5xl font-bold text-green-400 mb-2">ISO</div>
              <div className="text-blue-100 font-medium">Certified Quality</div>
              <div className="text-blue-200 text-sm mt-1">International Standards</div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Gradient */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-white to-transparent z-15"></div>
    </section>
  )
}

export default HeroSection
