'use client'

import { useEffect, useState } from 'react'

interface Customer {
  name: string
  location: string
  lat: number
  lng: number
  value: number
}

interface CustomerMapProps {
  customers: Customer[]
}

export default function CustomerMap({ customers }: CustomerMapProps) {
  const [countryStats, setCountryStats] = useState<{[country: string]: number}>({})

  useEffect(() => {
    const stats = customers.reduce((acc, customer) => {
      const country = customer.location || customer.name
      acc[country] = (acc[country] || 0) + 1
      return acc
    }, {} as {[country: string]: number})
    setCountryStats(stats)
  }, [customers])

  const maxCount = Math.max(...Object.values(countryStats), 1) // Prevent division by zero

  return (
    <div className="w-full h-96 bg-gradient-to-br from-heritage-cream to-white rounded-lg border border-heritage-burgundy/10 p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 h-full">
        {/* World Map Representation */}
        <div className="lg:col-span-2 bg-blue-50 rounded-lg p-4 relative overflow-hidden">
          <div className="text-sm font-medium text-heritage-burgundy mb-4">Global Traffic Distribution</div>
          
          {/* Simple world map visualization */}
          <div className="relative w-full h-full flex items-center justify-center">
            {Object.keys(countryStats).length > 0 ? (
              <div className="grid grid-cols-4 gap-2 w-full max-w-md">
                {Object.entries(countryStats).map(([country, count], index) => {
                  const intensity = count / maxCount
                  const size = Math.max(20 + intensity * 40, 20)
                  const opacity = 0.3 + intensity * 0.7
                  
                  return (
                    <div
                      key={country}
                      className="relative group cursor-pointer"
                      style={{
                        gridColumn: (index % 4) + 1,
                        gridRow: Math.floor(index / 4) + 1
                      }}
                    >
                      <div
                        className="rounded-full bg-heritage-burgundy transition-all duration-300 hover:scale-110"
                        style={{
                          width: `${size}px`,
                          height: `${size}px`,
                          opacity
                        }}
                      />
                      <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-black text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
                        {country}: {count} visitors
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="text-center text-heritage-brown/50">
                <div className="text-lg mb-2">🌍</div>
                <div>Loading global traffic data...</div>
              </div>
            )}
          </div>
        </div>

        {/* Country Statistics */}
        <div className="space-y-3">
          <div className="text-sm font-medium text-heritage-burgundy mb-4">Top Countries</div>
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {Object.keys(countryStats).length > 0 ? (
              Object.entries(countryStats)
                .sort(([,a], [,b]) => b - a)
                .slice(0, 10)
                .map(([country, count]) => (
                  <div key={country} className="flex items-center justify-between p-2 bg-heritage-cream/30 rounded">
                    <div className="flex items-center space-x-2">
                      <div className="w-3 h-3 bg-heritage-burgundy rounded-full" />
                      <span className="text-sm font-medium text-heritage-brown">{country}</span>
                    </div>
                    <span className="text-sm font-bold text-heritage-burgundy">{count}</span>
                  </div>
                ))
            ) : (
              <div className="text-center text-heritage-brown/50 py-8">
                <div className="text-sm">No visitor data available</div>
                <div className="text-xs mt-1">Data will appear as users visit the site</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-4 flex items-center justify-between text-xs text-heritage-brown/70">
        <div>Real-time visitor tracking across {Object.keys(countryStats).length} countries</div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-heritage-burgundy rounded-full opacity-30" />
            <span>Low Traffic</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-3 h-3 bg-heritage-burgundy rounded-full opacity-70" />
            <span>Medium Traffic</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-4 h-4 bg-heritage-burgundy rounded-full" />
            <span>High Traffic</span>
          </div>
        </div>
      </div>
    </div>
  )
}
