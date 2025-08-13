import { Award, Globe, Heart, Shield, Target, Users } from 'lucide-react'
import { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'About Kaashirath Enterprises - Leading Export Company from Varanasi-Kashi, UP | Government Certified',
  description: 'Learn about Kaashirath Enterprises, premier export company from Varanasi-Kashi, Uttar Pradesh. Government-certified exporter of textiles, spices, vegetables, grains with 15+ years experience. International quality standards, bulk orders.',
  keywords: 'about Kaashirath Enterprises, export company Varanasi history, Kashi textile manufacturer, UP government certified exporter, Varanasi business profile, export import company UP, international quality standards, bulk export experience',
  openGraph: {
    title: 'About Kaashirath Enterprises - Export Company from Varanasi-Kashi',
    description: 'Premier export company from the heritage city of Varanasi-Kashi with government certification and international quality standards',
    url: 'https://kaashirath.com/about',
  },
}

export default function AboutPage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-primary-600 to-primary-700 text-white section-padding">
        <div className="container-max">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6 font-serif">
              Kaashirath Enterprises – From Sacred Varanasi-Kashi to Global Markets
            </h1>
            <div className="w-20 h-1 bg-heritage-gold rounded-full mx-auto mb-6"></div>
            <p className="text-xl text-primary-100 leading-relaxed">
              Premier export company from the heritage city of Varanasi-Kashi, Uttar Pradesh - Bridging 3000 years of tradition with modern global commerce
            </p>
          </div>
        </div>
      </section>

      {/* Main Story */}
      <section className="section-padding bg-white">
        <div className="container-max">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h2 className="text-3xl font-bold text-gray-900 font-serif">Our Journey from Varanasi-Kashi</h2>
              
              <div className="space-y-4 text-gray-700 leading-relaxed">
                <p>
                  <strong>Kaashirath Enterprises</strong> is a government-certified export company proudly based in 
                  <em>Varanasi-Kashi, Uttar Pradesh</em> - the spiritual and cultural heart of India. We specialize 
                  in exporting premium <strong>textiles, handloom products, authentic Indian spices, fresh vegetables, 
                  quality grains, and traditional garments</strong> to international markets worldwide.
                </p>
                
                <p>
                  Located in the sacred city where the Ganga flows and craftsmanship has flourished for over 3000 years, 
                  we leverage the rich heritage of Varanasi-Kashi combined with modern business practices. Our unique 
                  position in UP's textile and agricultural belt gives us direct access to the finest products, from 
                  legendary <em>Banarasi sarees</em> to organic spices and fresh produce.
                </p>
                
                <p>
                  With <strong>UP government certification and export subsidies</strong>, we offer international 
                  buyers competitive pricing that is often 20-30% lower than traditional suppliers while maintaining 
                  the highest quality standards. Our mission connects global buyers with authentic, sustainable products 
                  from skilled artisans and certified farms across Uttar Pradesh.
                </p>
              </div>
            </div>

            <div className="relative">
              <div className="aspect-square bg-gradient-to-br from-primary-100 to-primary-200 rounded-2xl overflow-hidden">
                <div className="w-full h-full flex items-center justify-center p-8">
                  <div className="text-center">
                    <div className="w-32 h-32 heritage-gradient rounded-full flex items-center justify-center mx-auto mb-4">
                      <span className="text-4xl font-bold text-white">UP</span>
                    </div>
                    <h3 className="text-2xl font-semibold text-gray-800 mb-2">Heritage & Innovation</h3>
                    <p className="text-gray-600">Traditional crafts meet modern export standards</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="section-padding bg-gray-50">
        <div className="container-max">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 font-serif">
              Our Values
            </h2>
            <div className="w-20 h-1 heritage-gradient rounded-full mx-auto mb-4"></div>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              The principles that guide everything we do
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-xl shadow-lg text-center">
              <div className="w-16 h-16 heritage-gradient rounded-full flex items-center justify-center mx-auto mb-4">
                <Heart className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Authenticity</h3>
              <p className="text-gray-600">
                Every product represents genuine Indian craftsmanship and traditional techniques, 
                preserving our cultural heritage.
              </p>
            </div>

            <div className="bg-white p-8 rounded-xl shadow-lg text-center">
              <div className="w-16 h-16 heritage-gradient rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Quality</h3>
              <p className="text-gray-600">
                Rigorous quality control and government certification ensure every product 
                meets international standards.
              </p>
            </div>

            <div className="bg-white p-8 rounded-xl shadow-lg text-center">
              <div className="w-16 h-16 heritage-gradient rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Community</h3>
              <p className="text-gray-600">
                Supporting local artisans and their families by providing fair employment 
                and preserving traditional skills.
              </p>
            </div>

            <div className="bg-white p-8 rounded-xl shadow-lg text-center">
              <div className="w-16 h-16 heritage-gradient rounded-full flex items-center justify-center mx-auto mb-4">
                <Globe className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Global Reach</h3>
              <p className="text-gray-600">
                Connecting Indian heritage with international markets through reliable 
                worldwide shipping and service.
              </p>
            </div>

            <div className="bg-white p-8 rounded-xl shadow-lg text-center">
              <div className="w-16 h-16 heritage-gradient rounded-full flex items-center justify-center mx-auto mb-4">
                <Target className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Innovation</h3>
              <p className="text-gray-600">
                Combining traditional methods with modern technology and business practices 
                for optimal results.
              </p>
            </div>

            <div className="bg-white p-8 rounded-xl shadow-lg text-center">
              <div className="w-16 h-16 heritage-gradient rounded-full flex items-center justify-center mx-auto mb-4">
                <Award className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Excellence</h3>
              <p className="text-gray-600">
                Striving for excellence in every aspect of our business, from product quality 
                to customer service.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Government Support Section */}
      <section className="section-padding bg-white">
        <div className="container-max">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="order-2 lg:order-1">
              <div className="aspect-video bg-gradient-to-br from-primary-100 to-primary-200 rounded-2xl flex items-center justify-center">
                <div className="text-center p-8">
                  <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-4">
                    <Award className="w-12 h-12 text-primary-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-800 mb-2">Government Certified</h3>
                  <p className="text-gray-600">Official export license and quality certifications</p>
                </div>
              </div>
            </div>

            <div className="order-1 lg:order-2 space-y-6">
              <h2 className="text-3xl font-bold text-gray-900 font-serif">
                Government Support & Certification
              </h2>
              
              <div className="space-y-4 text-gray-700 leading-relaxed">
                <p>
                  Our company operates under the full support of the Uttar Pradesh government's 
                  textile and handloom promotion schemes. This includes access to subsidized 
                  raw materials, quality certification programs, and export promotion benefits.
                </p>
                
                <p>
                  We hold all necessary export licenses and our facilities are regularly 
                  inspected to maintain compliance with international quality standards. 
                  This government backing provides our customers with additional assurance 
                  of product quality and business reliability.
                </p>
                
                <p>
                  The subsidy benefits we receive are passed on to our customers, making 
                  our products highly competitive in the global market while maintaining 
                  the highest standards of quality and authenticity.
                </p>
              </div>

              <div className="bg-primary-50 p-6 rounded-lg">
                <h4 className="font-semibold text-primary-800 mb-2">Key Certifications:</h4>
                <ul className="text-primary-700 space-y-1">
                  <li>• Export-Import License (IEC)</li>
                  <li>• Government of India Export Certification</li>
                  <li>• UP Handloom & Textile Board Registration</li>
                  <li>• ISO Quality Management Certification</li>
                  <li>• Fair Trade Compliance Certificate</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section-padding bg-gradient-to-r from-primary-600 to-primary-700 text-white">
        <div className="container-max text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6 font-serif">
            Partner With Us Today
          </h2>
          <p className="text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
            Experience the perfect blend of traditional Indian craftsmanship and modern business excellence
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="/contact" className="bg-white text-primary-600 hover:bg-primary-50 font-semibold py-3 px-8 rounded-lg transition-colors">
              Contact Us
            </a>
            <a href="/products" className="border-2 border-white text-white hover:bg-white hover:text-primary-600 font-semibold py-3 px-8 rounded-lg transition-colors">
              View Products
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
