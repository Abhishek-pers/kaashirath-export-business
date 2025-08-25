'use client'

import { Download, User, Mail, Lock, Building, MapPin } from 'lucide-react'
import Link from 'next/link'

export default function TestCredentials() {
  const downloadSampleExcel = () => {
    // Create and download the sample CSV file
    const csvContent = `Product Name,Category,HSN Code,Description,Specifications,Base Price (INR),Unit,MOQ,Availability,Lead Time,Quality Certifications
Cotton Fabric Premium,Textiles,521142,Premium quality cotton fabric,100% cotton 60s count combed,450,meter,100,5000,7-10 days,OEKO-TEX Standard 100
Silk Saree Traditional,Textiles,500710,Handwoven silk saree,Pure silk with zari work,2500,piece,10,200,15-20 days,Silk Mark Certified
Turmeric Powder Organic,Spices,091030,Pure organic turmeric powder,Curcumin content 3.5% minimum,280,kg,50,1000,3-5 days,FSSAI Organic Certificate
Red Chili Powder,Spices,091042,Premium red chili powder,Capsaicin 0.5% ASTA color 120,320,kg,25,800,5-7 days,FSSAI License
Basmati Rice 1121,Grains,100630,Premium basmati rice,1121 variety aged 2 years,85,kg,500,10000,5-7 days,BIS Certificate
Wheat Flour Organic,Grains,110100,Stone ground wheat flour,100% organic whole wheat,45,kg,100,5000,3-5 days,Organic Certificate
Cashew Nuts W240,Grains,080132,Premium cashew nuts,W240 grade white pieces,850,kg,25,500,10-12 days,APEDA Registration
Black Pepper Whole,Spices,090411,Premium black pepper,Piperine content 5% minimum,650,kg,10,300,7-10 days,Spice Board Certificate
Coconut Oil Virgin,Oils,151311,Cold pressed coconut oil,Virgin unrefined 100% pure,180,liter,50,2000,5-7 days,AGMARK Certificate
Jaggery Organic,Sugars,170290,Organic jaggery blocks,100% pure cane jaggery,65,kg,100,3000,3-5 days,Organic Certificate`
    
    const blob = new Blob([csvContent], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'sample-supplier-products.csv'
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const suppliers = [
    {
      name: 'Gujarat Textiles Ltd',
      email: 'supplier@gujarattextiles.com',
      password: 'supplier123',
      contact: 'Rajesh Patel',
      location: 'Ahmedabad, Gujarat',
      categories: 'Textiles, Cotton',
      description: 'Leading textile manufacturer specializing in premium cotton fabrics and yarns'
    },
    {
      name: 'Kerala Spices Co',
      email: 'supplier@keralaspices.com',
      password: 'supplier123',
      contact: 'Priya Nair',
      location: 'Kochi, Kerala',
      categories: 'Spices, Organic',
      description: 'Premium spice exporter with organic certifications and quality assurance'
    },
    {
      name: 'Punjab Grains Export',
      email: 'supplier@punjabgrains.com',
      password: 'supplier123',
      contact: 'Harpreet Singh',
      location: 'Ludhiana, Punjab',
      categories: 'Grains, Cereals',
      description: 'Major grain exporter specializing in basmati rice and wheat products'
    }
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Test Credentials & Resources</h1>
              <p className="text-gray-600">Supplier login credentials and sample Excel file for testing</p>
            </div>
            <div className="flex space-x-4">
              <Link href="/suppliers/auth" className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700">
                Go to Supplier Login
              </Link>
              <Link href="/admin/analytics" className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700">
                Admin Dashboard
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Sample Excel Download */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Sample Excel File</h2>
          <p className="text-gray-600 mb-6">
            Download this sample Excel file to test the supplier product upload functionality. 
            This file contains properly formatted product data with all required fields.
          </p>
          
          <button
            onClick={downloadSampleExcel}
            className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 flex items-center space-x-2"
          >
            <Download className="w-5 h-5" />
            <span>Download Sample Products Excel</span>
          </button>
          
          <div className="mt-4 p-4 bg-blue-50 rounded-lg">
            <h3 className="font-semibold text-blue-900 mb-2">Excel File Contents:</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• 10 sample products across Textiles, Spices, and Grains categories</li>
              <li>• Proper HSN codes for Indian export compliance</li>
              <li>• Quality certifications (OEKO-TEX, FSSAI, BIS, etc.)</li>
              <li>• Realistic pricing and MOQ values</li>
              <li>• Ready for 25% margin calculation</li>
            </ul>
          </div>
        </div>

        {/* Test Supplier Credentials */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Test Supplier Credentials</h2>
          <p className="text-gray-600 mb-6">
            Use these pre-configured supplier accounts to test the supplier management system. 
            Each supplier has different product categories and sample products already loaded.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {suppliers.map((supplier, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-center mb-4">
                  <Building className="w-8 h-8 text-blue-600 mr-3" />
                  <h3 className="text-lg font-semibold text-gray-900">{supplier.name}</h3>
                </div>
                
                <div className="space-y-3 mb-4">
                  <div className="flex items-center text-sm text-gray-600">
                    <Mail className="w-4 h-4 mr-2" />
                    <span>{supplier.email}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Lock className="w-4 h-4 mr-2" />
                    <span>{supplier.password}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <User className="w-4 h-4 mr-2" />
                    <span>{supplier.contact}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <MapPin className="w-4 h-4 mr-2" />
                    <span>{supplier.location}</span>
                  </div>
                </div>

                <div className="p-3 bg-gray-50 rounded mb-4">
                  <p className="text-sm font-medium text-gray-700 mb-1">Categories:</p>
                  <p className="text-sm text-gray-600">{supplier.categories}</p>
                </div>

                <p className="text-sm text-gray-600 mb-4">{supplier.description}</p>

                <Link 
                  href="/suppliers/auth"
                  className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 text-center block"
                >
                  Login as {supplier.name.split(' ')[0]}
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* Testing Instructions */}
        <div className="bg-white rounded-lg shadow p-6 mt-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Testing Instructions</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Supplier Testing Flow:</h3>
              <ol className="list-decimal list-inside space-y-2 text-gray-600">
                <li>Login with any supplier credentials above</li>
                <li>Go to supplier dashboard</li>
                <li>Download the sample Excel file</li>
                <li>Upload the Excel file using "Excel Upload" option</li>
                <li>Verify products are added with 25% margin</li>
                <li>Add manual products using "Manual Entry"</li>
              </ol>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-3">Admin Testing Flow:</h3>
              <ol className="list-decimal list-inside space-y-2 text-gray-600">
                <li>Go to Admin Dashboard</li>
                <li>Access "Procurement Planning"</li>
                <li>Create a new procurement plan</li>
                <li>Add product requirements</li>
                <li>Run optimization to see supplier recommendations</li>
                <li>Generate Proforma Invoice from optimized plan</li>
              </ol>
            </div>
          </div>

          <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
            <h4 className="font-semibold text-yellow-800 mb-2">Important Notes:</h4>
            <ul className="text-sm text-yellow-700 space-y-1">
              <li>• All supplier accounts are pre-verified and active</li>
              <li>• Sample products are already approved for quick testing</li>
              <li>• Excel upload automatically calculates 25% margin on base prices</li>
              <li>• Procurement planning uses intelligent cost optimization</li>
              <li>• Proforma invoices include proper Indian export charges</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  )
}
