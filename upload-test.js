const fs = require('fs');

async function uploadExcel() {
  try {
    // Read the Excel file
    const fileBuffer = fs.readFileSync('NEW_PRODUCTS_TEST.xlsx');
    
    console.log('🚀 Uploading Excel to /api/products/upload...');
    console.log('📊 File size:', fileBuffer.length, 'bytes');
    
    const response = await fetch('http://localhost:3000/api/products/upload', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'X-Filename': 'NEW_PRODUCTS_TEST.xlsx'
      },
      body: fileBuffer
    });

    const result = await response.json();
    console.log('✅ Upload Result:', JSON.stringify(result, null, 2));
    
    if (result.success) {
      console.log('\n🎉 SUCCESS! New products added:');
      console.log(`📝 Updated: ${result.updatedCount} products`);
      console.log(`➕ Added: ${result.addedCount} new products`);
      console.log(`📊 Total products: ${result.totalProducts}`);
      console.log(`📂 Categories: ${result.categories.join(', ')}`);
    }
    
  } catch (error) {
    console.error('❌ Upload Error:', error.message);
  }
}

uploadExcel();
