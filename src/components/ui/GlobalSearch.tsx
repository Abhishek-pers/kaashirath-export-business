'use client'

import { useState, useEffect } from 'react'
import { Search, X } from 'lucide-react'
import Link from 'next/link'

interface SearchResult {
  id: string
  name: string
  category: string
  description: string
  href: string
  type: 'product' | 'category' | 'page'
}

interface GlobalSearchProps {
  isOpen: boolean
  onClose: () => void
}

export default function GlobalSearch({ isOpen, onClose }: GlobalSearchProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [isLoading, setIsLoading] = useState(false)

  // Sample searchable content - in a real app, this would come from an API or database
  const searchableContent: SearchResult[] = [
    // Products
    { id: '1', name: 'Premium Turmeric Powder', category: 'Spices', description: 'High-quality turmeric powder with rich color and aroma', href: '/products/spices', type: 'product' },
    { id: '2', name: 'Fresh Red Onions', category: 'Vegetables', description: 'Export-quality red onions with extended shelf life', href: '/products/vegetables', type: 'product' },
    { id: '3', name: 'Premium Basmati Rice', category: 'Grains', description: 'Aged basmati rice with exceptional aroma and texture', href: '/products/grains', type: 'product' },
    { id: '4', name: 'Traditional Kurta Sets', category: 'Garments', description: 'Premium cotton kurta sets with hand-embroidered designs', href: '/products/garments', type: 'product' },
    { id: '5', name: 'Banarasi Silk Saree', category: 'Handloom', description: 'Authentic Banarasi saree with intricate gold zari work', href: '/products/textiles', type: 'product' },
    { id: '6', name: 'Cotton Block Print Fabric', category: 'Textiles', description: 'Hand-block printed cotton fabric with traditional motifs', href: '/products/textiles', type: 'product' },
    { id: '7', name: 'Cardamom Premium Green', category: 'Spices', description: 'Premium green cardamom with rich aroma and flavor', href: '/products/spices', type: 'product' },
    { id: '8', name: 'Fresh Tomatoes', category: 'Vegetables', description: 'Fresh, firm tomatoes perfect for export markets', href: '/products/vegetables', type: 'product' },
    { id: '9', name: 'Organic Wheat', category: 'Grains', description: 'Organic wheat grains with high protein content', href: '/products/grains', type: 'product' },
    { id: '10', name: 'Designer Ethnic Lehenga', category: 'Garments', description: 'Bridal and festive lehenga sets with intricate embroidery', href: '/products/garments', type: 'product' },
    
    // Categories
    { id: 'cat-1', name: 'Textiles & Handloom', category: 'Category', description: 'Premium fabrics and handwoven products', href: '/products/textiles', type: 'category' },
    { id: 'cat-2', name: 'Garments', category: 'Category', description: 'Ready-to-wear clothing and ethnic wear', href: '/products/garments', type: 'category' },
    { id: 'cat-3', name: 'Spices & Flavours', category: 'Category', description: 'Premium quality spices from Indian farms', href: '/products/spices', type: 'category' },
    { id: 'cat-4', name: 'Fresh Vegetables', category: 'Category', description: 'Fresh produce with cold chain logistics', href: '/products/vegetables', type: 'category' },
    { id: 'cat-5', name: 'Grains & Cereals', category: 'Category', description: 'Traditional Indian grains and cereals', href: '/products/grains', type: 'category' },
    
    // Pages
    { id: 'page-1', name: 'Government Subsidy', category: 'Information', description: 'Learn about government subsidies for exports', href: '/government-subsidy', type: 'page' },
    { id: 'page-2', name: 'Contact Us', category: 'Support', description: 'Get in touch with our export team', href: '/contact', type: 'page' },
    { id: 'page-3', name: 'About Us', category: 'Company', description: 'Learn about Kaashirath Enterprises', href: '/about', type: 'page' },
    { id: 'page-4', name: 'FAQ', category: 'Support', description: 'Frequently asked questions about our services', href: '/faq', type: 'page' }
  ]

  useEffect(() => {
    if (!searchTerm.trim()) {
      setResults([])
      return
    }

    setIsLoading(true)
    // Simulate API call delay
    const searchTimeout = setTimeout(() => {
      const filtered = searchableContent.filter(item =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.category.toLowerCase().includes(searchTerm.toLowerCase())
      ).slice(0, 8) // Limit to 8 results

      setResults(filtered)
      setIsLoading(false)
    }, 200)

    return () => clearTimeout(searchTimeout)
  }, [searchTerm])

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
      
      // Add ESC key listener
      const handleEsc = (e: KeyboardEvent) => {
        if (e.key === 'Escape') {
          onClose()
        }
      }
      document.addEventListener('keydown', handleEsc)
      
      return () => {
        document.removeEventListener('keydown', handleEsc)
      }
    } else {
      document.body.style.overflow = 'unset'
      setSearchTerm('')
      setResults([])
    }

    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'product': return '🛍️'
      case 'category': return '📂'
      case 'page': return '📄'
      default: return '🔍'
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-start justify-center pt-20">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl mx-4 max-h-[80vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center p-4 border-b border-gray-200">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search products, categories, or pages..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-600 focus:border-transparent transition-all"
              autoFocus
            />
          </div>
          <button
            onClick={onClose}
            className="ml-3 p-2 text-gray-400 hover:text-gray-600 rounded-full hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Results */}
        <div className="max-h-96 overflow-y-auto">
          {isLoading ? (
            <div className="p-8 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
              <p className="text-gray-500 mt-2">Searching...</p>
            </div>
          ) : results.length > 0 ? (
            <div className="py-2">
              {results.map((result) => (
                <Link
                  key={result.id}
                  href={result.href}
                  onClick={onClose}
                  className="block px-4 py-3 hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-b-0"
                >
                  <div className="flex items-start space-x-3">
                    <span className="text-xl">{getTypeIcon(result.type)}</span>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-gray-900 truncate">{result.name}</h3>
                      <p className="text-sm text-gray-600 line-clamp-2">{result.description}</p>
                      <div className="flex items-center mt-1 space-x-2">
                        <span className="text-xs px-2 py-1 bg-heritage-burgundy text-white rounded-full">
                          {result.category}
                        </span>
                        <span className="text-xs text-gray-400 capitalize">{result.type}</span>
                      </div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : searchTerm ? (
            <div className="p-8 text-center">
              <p className="text-gray-500 mb-2">No results found for "{searchTerm}"</p>
              <p className="text-sm text-gray-400">Try different keywords or browse our categories</p>
            </div>
          ) : (
            <div className="p-8 text-center">
              <Search className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 mb-2">Start typing to search</p>
              <p className="text-sm text-gray-400">Find products, categories, or pages</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-3 bg-gray-50 border-t border-gray-200">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>Press ESC to close</span>
            <div className="flex items-center space-x-4">
              <span>🛍️ Products</span>
              <span>📂 Categories</span>
              <span>📄 Pages</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
