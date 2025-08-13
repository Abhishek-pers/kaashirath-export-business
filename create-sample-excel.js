const XLSX = require('xlsx');

// Comprehensive sample product data for all categories
const sampleProducts = [
  // TEXTILES
  {
    'Product Name': 'Premium Cotton Saree',
    'Category': 'textiles',
    'Base Price (INR)': 1500,
    'MOQ': 50,
    'Unit': 'piece',
    'Government Subsidy (%)': 15,
    'Specifications': 'Pure cotton, Handwoven, Traditional designs, Export quality',
    'Description': 'Authentic handwoven cotton sarees from skilled artisans'
  },
  {
    'Product Name': 'Banarasi Silk Fabric',
    'Category': 'textiles',
    'Base Price (INR)': 2500,
    'MOQ': 100,
    'Unit': 'meter',
    'Government Subsidy (%)': 20,
    'Specifications': 'Pure silk, Zari work, Traditional patterns, Premium grade',
    'Description': 'Luxurious Banarasi silk fabric with intricate zari work'
  },
  {
    'Product Name': 'Khadi Cotton Fabric',
    'Category': 'textiles',
    'Base Price (INR)': 800,
    'MOQ': 200,
    'Unit': 'meter',
    'Government Subsidy (%)': 25,
    'Specifications': 'Hand-spun cotton, Natural dyes, Eco-friendly, GSM: 120',
    'Description': 'Traditional khadi cotton fabric promoting sustainable fashion'
  },
  {
    'Product Name': 'Handloom Bed Sheets',
    'Category': 'textiles',
    'Base Price (INR)': 1200,
    'MOQ': 100,
    'Unit': 'set',
    'Government Subsidy (%)': 18,
    'Specifications': 'Cotton blend, Thread count: 300, King size, Color-fast',
    'Description': 'Premium handloom bed sheet sets with traditional patterns'
  },

  // SPICES
  {
    'Product Name': 'Premium Turmeric Powder',
    'Category': 'spices',
    'Base Price (INR)': 350,
    'MOQ': 25,
    'Unit': 'kg',
    'Government Subsidy (%)': 12,
    'Specifications': 'Curcumin: 3-5%, Moisture: <10%, FSSAI certified',
    'Description': 'Premium quality turmeric powder with high curcumin content'
  },
  {
    'Product Name': 'Red Chili Powder',
    'Category': 'spices',
    'Base Price (INR)': 400,
    'MOQ': 20,
    'Unit': 'kg',
    'Government Subsidy (%)': 15,
    'Specifications': 'Scoville: 30,000-50,000 SHU, Color: Deep Red, Moisture: <8%',
    'Description': 'Premium red chili powder with authentic heat and vibrant color'
  },
  {
    'Product Name': 'Green Cardamom',
    'Category': 'spices',
    'Base Price (INR)': 2800,
    'MOQ': 5,
    'Unit': 'kg',
    'Government Subsidy (%)': 10,
    'Specifications': 'Size: 8mm, Oil content: 4-6%, Export quality, Hand-picked',
    'Description': 'Premium green cardamom with intense aroma and flavor'
  },
  {
    'Product Name': 'Black Pepper',
    'Category': 'spices',
    'Base Price (INR)': 750,
    'MOQ': 10,
    'Unit': 'kg',
    'Government Subsidy (%)': 12,
    'Specifications': 'Piperine: 5-7%, Moisture: <12%, Bold grade',
    'Description': 'Premium black pepper with strong pungency and aroma'
  },

  // GRAINS
  {
    'Product Name': 'Basmati Rice',
    'Category': 'grains',
    'Base Price (INR)': 120,
    'MOQ': 1000,
    'Unit': 'kg',
    'Government Subsidy (%)': 8,
    'Specifications': 'Average grain length: 6.61mm, Moisture: 12%, Broken: <5%',
    'Description': 'Premium Basmati rice with exceptional aroma and taste'
  },
  {
    'Product Name': 'Organic Wheat',
    'Category': 'grains',
    'Base Price (INR)': 45,
    'MOQ': 5000,
    'Unit': 'kg',
    'Government Subsidy (%)': 15,
    'Specifications': 'Protein: 12%, Moisture: 12%, Gluten: 28%, Organic certified',
    'Description': 'High-quality organic wheat for flour production'
  },
  {
    'Product Name': 'Yellow Corn',
    'Category': 'grains',
    'Base Price (INR)': 25,
    'MOQ': 10000,
    'Unit': 'kg',
    'Government Subsidy (%)': 10,
    'Specifications': 'Moisture: 14%, Foreign matter: <2%, Damaged kernels: <3%',
    'Description': 'Premium yellow corn suitable for animal feed and processing'
  },
  {
    'Product Name': 'Black Gram (Urad Dal)',
    'Category': 'grains',
    'Base Price (INR)': 85,
    'MOQ': 1000,
    'Unit': 'kg',
    'Government Subsidy (%)': 12,
    'Specifications': 'Protein: 24%, Moisture: 12%, Split ratio: 70%, Premium grade',
    'Description': 'High-protein black gram dal with excellent cooking quality'
  },

  // VEGETABLES
  {
    'Product Name': 'Fresh Onions',
    'Category': 'vegetables',
    'Base Price (INR)': 35,
    'MOQ': 2000,
    'Unit': 'kg',
    'Government Subsidy (%)': 5,
    'Specifications': 'Size: 50-80mm, Moisture: 86%, Shelf life: 3 months',
    'Description': 'Fresh red onions with excellent storage quality'
  },
  {
    'Product Name': 'Fresh Potatoes',
    'Category': 'vegetables',
    'Base Price (INR)': 28,
    'MOQ': 5000,
    'Unit': 'kg',
    'Government Subsidy (%)': 8,
    'Specifications': 'Size: 40-80mm, Dry matter: 20%, Cold storage available',
    'Description': 'Premium quality potatoes suitable for processing and consumption'
  },
  {
    'Product Name': 'Green Chilies',
    'Category': 'vegetables',
    'Base Price (INR)': 80,
    'MOQ': 500,
    'Unit': 'kg',
    'Government Subsidy (%)': 10,
    'Specifications': 'Length: 7-12cm, Moisture: 85%, Capsaicin: 0.01-1.8%',
    'Description': 'Fresh green chilies with optimal heat and flavor'
  },
  {
    'Product Name': 'Fresh Ginger',
    'Category': 'vegetables',
    'Base Price (INR)': 120,
    'MOQ': 1000,
    'Unit': 'kg',
    'Government Subsidy (%)': 12,
    'Specifications': 'Moisture: 80%, Fiber: 2%, Oil content: 1-4%',
    'Description': 'Fresh ginger with strong aroma and medicinal properties'
  },

  // GARMENTS
  {
    'Product Name': 'Cotton T-Shirts',
    'Category': 'garments',
    'Base Price (INR)': 180,
    'MOQ': 500,
    'Unit': 'piece',
    'Government Subsidy (%)': 18,
    'Specifications': '100% cotton, GSM: 160, Pre-shrunk, Color-fast',
    'Description': 'Premium cotton t-shirts with excellent finish'
  },
  {
    'Product Name': 'Traditional Kurtas',
    'Category': 'garments',
    'Base Price (INR)': 450,
    'MOQ': 200,
    'Unit': 'piece',
    'Government Subsidy (%)': 20,
    'Specifications': 'Cotton-poly blend, Hand-embroidered, Traditional cuts',
    'Description': 'Authentic Indian kurtas with traditional embroidery'
  },
  {
    'Product Name': 'Ladies Kurtis',
    'Category': 'garments',
    'Base Price (INR)': 320,
    'MOQ': 300,
    'Unit': 'piece',
    'Government Subsidy (%)': 17,
    'Specifications': 'Rayon fabric, Digital print, A-line cut, Size: S-XXL',
    'Description': 'Fashionable ladies kurtis with contemporary designs'
  },
  {
    'Product Name': 'Cotton Trousers',
    'Category': 'garments',
    'Base Price (INR)': 280,
    'MOQ': 400,
    'Unit': 'piece',
    'Government Subsidy (%)': 15,
    'Specifications': 'Cotton twill, Pre-washed, Standard fit, Multiple colors',
    'Description': 'Comfortable cotton trousers for casual and formal wear'
  }
];

