import { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Export Blog - Varanasi Export Guide | Textile, Spices, Vegetables Export from UP | Kaashirath',
  description: 'Expert insights on exporting from Varanasi-Kashi, UP. Learn about textile export, spice export, vegetable export, government subsidies, international trade from Uttar Pradesh. Industry guides and market trends.',
  keywords: 'export blog Varanasi, textile export guide UP, spice export tips India, vegetable export guide, Banarasi saree export, UP government export subsidies, international trade blog, export market trends, Kashi export business',
  openGraph: {
    title: 'Export Blog - Varanasi Export Guide | Kaashirath Enterprises',
    description: 'Expert insights and guides on exporting premium products from Varanasi-Kashi, Uttar Pradesh',
    url: 'https://kaashirath.com/blog',
  },
}

const blogPosts = [
  {
    id: 1,
    title: 'Complete Guide to Exporting Banarasi Sarees from Varanasi',
    excerpt: 'Learn the insider secrets of exporting authentic Banarasi sarees from Varanasi-Kashi. Government procedures, quality standards, and market insights.',
    date: '2024-12-15',
    category: 'Textiles Export',
    readTime: '8 min read',
    slug: 'banarasi-saree-export-guide-varanasi',
    keywords: 'Banarasi saree export, Varanasi textile export, handloom export guide'
  },
  {
    id: 2,
    title: 'UP Government Export Subsidies: Complete Benefits Guide 2024',
    excerpt: 'Comprehensive guide to Uttar Pradesh government export subsidies, incentives, and how to leverage them for competitive international pricing.',
    date: '2024-12-14',
    category: 'Government Policies',
    readTime: '12 min read',
    slug: 'up-government-export-subsidies-2024',
    keywords: 'UP export subsidies, government export incentives, export benefits Uttar Pradesh'
  },
  {
    id: 3,
    title: 'Indian Spice Export Market Trends: Varanasi to Global Markets',
    excerpt: 'Market analysis of Indian spice exports from UP. Demand trends, pricing strategies, and quality standards for international spice trade.',
    date: '2024-12-13',
    category: 'Spices Export',
    readTime: '10 min read',
    slug: 'indian-spice-export-market-trends-2024',
    keywords: 'Indian spice export, spice market trends, turmeric export, cardamom export'
  },
  {
    id: 4,
    title: 'Fresh Vegetable Export from UP: Cold Chain & Quality Standards',
    excerpt: 'Essential guide to exporting fresh vegetables from Uttar Pradesh. Cold chain logistics, packaging standards, and international quality requirements.',
    date: '2024-12-12',
    category: 'Vegetables Export',
    readTime: '9 min read',
    slug: 'fresh-vegetable-export-up-cold-chain-guide',
    keywords: 'vegetable export India, fresh produce export, cold chain logistics, onion export'
  },
  {
    id: 5,
    title: 'Basmati Rice Export Business: From UP Fields to Global Plates',
    excerpt: 'Complete business guide to exporting premium Basmati rice from Uttar Pradesh. Market analysis, quality grading, and export procedures.',
    date: '2024-12-11',
    category: 'Grains Export',
    readTime: '11 min read',
    slug: 'basmati-rice-export-business-guide-up',
    keywords: 'Basmati rice export, premium rice export, grain export business, rice quality standards'
  },
  {
    id: 6,
    title: 'Traditional Handloom Export: Preserving Heritage Through Commerce',
    excerpt: 'How handloom exports from Varanasi-Kashi support artisan communities while meeting international fashion demands. Heritage meets modern commerce.',
    date: '2024-12-10',
    category: 'Handloom Export',
    readTime: '7 min read',
    slug: 'handloom-export-heritage-commerce-varanasi',
    keywords: 'handloom export, traditional textile export, artisan products export, heritage crafts'
  }
]

export default function BlogPage() {
  return (
    <div className="min-h-screen bg-accent-cream-light">
      {/* SEO-Rich Header */}
      <section className="heritage-gradient text-white py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-black opacity-20"></div>
        <div className="relative max-w-7xl mx-auto px-6 text-center">
          <h1 className="text-5xl md:text-6xl font-serif font-bold mb-6">
            Export Insights from Varanasi-Kashi
          </h1>
          <div className="w-32 h-1 bg-accent-gold mx-auto mb-8"></div>
          <p className="text-xl md:text-2xl max-w-4xl mx-auto leading-relaxed opacity-90">
            Expert guides on exporting textiles, spices, vegetables, and grains from Uttar Pradesh to global markets
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4 text-sm">
            <span className="bg-accent-gold text-heritage-brown px-4 py-2 rounded-full font-semibold">
              Government Subsidies Guide
            </span>
            <span className="bg-white bg-opacity-20 text-white px-4 py-2 rounded-full">
              Market Trends 2024
            </span>
            <span className="bg-white bg-opacity-20 text-white px-4 py-2 rounded-full">
              Export Procedures
            </span>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="py-16 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-serif font-bold text-heritage-brown mb-4">
              Export Categories from Uttar Pradesh
            </h2>
            <div className="w-24 h-1 bg-accent-gold mx-auto"></div>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {['Textiles Export', 'Spices Export', 'Vegetables Export', 'Grains Export', 'Government Policies', 'Handloom Export'].map((category) => (
              <div key={category} className="bg-gradient-to-br from-heritage-maroon to-heritage-burgundy text-white p-6 rounded-lg shadow-luxury hover:shadow-luxury-lg transition-all duration-300">
                <h3 className="text-xl font-bold mb-2">{category}</h3>
                <p className="opacity-90 text-sm">Expert insights and practical guides</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Blog Posts Grid */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-serif font-bold text-heritage-brown mb-4">
              Latest Export Guides & Market Insights
            </h2>
            <div className="w-24 h-1 bg-accent-gold mx-auto mb-6"></div>
            <p className="text-xl text-heritage-brown opacity-80 max-w-3xl mx-auto">
              Stay updated with the latest trends, regulations, and opportunities in international trade from Varanasi-Kashi
            </p>
          </div>
          
          <div className="grid lg:grid-cols-2 gap-8">
            {blogPosts.map((post) => (
              <article key={post.id} className="bg-white shadow-luxury hover:shadow-luxury-lg transition-all duration-300 rounded-lg overflow-hidden">
                <div className="p-8">
                  <div className="flex items-center gap-4 mb-4">
                    <span className="bg-heritage-burgundy text-white px-3 py-1 text-sm font-semibold rounded-full">
                      {post.category}
                    </span>
                    <span className="text-heritage-brown opacity-60 text-sm">{post.readTime}</span>
                  </div>
                  
                  <h3 className="text-2xl font-serif font-bold text-heritage-brown mb-4 leading-tight">
                    {post.title}
                  </h3>
                  
                  <p className="text-heritage-brown opacity-80 leading-relaxed mb-6">
                    {post.excerpt}
                  </p>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-heritage-brown opacity-60 text-sm">
                      {new Date(post.date).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}
                    </span>
                    <Link 
                      href={`/blog/${post.slug}`}
                      className="bg-accent-gold text-heritage-brown px-6 py-2 font-semibold rounded hover:bg-accent-gold-light transition-all"
                    >
                      Read Guide →
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SEO Content Section */}
      <section className="bg-white py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16">
            <div>
              <h2 className="text-3xl font-serif font-bold text-heritage-brown mb-6">
                Why Export from Varanasi-Kashi, Uttar Pradesh?
              </h2>
              <div className="space-y-4 text-heritage-brown opacity-80 leading-relaxed">
                <p>
                  <strong>Varanasi-Kashi</strong> stands as India's premier export hub for traditional products. 
                  Located in the heart of Uttar Pradesh's industrial and agricultural belt, the city offers 
                  unparalleled access to authentic handloom textiles, premium spices, fresh vegetables, 
                  and quality grains.
                </p>
                <p>
                  The <em>Government of Uttar Pradesh</em> provides substantial export subsidies and incentives, 
                  making products from this region highly competitive in international markets. Combined with 
                  3000+ years of craftsmanship tradition, modern logistics infrastructure, and strategic 
                  location, Varanasi-Kashi is the ideal choice for global sourcing.
                </p>
              </div>
            </div>
            
            <div>
              <h2 className="text-3xl font-serif font-bold text-heritage-brown mb-6">
                Government Export Support & Subsidies
              </h2>
              <div className="space-y-4 text-heritage-brown opacity-80 leading-relaxed">
                <p>
                  The <strong>UP Export Promotion Policy</strong> offers comprehensive support including 
                  financial incentives, quality certification assistance, logistics support, and 
                  international market development programs. These benefits translate to 20-30% 
                  cost savings for international buyers.
                </p>
                <p>
                  Our blog provides detailed guides on leveraging these government benefits, 
                  navigating export procedures, understanding quality standards, and tapping 
                  into emerging international markets for Indian products.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="heritage-gradient text-white py-20 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-black opacity-20"></div>
        <div className="relative max-w-5xl mx-auto text-center">
          <h2 className="text-4xl font-serif font-bold mb-6">
            Ready to Start Exporting from Varanasi-Kashi?
          </h2>
          <p className="text-xl opacity-90 mb-10 max-w-3xl mx-auto">
            Get expert guidance on your export journey. From government procedures to market insights, 
            we're here to support your international trade success.
          </p>
          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <Link 
              href="/contact"
              className="bg-accent-gold text-heritage-brown px-8 py-4 font-serif font-bold text-lg rounded shadow-gold-lg hover:bg-accent-gold-light transition-all"
            >
              Get Export Consultation
            </Link>
            <Link 
              href="/products"
              className="border-2 border-accent-gold text-accent-gold px-8 py-4 font-serif font-bold text-lg rounded hover:bg-accent-gold hover:text-heritage-brown transition-all"
            >
              View Export Products
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
