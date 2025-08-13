import { Eye, ShoppingCart, Package } from 'lucide-react'

export default function TextilesPage() {
  const textileProducts = [
    {
      id: 1,
      name: 'Cotton Plain Fabric',
      description: 'Premium quality cotton fabric, suitable for garments and home textiles',
      price: '$6/meter',
      moq: '100 meters',
      colors: ['White', 'Cream', 'Light Blue', 'Pink'],
      weight: '150 GSM',
      width: '58 inches',
      composition: '100% Cotton'
    },
    {
      id: 2,
      name: 'Cotton Printed Fabric',
      description: 'Hand-block printed cotton fabric with traditional Indian motifs',
      price: '$8/meter',
      moq: '100 meters',
      colors: ['Multi-color prints', 'Blue & White', 'Red & Gold'],
      weight: '140 GSM',
      width: '44 inches',
      composition: '100% Cotton'
    },
    {
      id: 3,
      name: 'Cotton Dyed Fabric',
      description: 'Vibrant dyed cotton fabric with colorfast properties',
      price: '$7/meter',
      moq: '150 meters',
      colors: ['Red', 'Blue', 'Green', 'Yellow', 'Purple'],
      weight: '160 GSM',
      width: '58 inches',
      composition: '100% Cotton'
    },
    {
      id: 4,
      name: 'Pure Silk Fabric',
      description: 'Luxurious pure silk fabric with natural sheen and drape',
      price: '$25/meter',
      moq: '50 meters',
      colors: ['Ivory', 'Gold', 'Deep Red', 'Royal Blue'],
      weight: '80 GSM',
      width: '44 inches',
      composition: '100% Pure Silk'
    },
    {
      id: 5,
      name: 'Silk Blend Fabric',
      description: 'Premium silk blend fabric combining silk elegance with durability',
      price: '$18/meter',
      moq: '75 meters',
      colors: ['Champagne', 'Rose Gold', 'Emerald', 'Navy'],
      weight: '120 GSM',
      width: '58 inches',
      composition: '70% Silk, 30% Cotton'
    },
    {
      id: 6,
      name: 'Chiffon Fabric',
      description: 'Lightweight, sheer chiffon fabric perfect for elegant draping',
      price: '$12/meter',
      moq: '100 meters',
      colors: ['Pastel Pink', 'Mint Green', 'Lavender', 'Coral'],
      weight: '60 GSM',
      width: '44 inches',
      composition: '100% Polyester'
    },
    {
      id: 7,
      name: 'Georgette Fabric',
      description: 'Flowing georgette fabric with beautiful texture and fall',
      price: '$14/meter',
      moq: '80 meters',
      colors: ['Peach', 'Sky Blue', 'Cream', 'Black'],
      weight: '80 GSM',
      width: '44 inches',
      composition: '100% Polyester'
    },
    {
      id: 8,
      name: 'Polyester Blend Fabric',
      description: 'Durable polyester blend fabric suitable for various applications',
      price: '$5/meter',
      moq: '200 meters',
      colors: ['White', 'Black', 'Gray', 'Beige'],
      weight: '180 GSM',
      width: '60 inches',
      composition: '65% Polyester, 35% Cotton'
    }
  ]

  const ProductCard = ({ product }: { product: typeof textileProducts[0] }) => (
    <div className="bg-white rounded-lg shadow-lg overflow-hidden group hover:shadow-xl transition-all duration-300">
      <div className="relative overflow-hidden">
        <div className="aspect-[4/3] bg-gradient-to-br from-primary-100 to-primary-200 flex items-center justify-center">
          <div className="text-center p-6">
            <div className="w-16 h-16 heritage-gradient rounded-full flex items-center justify-center mx-auto mb-3">
              <Package className="w-8 h-8 text-white" />
            </div>
            <p className="text-sm text-gray-600">Textile Fabric</p>
          </div>
        </div>
        
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
          <div className="flex space-x-3">
            <button className="bg-white/90 hover:bg-white text-gray-800 p-2 rounded-full transition-colors">
              <Eye className="w-5 h-5" />
            </button>
            <button className="bg-white/90 hover:bg-white text-gray-800 p-2 rounded-full transition-colors">
              <ShoppingCart className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="absolute top-4 left-4">
          <span className="bg-heritage-gold text-white text-xs font-semibold px-2 py-1 rounded-full">
            Textiles
          </span>
        </div>
      </div>

      <div className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">{product.name}</h3>
        <p className="text-gray-600 text-sm mb-4 line-clamp-2">{product.description}</p>
        
        <div className="space-y-3 mb-4">
          <div className="flex justify-between items-center">
            <span className="text-lg font-bold text-primary-600">{product.price}</span>
            <span className="text-sm text-gray-500">MOQ: {product.moq}</span>
          </div>
          
          <div className="text-sm space-y-1">
            <div className="flex justify-between">
              <span className="text-gray-600">Width:</span>
              <span className="font-medium">{product.width}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Weight:</span>
              <span className="font-medium">{product.weight}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Composition:</span>
              <span className="font-medium text-xs">{product.composition}</span>
            </div>
          </div>
          
          <div>
            <span className="text-xs text-gray-600 block mb-1">Available Colors:</span>
            <div className="flex flex-wrap gap-1">
              {product.colors.slice(0, 3).map((color, idx) => (
                <span key={idx} className="text-xs bg-gray-100 px-2 py-1 rounded">
                  {color}
                </span>
              ))}
              {product.colors.length > 3 && (
                <span className="text-xs text-gray-500">+{product.colors.length - 3} more</span>
              )}
            </div>
          </div>
        </div>
        
        <button className="w-full btn-primary text-sm py-2">
          Get Quote
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-primary-600 to-primary-700 text-white section-padding">
        <div className="container-max">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-6 font-serif">
              Textiles
            </h1>
            <div className="w-20 h-1 bg-heritage-gold rounded-full mx-auto mb-6"></div>
            <p className="text-xl text-primary-100 leading-relaxed">
              Premium cotton, silk, chiffon, georgette, and blended fabrics for all your textile needs
            </p>
          </div>
        </div>
      </section>

      {/* Category Overview */}
      <section className="section-padding bg-white">
        <div className="container-max">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-16">
            <div className="space-y-6">
              <h2 className="text-3xl font-bold text-gray-900 font-serif">Premium Textile Fabrics</h2>
              
              <p className="text-lg text-gray-700 leading-relaxed">
                Our textile collection features premium fabrics sourced and manufactured in Uttar Pradesh, 
                known for its rich textile heritage. From pure cotton to luxurious silk blends, 
                we offer a comprehensive range of fabrics suitable for garment manufacturing, 
                home textiles, and various other applications.
              </p>

              <div className="grid grid-cols-2 gap-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary-600 mb-1">150+</div>
                  <div className="text-gray-600 text-sm">Fabric Varieties</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary-600 mb-1">25+</div>
                  <div className="text-gray-600 text-sm">Color Options</div>
                </div>
              </div>
            </div>

            <div className="aspect-square bg-gradient-to-br from-primary-100 to-primary-200 rounded-2xl flex items-center justify-center">
              <div className="text-center p-8">
                <div className="w-24 h-24 heritage-gradient rounded-full flex items-center justify-center mx-auto mb-4">
                  <Package className="w-12 h-12 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">Quality Textiles</h3>
                <p className="text-gray-600">Government certified fabrics</p>
              </div>
            </div>
          </div>

          {/* Categories */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-6 rounded-lg text-center">
              <h3 className="font-semibold text-gray-900 mb-2">Cotton Fabrics</h3>
              <p className="text-sm text-gray-600">Plain, Printed, Dyed varieties</p>
            </div>
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-6 rounded-lg text-center">
              <h3 className="font-semibold text-gray-900 mb-2">Silk Fabrics</h3>
              <p className="text-sm text-gray-600">Pure & Blended silk options</p>
            </div>
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-6 rounded-lg text-center">
              <h3 className="font-semibold text-gray-900 mb-2">Chiffon & Georgette</h3>
              <p className="text-sm text-gray-600">Lightweight flowing fabrics</p>
            </div>
            <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-6 rounded-lg text-center">
              <h3 className="font-semibold text-gray-900 mb-2">Blended Fabrics</h3>
              <p className="text-sm text-gray-600">Polyester & cotton blends</p>
            </div>
          </div>
        </div>
      </section>

      {/* Products Grid */}
      <section className="section-padding bg-gray-50">
        <div className="container-max">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4 font-serif">
              Our Textile Collection
            </h2>
            <div className="w-20 h-1 heritage-gradient rounded-full mx-auto mb-4"></div>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Browse our extensive collection of premium fabrics
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {textileProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Specifications & Features */}
      <section className="section-padding bg-white">
        <div className="container-max">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4 font-serif">
              Why Choose Our Textiles?
            </h2>
            <div className="w-20 h-1 heritage-gradient rounded-full mx-auto"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 heritage-gradient rounded-xl flex items-center justify-center mx-auto mb-4">
                <Package className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Premium Quality</h3>
              <p className="text-gray-600">
                All fabrics undergo strict quality control and are certified for international standards
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 heritage-gradient rounded-xl flex items-center justify-center mx-auto mb-4">
                <Package className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Competitive Pricing</h3>
              <p className="text-gray-600">
                Government subsidy benefits enable us to offer premium fabrics at competitive prices
              </p>
            </div>

            <div className="text-center">
              <div className="w-16 h-16 heritage-gradient rounded-xl flex items-center justify-center mx-auto mb-4">
                <Package className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">Custom Orders</h3>
              <p className="text-gray-600">
                We can customize colors, prints, and specifications according to your requirements
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section-padding bg-gradient-to-r from-primary-600 to-primary-700 text-white">
        <div className="container-max text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6 font-serif">
            Ready to Order Textiles?
          </h2>
          <p className="text-xl text-primary-100 mb-8 max-w-2xl mx-auto">
            Contact us for custom quotes, fabric samples, or bulk orders. 
            Our textile experts are ready to help you find the perfect fabrics.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="/contact" className="bg-white text-primary-600 hover:bg-primary-50 font-semibold py-3 px-8 rounded-lg transition-colors">
              Request Quote
            </a>
            <a href="/products" className="border-2 border-white text-white hover:bg-white hover:text-primary-600 font-semibold py-3 px-8 rounded-lg transition-colors">
              Browse All Products
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
