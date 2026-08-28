import Link from 'next/link'
import { Facebook, Instagram, Linkedin, Mail, MapPin, Phone } from 'lucide-react'
import Logo from '../ui/Logo'

const Footer = () => {
  return (
    <footer className="bg-secondary-900 text-white">
      <div className="container-max section-padding">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Company Info */}
          <div className="space-y-6">
            <Logo size="medium" showText={true} variant="light" />
            <div className="space-y-3">
              <p className="text-accent-gold font-serif italic">
                "From Sacred Varanasi-Kashi to Global Markets — We Export Excellence."
              </p>
              <p className="text-gray-300 leading-relaxed">
                Premier Export Company from Heritage City of Varanasi, Uttar Pradesh
              </p>
              <p className="text-gray-300 leading-relaxed text-sm">
                <strong>Kaashirath Enterprises</strong> – Government-certified export company from Varanasi-Kashi, UP. 
                Specializing in premium textiles, authentic spices, fresh vegetables, quality grains, and heritage garments 
                with UP government subsidy benefits for competitive international pricing.
              </p>
            </div>
            <div className="flex space-x-4">
              <a href="https://facebook.com/kaashirathenterprises" target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-primary-600 hover:bg-accent-orange flex items-center justify-center transition-colors shadow-sharp hover:shadow-sharp-lg">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="https://instagram.com/kaashirathenterprises" target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-primary-600 hover:bg-accent-orange flex items-center justify-center transition-colors shadow-sharp hover:shadow-sharp-lg">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="https://linkedin.com/company/kaashirathenterprises" target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-primary-600 hover:bg-accent-orange flex items-center justify-center transition-colors shadow-sharp hover:shadow-sharp-lg">
                <Linkedin className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Quick Links</h3>
            <ul className="space-y-2">
              <li><Link href="/" className="text-gray-300 hover:text-heritage-gold transition-colors">Home</Link></li>
              <li><Link href="/about" className="text-gray-300 hover:text-heritage-gold transition-colors">About Us</Link></li>
              <li><Link href="/products" className="text-gray-300 hover:text-heritage-gold transition-colors">Products</Link></li>
              <li><Link href="/government-subsidy" className="text-gray-300 hover:text-heritage-gold transition-colors">Government Subsidy</Link></li>
              <li><Link href="/contact" className="text-gray-300 hover:text-heritage-gold transition-colors">Contact Us</Link></li>
              <li><Link href="/faq" className="text-gray-300 hover:text-heritage-gold transition-colors">FAQ</Link></li>
            </ul>
          </div>

          {/* Products */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Our Products</h3>
            <ul className="space-y-2">
              <li><Link href="/products/textiles" className="text-gray-300 hover:text-heritage-gold transition-colors">Textiles</Link></li>
              <li><Link href="/products/garments" className="text-gray-300 hover:text-heritage-gold transition-colors">Garments</Link></li>
              <li><Link href="/products/handloom" className="text-gray-300 hover:text-heritage-gold transition-colors">Handloom</Link></li>
              <li><span className="text-gray-300">Banarasi Sarees</span></li>
              <li><span className="text-gray-300">Cotton Fabrics</span></li>
              <li><span className="text-gray-300">Silk Products</span></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="space-y-6">
            <h3 className="text-lg font-bold border-b border-primary-600 pb-2">Contact Info</h3>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-accent-orange flex items-center justify-center mt-1 shadow-sharp">
                  <MapPin className="w-4 h-4 text-white" />
                </div>
                <span className="text-gray-300">Varanasi-Kashi, Uttar Pradesh, India</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 bg-accent-orange flex items-center justify-center shadow-sharp">
                  <Phone className="w-4 h-4 text-white" />
                </div>
                <span className="text-gray-300">+91-9811130661</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-6 h-6 bg-accent-orange flex items-center justify-center shadow-sharp">
                  <Mail className="w-4 h-4 text-white" />
                </div>
                <span className="text-gray-300">kaashirathenterprises@gmail.com</span>
              </div>
            </div>
            <div className="card-sharp bg-secondary-800 p-4 border-l-4 border-primary-600">
              <h4 className="font-bold text-primary-400 mb-2">Export Business Hours</h4>
              <p className="text-sm text-gray-300">Mon - Fri: 9:00 AM - 6:00 PM IST</p>
              <p className="text-sm text-gray-300">Sat: 9:00 AM - 4:00 PM IST</p>
              <p className="text-sm text-gray-300">24/7 Export Inquiries Online</p>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-12 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <p className="text-gray-400 text-sm">
              © 2024 Kaashirath Enterprises - Export Company from Varanasi-Kashi, UP. All rights reserved.
            </p>
            <div className="flex space-x-6 text-sm">
              <Link href="/privacy" className="text-gray-400 hover:text-heritage-gold transition-colors">Privacy Policy</Link>
              <Link href="/terms" className="text-gray-400 hover:text-heritage-gold transition-colors">Terms of Service</Link>
              <Link href="/shipping" className="text-gray-400 hover:text-heritage-gold transition-colors">Export Shipping Policy</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer
