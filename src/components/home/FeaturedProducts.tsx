import Link from 'next/link'
import { ArrowRight, Eye, ShoppingCart } from 'lucide-react'

const FeaturedProducts = () => {
  const products = [
    {
      id: 1,
      name: 'Banarasi Silk Saree',
      category: 'Handloom',
      price: 'Enquire for Price',
      image: '/api/placeholder/300/400',
      description: 'Authentic handwoven Banarasi saree with intricate gold zari work',
      moq: '10 pieces'
    },
    {
      id: 2,
      name: 'Cotton Printed Fabric',
      category: 'Textiles',
      price: '$12/meter',
      image: '/api/placeholder/300/400',
      description: 'Premium cotton fabric with traditional block prints',
      moq: '100 meters'
    },
    {
      id: 3,
      name: 'Chikankari Kurta Set',
      category: 'Garments',
      price: '$45',
      image: '/api/placeholder/300/400',
      description: 'Elegant chikankari embroidered kurta with matching dupatta',
      moq: '25 pieces'
    },
    {
      id: 4,
      name: 'Handwoven Carpet',
      category: 'Handloom',
      price: 'Enquire for Price',
      image: '/api/placeholder/300/400',
      description: 'Traditional handwoven carpet with geometric patterns',
      moq: '5 pieces'
    },
    {
      id: 5,
      name: 'Silk Blend Fabric',
      category: 'Textiles',
      price: '$25/meter',
      image: '/api/placeholder/300/400',
      description: 'Luxurious silk blend fabric perfect for formal wear',
      moq: '50 meters'
    },
    {
      id: 6,
      name: 'Designer Salwar Suit',
      category: 'Garments',
      price: '$65',
      image: '/api/placeholder/300/400',
      description: 'Contemporary designer salwar suit with modern cuts',
      moq: '20 pieces'
    }
  ]

  const ProductCard = ({ product }: { product: typeof products[0] }) => (
    <div className="card-sharp-lg overflow-hidden group hover:shadow-sharp-xl transform hover:-translate-y-2 transition-all duration-300">
      <div className="relative overflow-hidden">
        <div className="aspect-[3/4] bg-gradient-to-br from-primary-50 to-primary-100 flex items-center justify-center relative">
          <div className="text-center p-6">
            <div className="w-20 h-20 professional-gradient flex items-center justify-center mx-auto mb-4 shadow-sharp">
              <span className="text-2xl font-bold text-white">{product.category.charAt(0)}</span>
            </div>
            <p className="text-sm text-gray-600 font-medium">{product.category}</p>
          </div>
          
          {/* Geometric overlay */}
          <div className="absolute top-0 right-0 w-16 h-16 bg-accent-orange/20 transform rotate-45 translate-x-8 -translate-y-8"></div>
        </div>
        
        <div className="absolute inset-0 bg-primary-900/0 group-hover:bg-primary-900/80 transition-all duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
          <div className="flex space-x-4">
            <button className="bg-white text-primary-600 p-3 shadow-sharp hover:shadow-sharp-lg transition-all transform hover:scale-110">
              <Eye className="w-5 h-5" />
            </button>
            <button className="bg-accent-orange text-white p-3 shadow-sharp hover:shadow-sharp-lg transition-all transform hover:scale-110">
              <ShoppingCart className="w-5 h-5" />
            </button>
          </div>
        </div>
        
        <div className="absolute top-4 left-4">
          <span className="bg-accent-orange text-white text-xs font-bold px-3 py-1 shadow-sharp">
            {product.category.toUpperCase()}
          </span>
        </div>
      </div>
      
      <div className="p-6 bg-white">
        <h3 className="text-lg font-bold text-gray-900 mb-3 group-hover:text-primary-600 transition-colors">
          {product.name}
        </h3>
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">{product.description}</p>
        
        <div className="flex justify-between items-center mb-4 pb-4 border-b border-gray-100">
          <span className="text-xl font-bold text-primary-600">{product.price}</span>
          <span className="text-sm text-gray-500 bg-gray-50 px-2 py-1">MOQ: {product.moq}</span>
        </div>
        
        <button className="w-full btn-primary text-sm py-3 shadow-sharp hover:shadow-sharp-lg transform hover:-translate-y-0.5 transition-all duration-300">
          Get Quote Now
        </button>
      </div>
    </div>
  )

  return (
    <section className="section-padding bg-white">
      <div className="container-max">
        <div className="text-center mb-16">
          <div className="inline-flex items-center px-3 py-1 bg-primary-100 text-primary-700 text-sm font-medium mb-4">
            <span className="w-2 h-2 bg-primary-600 mr-2"></span>
            Featured Products
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 leading-tight">
            Premium Export Collection
          </h2>
          <div className="w-20 h-1 bg-gradient-to-r from-primary-600 to-accent-orange mx-auto mb-6"></div>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Discover our handpicked selection of premium textiles, garments, and handloom products 
            crafted by skilled artisans from Uttar Pradesh
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="text-center">
          <Link 
            href="/products"
            className="btn-primary inline-flex items-center space-x-2 text-lg px-8 py-4"
          >
            <span>View All Products</span>
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </div>
    </section>
  )
}

export default FeaturedProducts
