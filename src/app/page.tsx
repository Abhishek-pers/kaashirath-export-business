import Logo from '../components/ui/Logo'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Kaashirath Enterprises Varanasi - Premium Export Company | Textiles, Spices, Vegetables, Grains from Kashi, UP',
  description: 'Leading export company from Varanasi-Kashi, Uttar Pradesh. Premium textiles, handloom products, Banarasi sarees, authentic Indian spices, fresh vegetables, grains with government subsidy benefits. Bulk orders, international shipping worldwide.',
  keywords: 'export company Varanasi, Kashi export business, Banarasi saree manufacturer, UP government certified exports, Indian spices wholesale, fresh vegetables export Varanasi, bulk grains export, handloom textiles Kashi, international shipping Varanasi, export import UP, wholesale Indian products, traditional crafts export',
  openGraph: {
    title: 'Kaashirath Enterprises - Premium Export Company from Varanasi-Kashi',
    description: 'Leading export company specializing in textiles, spices, vegetables, grains from the holy city of Varanasi-Kashi, Uttar Pradesh',
    url: 'https://kaashirath.com',
    images: [
      {
        url: '/og-home.jpg',
        width: 1200,
        height: 630,
        alt: 'Kaashirath Enterprises - Export Company from Varanasi-Kashi',
      },
    ],
  },
}