// Calculate final prices with government subsidy
const processedProducts = sampleProducts.map(product => {
  const basePrice = product['Base Price (INR)'];
  const subsidyPercent = product['Government Subsidy (%)'];
  const finalPrice = Math.round(basePrice * (1 - subsidyPercent / 100));
  
  return {
    ...product,
    'Final Price (INR)': finalPrice,
    'Subsidy Amount (INR)': basePrice - finalPrice
  };
});

// Create workbook and worksheet
const wb = XLSX.utils.book_new();
const ws = XLSX.utils.json_to_sheet(processedProducts);

// Add the worksheet to workbook
XLSX.utils.book_append_sheet(wb, ws, 'Products');

// Auto-size columns
const colWidths = [
  { wch: 25 }, // Product Name
  { wch: 12 }, // Category
  { wch: 15 }, // Base Price
  { wch: 8 },  // MOQ
  { wch: 8 },  // Unit
  { wch: 18 }, // Government Subsidy
  { wch: 50 }, // Specifications
  { wch: 40 }, // Description
  { wch: 15 }, // Final Price
  { wch: 18 }  // Subsidy Amount
];
ws['!cols'] = colWidths;

// Write the file
const filename = 'Kaashirath_Products_Sample.xlsx';
XLSX.writeFile(wb, filename);

console.log(`✅ Excel file '${filename}' created successfully!`);
console.log(`📊 Contains ${processedProducts.length} products across 5 categories:`);
console.log(`   🧵 Textiles: ${processedProducts.filter(p => p.Category === 'textiles').length} products`);
console.log(`   🌶️ Spices: ${processedProducts.filter(p => p.Category === 'spices').length} products`);
console.log(`   🌾 Grains: ${processedProducts.filter(p => p.Category === 'grains').length} products`);
console.log(`   🥬 Vegetables: ${processedProducts.filter(p => p.Category === 'vegetables').length} products`);
console.log(`   👗 Garments: ${processedProducts.filter(p => p.Category === 'garments').length} products`);
console.log(`\n📋 Column structure:`);
console.log(`   - Product Name, Category, Base Price (INR), MOQ, Unit`);
console.log(`   - Government Subsidy (%), Specifications, Description`);
console.log(`   - Final Price (INR), Subsidy Amount (INR)`);
console.log(`\n🚀 Upload this file at: http://localhost:3000/admin/products`);
