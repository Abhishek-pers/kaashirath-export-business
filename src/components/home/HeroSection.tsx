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
      <div className="relative z-20 container-max text-center">
        <div className="max-w-5xl mx-auto">
          {/* Badge */}
          <div className="inline-flex items-center px-3 sm:px-4 py-2 bg-white/10 backdrop-blur-sm border border-white/20 text-white text-xs sm:text-sm font-medium mb-6 sm:mb-8">
            <span className="w-2 h-2 bg-accent-orange mr-2"></span>
            Government Certified Exporter
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold text-white mb-6 sm:mb-8 leading-tight">
            Premium Indian
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-accent-orange to-yellow-400">
              Textiles & Exports
            </span>
          </h1>
          
          <p className="text-base sm:text-lg md:text-xl lg:text-2xl text-blue-100 mb-8 sm:mb-12 max-w-3xl mx-auto leading-relaxed font-light px-4">
            Bringing the finest handloom products and textiles from Uttar Pradesh to global markets, 
            backed by government subsidies and international quality standards.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 justify-center items-center mb-12 sm:mb-16 px-4">
            <Link 
              href="/products" 
              className="w-full sm:w-auto btn-accent inline-flex items-center justify-center space-x-3 text-base sm:text-lg px-8 sm:px-10 py-3 sm:py-4 text-white font-semibold shadow-sharp-lg hover:shadow-sharp-xl transform hover:-translate-y-1 transition-all duration-300"
            >
              <span>Explore Products</span>
              <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
            </Link>
            
            <Link 
              href="/contact" 
              className="w-full sm:w-auto bg-white/10 backdrop-blur-sm border-2 border-white/30 text-white hover:bg-white hover:text-primary-800 font-semibold py-3 sm:py-4 px-8 sm:px-10 transition-all duration-300 inline-flex items-center justify-center space-x-3 text-base sm:text-lg shadow-sharp"
            >
              <span>Get Quote</span>
            </Link>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 max-w-4xl mx-auto px-4">
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 p-4 sm:p-6 lg:p-8 text-center">
              <div className="text-3xl sm:text-4xl lg:text-5xl font-bold text-accent-orange mb-2">500+</div>
              <div className="text-blue-100 font-medium text-sm sm:text-base">Products Exported</div>
              <div className="text-blue-200 text-xs sm:text-sm mt-1">Across 50+ Countries</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 p-4 sm:p-6 lg:p-8 text-center">
              <div className="text-3xl sm:text-4xl lg:text-5xl font-bold text-yellow-400 mb-2">30%</div>
              <div className="text-blue-100 font-medium text-sm sm:text-base">Cost Savings</div>
              <div className="text-blue-200 text-xs sm:text-sm mt-1">Through Gov. Subsidies</div>
            </div>
            <div className="bg-white/10 backdrop-blur-sm border border-white/20 p-4 sm:p-6 lg:p-8 text-center sm:col-span-1">
              <div className="text-3xl sm:text-4xl lg:text-5xl font-bold text-green-400 mb-2">ISO</div>
              <div className="text-blue-100 font-medium text-sm sm:text-base">Certified Quality</div>
              <div className="text-blue-200 text-xs sm:text-sm mt-1">International Standards</div>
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