export default function HomePage() {
  return (
    <div className="min-h-screen bg-accent-cream-light">
      {/* Sophisticated Hero Section */}
      <section className="luxury-gradient text-white py-12 sm:py-16 lg:py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-heritage-maroon via-heritage-burgundy to-accent-gold opacity-90"></div>
        <div className="relative container-max text-center">
          <div className="mb-6 sm:mb-8">
            <Logo size="hero" className="mx-auto mb-4 sm:mb-6" />
            <div className="w-24 sm:w-32 h-1 bg-accent-gold mx-auto mb-6 sm:mb-8"></div>
          </div>
          <div className="mb-6 sm:mb-8">
            <p className="text-lg sm:text-xl lg:text-2xl font-serif mb-3 sm:mb-4 text-accent-cream italic px-4">
              "From the Sacred Ghats of Varanasi-Kashi to Global Markets — We Export Excellence."
            </p>
            <p className="text-base sm:text-lg text-accent-cream opacity-90 px-4">
              Premium Export Gateway from the Heritage City of Varanasi, Uttar Pradesh
            </p>
          </div>
          <h1 className="text-sm sm:text-base lg:text-xl mb-8 sm:mb-10 max-w-4xl mx-auto leading-relaxed text-accent-cream px-4">
            <strong>Kaashirath Enterprises</strong> – Your trusted export partner from Varanasi-Kashi, Uttar Pradesh. 
            Specializing in <em>premium handloom textiles</em>, <em>authentic Banarasi sarees</em>, <em>traditional Indian spices</em>, 
            <em>fresh organic vegetables</em>, <em>quality grains</em>, and <em>heritage garments</em> — all government-certified 
            for quality, authenticity, and excellence in global exports with competitive bulk pricing.
          </h1>
          <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 justify-center items-center px-4">
            <button className="w-full sm:w-auto bg-accent-gold hover:bg-accent-gold-dark text-heritage-brown px-6 sm:px-10 py-3 sm:py-4 font-serif font-semibold text-base sm:text-lg shadow-gold transition-all duration-300 transform hover:scale-105">
              Request Premium Quote
            </button>
            <button className="w-full sm:w-auto border-2 border-accent-gold text-accent-gold hover:bg-accent-gold hover:text-heritage-brown px-6 sm:px-10 py-3 sm:py-4 font-serif font-semibold text-base sm:text-lg transition-all duration-300">
              View Heritage Collection
            </button>
          </div>
        </div>
      </section>

      {/* Premium Products Collection */}
      <section className="section-padding">
        <div className="container-max">
          <div className="text-center mb-12 sm:mb-16">
            <h2 className="text-responsive-xl font-serif font-bold text-heritage-brown mb-4">
              Premium Export Products from Varanasi-Kashi
            </h2>
            <div className="w-16 sm:w-24 h-1 bg-accent-gold mx-auto mb-4 sm:mb-6"></div>
            <p className="text-responsive-md text-heritage-brown opacity-80 max-w-3xl mx-auto">
              Discover our comprehensive range of government-certified export products from the heritage city of Varanasi, Uttar Pradesh
            </p>
          </div>
          
          <div className="grid-responsive">
            {/* Textiles & Handloom */}
            <div className="bg-white shadow-luxury hover:shadow-luxury-lg transition-all duration-500 transform hover:-translate-y-2 group">
              <div className="h-48 sm:h-56 lg:h-64 bg-gradient-to-br from-red-100 via-pink-50 to-accent-cream relative overflow-hidden">
                <div className="absolute inset-0 bg-heritage-gradient opacity-20"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-3xl sm:text-4xl">🧵</span>
                </div>
                <div className="absolute top-3 sm:top-4 right-3 sm:right-4 bg-accent-gold text-heritage-brown px-2 sm:px-3 py-1 text-xs sm:text-sm font-semibold">
                  HERITAGE
                </div>
              </div>
              <div className="p-4 sm:p-6 lg:p-8">
                <h3 className="text-lg sm:text-xl lg:text-2xl font-serif font-bold mb-2 sm:mb-3 text-heritage-brown">Textiles & Handloom</h3>
                <p className="text-sm sm:text-base text-heritage-brown opacity-70 mb-4 sm:mb-6 leading-relaxed">
                  Authentic Banarasi sarees, premium silk fabrics, traditional handwoven textiles from Varanasi artisans
                </p>
                <div className="border-t border-accent-gold pt-3 sm:pt-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-lg sm:text-xl font-bold text-heritage-burgundy">₹1,200 - ₹25,000</p>
                      <p className="text-xs sm:text-sm text-heritage-brown opacity-60">MOQ: 25 pieces</p>
                    </div>
                    <div className="text-accent-gold text-xl sm:text-2xl">✦</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Garments */}
            <div className="bg-white shadow-luxury hover:shadow-luxury-lg transition-all duration-500 transform hover:-translate-y-2 group">
              <div className="h-64 bg-gradient-to-br from-blue-50 via-indigo-25 to-accent-cream relative overflow-hidden">
                <div className="absolute inset-0 bg-heritage-gradient opacity-20"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-4xl">👔</span>
                </div>
                <div className="absolute top-4 right-4 bg-accent-gold text-heritage-brown px-3 py-1 text-sm font-semibold">
                  ETHNIC
                </div>
              </div>
              <div className="p-8">
                <h3 className="text-2xl font-serif font-bold mb-3 text-heritage-brown">Traditional Garments</h3>
                <p className="text-heritage-brown opacity-70 mb-6 leading-relaxed">
                  Designer kurtas, ethnic wear, traditional Indian clothing with contemporary styling
                </p>
                <div className="border-t border-accent-gold pt-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-xl font-bold text-heritage-burgundy">₹800 - ₹8,500</p>
                      <p className="text-sm text-heritage-brown opacity-60">MOQ: 50 pieces</p>
                    </div>
                    <div className="text-accent-gold text-2xl">✦</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Spices */}
            <div className="bg-white shadow-luxury hover:shadow-luxury-lg transition-all duration-500 transform hover:-translate-y-2 group">
              <div className="h-64 bg-gradient-to-br from-yellow-50 via-orange-25 to-accent-cream relative overflow-hidden">
                <div className="absolute inset-0 bg-heritage-gradient opacity-20"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-4xl">🌶️</span>
                </div>
                <div className="absolute top-4 right-4 bg-accent-gold text-heritage-brown px-3 py-1 text-sm font-semibold">
                  ORGANIC
                </div>
              </div>
              <div className="p-8">
                <h3 className="text-2xl font-serif font-bold mb-3 text-heritage-brown">Authentic Indian Spices</h3>
                <p className="text-heritage-brown opacity-70 mb-6 leading-relaxed">
                  Premium turmeric, cardamom, black pepper, cinnamon from certified organic UP farms
                </p>
                <div className="border-t border-accent-gold pt-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-xl font-bold text-heritage-burgundy">₹180 - ₹1,200/kg</p>
                      <p className="text-sm text-heritage-brown opacity-60">MOQ: 100 kg</p>
                    </div>
                    <div className="text-accent-gold text-2xl">✦</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Vegetables */}
            <div className="bg-white shadow-luxury hover:shadow-luxury-lg transition-all duration-500 transform hover:-translate-y-2 group">
              <div className="h-64 bg-gradient-to-br from-green-50 via-emerald-25 to-accent-cream relative overflow-hidden">
                <div className="absolute inset-0 bg-heritage-gradient opacity-20"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-4xl">🥬</span>
                </div>
                <div className="absolute top-4 right-4 bg-accent-gold text-heritage-brown px-3 py-1 text-sm font-semibold">
                  FRESH
                </div>
              </div>
              <div className="p-8">
                <h3 className="text-2xl font-serif font-bold mb-3 text-heritage-brown">Fresh Vegetables</h3>
                <p className="text-heritage-brown opacity-70 mb-6 leading-relaxed">
                  Export-quality onions, potatoes, tomatoes with cold chain logistics from UP farms
                </p>
                <div className="border-t border-accent-gold pt-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-xl font-bold text-heritage-burgundy">₹15 - ₹80/kg</p>
                      <p className="text-sm text-heritage-brown opacity-60">MOQ: 1000 kg</p>
                    </div>
                    <div className="text-accent-gold text-2xl">✦</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Grains */}
            <div className="bg-white shadow-luxury hover:shadow-luxury-lg transition-all duration-500 transform hover:-translate-y-2 group">
              <div className="h-64 bg-gradient-to-br from-amber-50 via-yellow-25 to-accent-cream relative overflow-hidden">
                <div className="absolute inset-0 bg-heritage-gradient opacity-20"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-4xl">🌾</span>
                </div>
                <div className="absolute top-4 right-4 bg-accent-gold text-heritage-brown px-3 py-1 text-sm font-semibold">
                  PREMIUM
                </div>
              </div>
              <div className="p-8">
                <h3 className="text-2xl font-serif font-bold mb-3 text-heritage-brown">Premium Grains (अनाज)</h3>
                <p className="text-heritage-brown opacity-70 mb-6 leading-relaxed">
                  Basmati rice, wheat, pulses, traditional grains from certified UP agricultural regions
                </p>
                <div className="border-t border-accent-gold pt-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-xl font-bold text-heritage-burgundy">₹45 - ₹350/kg</p>
                      <p className="text-sm text-heritage-brown opacity-60">MOQ: 500 kg</p>
                    </div>
                    <div className="text-accent-gold text-2xl">✦</div>
                  </div>
                </div>
              </div>
            </div>

            {/* All Products CTA */}
            <div className="bg-gradient-to-br from-heritage-maroon to-heritage-burgundy text-white shadow-luxury hover:shadow-luxury-lg transition-all duration-500 transform hover:-translate-y-2 group">
              <div className="h-64 bg-gradient-to-br from-accent-gold via-heritage-gold to-heritage-maroon relative overflow-hidden flex items-center justify-center">
                <div className="absolute inset-0 bg-black opacity-20"></div>
                <div className="relative text-center">
                  <span className="text-5xl mb-4 block">🛍️</span>
                  <h3 className="text-2xl font-serif font-bold text-white">View All Products</h3>
                </div>
              </div>
              <div className="p-8">
                <h3 className="text-2xl font-serif font-bold mb-3">Complete Product Catalog</h3>
                <p className="opacity-90 mb-6 leading-relaxed">
                  Explore our comprehensive range of 200+ export products from Varanasi-Kashi
                </p>
                <div className="border-t border-accent-gold pt-4">
                  <button className="w-full bg-accent-gold text-heritage-brown font-bold py-3 rounded hover:bg-accent-gold-light transition-all">
                    Browse All Categories →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sophisticated Why Choose Us */}
      <section className="bg-gradient-to-br from-accent-cream to-accent-cream-light py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-5xl font-serif font-bold text-heritage-brown mb-4">
              Why Choose Kaashirath from Varanasi-Kashi?
            </h2>
            <div className="w-24 h-1 bg-accent-gold mx-auto"></div>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="bg-white p-8 shadow-luxury hover:shadow-gold-lg transition-all duration-300 text-center group">
              <div className="w-16 h-16 bg-heritage-gradient rounded-full flex items-center justify-center mx-auto mb-6 text-white text-2xl group-hover:scale-110 transition-transform duration-300">
                🏛️
              </div>
              <h3 className="text-xl font-serif font-bold mb-4 text-heritage-brown">UP Government Certified</h3>
              <p className="text-heritage-brown opacity-70 leading-relaxed">Uttar Pradesh government endorsement with export subsidies ensuring competitive pricing and quality assurance</p>
            </div>
            
            <div className="bg-white p-8 shadow-luxury hover:shadow-gold-lg transition-all duration-300 text-center group">
              <div className="w-16 h-16 bg-heritage-gradient rounded-full flex items-center justify-center mx-auto mb-6 text-white text-2xl group-hover:scale-110 transition-transform duration-300">
                🕉️
              </div>
              <h3 className="text-xl font-serif font-bold mb-4 text-heritage-brown">Heritage of Kashi</h3>
              <p className="text-heritage-brown opacity-70 leading-relaxed">Products from the sacred city of Varanasi-Kashi with 3000+ years of craftsmanship tradition</p>
            </div>
            
            <div className="bg-white p-8 shadow-luxury hover:shadow-gold-lg transition-all duration-300 text-center group">
              <div className="w-16 h-16 bg-heritage-gradient rounded-full flex items-center justify-center mx-auto mb-6 text-white text-2xl group-hover:scale-110 transition-transform duration-300">
                🌍
              </div>
              <h3 className="text-xl font-serif font-bold mb-4 text-heritage-brown">Global Export Network</h3>
              <p className="text-heritage-brown opacity-70 leading-relaxed">International shipping from Varanasi with cold chain logistics for fresh produce worldwide</p>
            </div>
            
            <div className="bg-white p-8 shadow-luxury hover:shadow-gold-lg transition-all duration-300 text-center group">
              <div className="w-16 h-16 bg-heritage-gradient rounded-full flex items-center justify-center mx-auto mb-6 text-white text-2xl group-hover:scale-110 transition-transform duration-300">
                💰
              </div>
              <h3 className="text-xl font-serif font-bold mb-4 text-heritage-brown">Bulk Order Benefits</h3>
              <p className="text-heritage-brown opacity-70 leading-relaxed">Direct manufacturer pricing with government subsidy advantages for international bulk orders</p>
            </div>
          </div>
        </div>
      </section>

      {/* Elegant Call to Action */}
      <section className="heritage-gradient text-white py-20 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-black opacity-20"></div>
        <div className="relative max-w-5xl mx-auto text-center">
          <h2 className="text-5xl font-serif font-bold mb-6">
            Partner with Heritage Excellence
          </h2>
          <p className="text-xl mb-10 opacity-90 leading-relaxed max-w-3xl mx-auto">
            Join discerning international buyers who trust काशीरथ for authentic Indian textiles with uncompromising quality
          </p>
          <button className="bg-accent-gold hover:bg-accent-gold-light text-heritage-brown px-12 py-5 text-xl font-serif font-bold shadow-gold-lg transition-all duration-300 transform hover:scale-105">
            Initiate Partnership Discussion
          </button>
        </div>
      </section>
    </div>
  )
}
