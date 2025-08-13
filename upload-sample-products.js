const fs = require('fs');
const path = require('path');

async function uploadExcelFile() {
  try {
    // Check if the Excel file exists
    const filePath = path.join(__dirname, 'Kaashirath_Products_Sample.xlsx');
    
    if (!fs.existsSync(filePath)) {
      console.error('❌ Excel file not found at:', filePath);
      return;
    }

    console.log('📁 Found Excel file:', filePath);
    console.log('📊 File size:', (fs.statSync(filePath).size / 1024).toFixed(2), 'KB');
    
    // Read file as buffer
    const fileBuffer = fs.readFileSync(filePath);
    
    console.log('🚀 Uploading Excel file to server...');
    
    const response = await fetch('http://localhost:3003/api/products/upload', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'X-Filename': 'Kaashirath_Products_Sample.xlsx'
      },
      body: fileBuffer
    });

    const result = await response.json();

    if (response.ok) {
      console.log('✅ Upload successful!');
      console.log('📈 Products processed:', result.count || 0);
      console.log('📋 Categories:', result.categories?.join(', ') || 'N/A');
      console.log('\n🎉 You can now view the products at:');
      console.log('   🧵 Textiles: http://localhost:3003/products/textiles');
      console.log('   🌶️ Spices: http://localhost:3003/products/spices');
      console.log('   🌾 Grains: http://localhost:3003/products/grains');
      console.log('   🥬 Vegetables: http://localhost:3003/products/vegetables');
      console.log('   👗 Garments: http://localhost:3003/products/garments');
    } else {
      console.error('❌ Upload failed:', result.error || 'Unknown error');
    }

  } catch (error) {
    console.error('❌ Error uploading file:', error.message);
  }
}

// Run the upload
uploadExcelFile();
