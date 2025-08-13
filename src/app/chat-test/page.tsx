import Link from 'next/link'

export default function ChatTestPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-orange-50 py-12">
      <div className="container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              🤖 AI Chat Agent Test Center
            </h1>
            <p className="text-xl text-gray-600">
              Test our intelligent chat agent with different scenarios
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 mb-12">
            {/* Client Scenarios */}
            <div className="bg-white rounded-xl shadow-lg p-8">
              <div className="flex items-center mb-6">
                <div className="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mr-4">
                  <span className="text-2xl">👤</span>
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Client Mode</h2>
                  <p className="text-gray-600">Test customer assistance features</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 mb-2">🔍 Product Search</h3>
                  <p className="text-sm text-gray-600 mb-3">Try these sample queries:</p>
                  <div className="space-y-2">
                    <code className="block bg-white p-2 rounded text-sm">"I'm looking for textiles"</code>
                    <code className="block bg-white p-2 rounded text-sm">"Show me organic spices"</code>
                    <code className="block bg-white p-2 rounded text-sm">"Find cotton sarees"</code>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 mb-2">💼 Business Inquiries</h3>
                  <div className="space-y-2">
                    <code className="block bg-white p-2 rounded text-sm">"Get quote for 100 sarees"</code>
                    <code className="block bg-white p-2 rounded text-sm">"What are government subsidies?"</code>
                    <code className="block bg-white p-2 rounded text-sm">"I want to place an order"</code>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 mb-2">📞 Support</h3>
                  <div className="space-y-2">
                    <code className="block bg-white p-2 rounded text-sm">"Contact sales team"</code>
                    <code className="block bg-white p-2 rounded text-sm">"Shipping to USA"</code>
                    <code className="block bg-white p-2 rounded text-sm">"Help with export process"</code>
                  </div>
                </div>
              </div>
            </div>

            {/* Admin Scenarios */}
            <div className="bg-white rounded-xl shadow-lg p-8">
              <div className="flex items-center mb-6">
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mr-4">
                  <span className="text-2xl">⚙️</span>
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Admin Mode</h2>
                  <p className="text-gray-600">Test admin assistance features</p>
                  <p className="text-sm text-blue-600 mt-1">
                    <Link href="/login" className="underline">Login as admin</Link> to test
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 mb-2">📊 Product Management</h3>
                  <div className="space-y-2">
                    <code className="block bg-white p-2 rounded text-sm">"Upload new products"</code>
                    <code className="block bg-white p-2 rounded text-sm">"Generate Excel template"</code>
                    <code className="block bg-white p-2 rounded text-sm">"Create spice template"</code>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 mb-2">👥 Customer Management</h3>
                  <div className="space-y-2">
                    <code className="block bg-white p-2 rounded text-sm">"Track customer requests"</code>
                    <code className="block bg-white p-2 rounded text-sm">"Show pending inquiries"</code>
                    <code className="block bg-white p-2 rounded text-sm">"Find customers from USA"</code>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="font-semibold text-gray-900 mb-2">📈 Analytics</h3>
                  <div className="space-y-2">
                    <code className="block bg-white p-2 rounded text-sm">"Show business insights"</code>
                    <code className="block bg-white p-2 rounded text-sm">"Generate analytics report"</code>
                    <code className="block bg-white p-2 rounded text-sm">"How do I track orders?"</code>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Instructions */}
          <div className="bg-gradient-to-r from-primary-600 to-orange-500 rounded-xl text-white p-8 text-center">
            <h2 className="text-2xl font-bold mb-4">How to Test</h2>
            <div className="grid md:grid-cols-3 gap-6 text-sm">
              <div>
                <div className="text-3xl mb-2">💬</div>
                <h3 className="font-semibold mb-2">1. Open Chat</h3>
                <p>Click the chat bubble in bottom-right corner</p>
              </div>
              <div>
                <div className="text-3xl mb-2">✍️</div>
                <h3 className="font-semibold mb-2">2. Type Query</h3>
                <p>Use any sample query or ask naturally</p>
              </div>
              <div>
                <div className="text-3xl mb-2">🎯</div>
                <h3 className="font-semibold mb-2">3. See Magic</h3>
                <p>Watch AI understand and take actions</p>
              </div>
            </div>
          </div>

          {/* Features Grid */}
          <div className="mt-12 grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-lg p-6 text-center shadow-sm">
              <div className="text-3xl mb-3">🧠</div>
              <h3 className="font-semibold text-gray-900 mb-2">Smart Understanding</h3>
              <p className="text-sm text-gray-600">Understands natural language and context</p>
            </div>
            <div className="bg-white rounded-lg p-6 text-center shadow-sm">
              <div className="text-3xl mb-3">⚡</div>
              <h3 className="font-semibold text-gray-900 mb-2">Instant Actions</h3>
              <p className="text-sm text-gray-600">Performs real actions on your website</p>
            </div>
            <div className="bg-white rounded-lg p-6 text-center shadow-sm">
              <div className="text-3xl mb-3">📊</div>
              <h3 className="font-semibold text-gray-900 mb-2">Live Data</h3>
              <p className="text-sm text-gray-600">Works with real products and analytics</p>
            </div>
            <div className="bg-white rounded-lg p-6 text-center shadow-sm">
              <div className="text-3xl mb-3">🎭</div>
              <h3 className="font-semibold text-gray-900 mb-2">Dual Modes</h3>
              <p className="text-sm text-gray-600">Different assistance for clients vs admins</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
