'use client'

import { useEffect, useRef } from 'react'

interface CustomerProfile {
  sessionId: string
  ipAddress: string
  location?: {
    country: string
    city: string
    lat: number
    lng: number
  }
  pageViews: number
  cartActions: number
  timeOnSite: number
  lastVisit: string
  interests: string[]
  score: number
  contactAttempts: number
}

interface CustomerMapProps {
  customers: CustomerProfile[]
}

declare global {
  interface Window {
    google: any
    initMap: () => void
  }
}

export default function CustomerMap({ customers }: CustomerMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstance = useRef<any>(null)

  useEffect(() => {
    // Load Google Maps API
    if (!window.google) {
      const script = document.createElement('script')
      script.src = `https://maps.googleapis.com/maps/api/js?key=YOUR_GOOGLE_MAPS_API_KEY&callback=initMap`
      script.async = true
      script.defer = true
      
      window.initMap = initializeMap
      document.head.appendChild(script)
    } else {
      initializeMap()
    }
  }, [customers])

  const initializeMap = () => {
    if (!mapRef.current || !window.google) return

    // Center map on India (Varanasi-Kashi focus)
    const center = { lat: 25.3176, lng: 82.9739 } // Varanasi coordinates

    mapInstance.current = new window.google.maps.Map(mapRef.current, {
      zoom: 2,
      center: center,
      styles: [
        {
          featureType: 'all',
          elementType: 'geometry.fill',
          stylers: [{ color: '#f5f5f5' }]
        },
        {
          featureType: 'water',
          elementType: 'geometry',
          stylers: [{ color: '#c9e6f7' }]
        }
      ]
    })

    // Add markers for customers
    customers.forEach((customer) => {
      if (customer.location) {
        addCustomerMarker(customer)
      }
    })

    // Add heat map for high-concentration areas
    if (customers.length > 0) {
      addHeatMap()
    }
  }

  const addCustomerMarker = (customer: CustomerProfile) => {
    if (!customer.location || !mapInstance.current) return

    const { lat, lng } = customer.location
    
    // Color code markers based on customer score
    let markerColor = '#ff4444' // Low score - red
    if (customer.score >= 70) markerColor = '#44ff44' // High score - green
    else if (customer.score >= 50) markerColor = '#ffaa44' // Medium score - orange

    const marker = new window.google.maps.Marker({
      position: { lat, lng },
      map: mapInstance.current,
      title: `${customer.location.city}, ${customer.location.country}`,
      icon: {
        path: window.google.maps.SymbolPath.CIRCLE,
        scale: Math.max(5, customer.pageViews * 2),
        fillColor: markerColor,
        fillOpacity: 0.7,
        strokeColor: '#ffffff',
        strokeWeight: 2
      }
    })

    // Info window with customer details
    const infoWindow = new window.google.maps.InfoWindow({
      content: `
        <div style="padding: 10px; font-family: Arial, sans-serif;">
          <h4 style="margin: 0 0 10px 0; color: #333;">
            ${customer.location.city}, ${customer.location.country}
          </h4>
          <div style="font-size: 12px; color: #666;">
            <p><strong>Interest Score:</strong> ${customer.score}%</p>
            <p><strong>Page Views:</strong> ${customer.pageViews}</p>
            <p><strong>Cart Actions:</strong> ${customer.cartActions}</p>
            <p><strong>Time on Site:</strong> ${Math.round(customer.timeOnSite / 60)} minutes</p>
            ${customer.interests.length > 0 ? 
              `<p><strong>Interests:</strong> ${customer.interests.slice(0, 3).join(', ')}</p>` : 
              ''
            }
            <p><strong>Contact Attempts:</strong> ${customer.contactAttempts}</p>
          </div>
          <div style="margin-top: 10px;">
            <button onclick="targetCustomer('${customer.sessionId}', 'email')" 
                    style="background: #007cba; color: white; border: none; padding: 5px 10px; margin-right: 5px; border-radius: 3px; cursor: pointer;">
              Email
            </button>
            <button onclick="targetCustomer('${customer.sessionId}', 'call')" 
                    style="background: #28a745; color: white; border: none; padding: 5px 10px; border-radius: 3px; cursor: pointer;">
              Call
            </button>
          </div>
        </div>
      `
    })

    marker.addListener('click', () => {
      infoWindow.open(mapInstance.current, marker)
    })
  }

  const addHeatMap = () => {
    if (!window.google?.maps?.visualization || !mapInstance.current) return

    const heatmapData = customers
      .filter(customer => customer.location)
      .map(customer => ({
        location: new window.google.maps.LatLng(
          customer.location!.lat, 
          customer.location!.lng
        ),
        weight: customer.score
      }))

    const heatmap = new window.google.maps.visualization.HeatmapLayer({
      data: heatmapData,
      map: mapInstance.current,
      radius: 50,
      opacity: 0.6
    })
  }

  // Fallback map when Google Maps is not available
  const renderFallbackMap = () => {
    const locationGroups = customers.reduce((acc, customer) => {
      if (!customer.location) return acc
      
      const key = `${customer.location.city}, ${customer.location.country}`
      if (!acc[key]) {
        acc[key] = {
          location: customer.location,
          customers: [],
          totalScore: 0
        }
      }
      acc[key].customers.push(customer)
      acc[key].totalScore += customer.score
      return acc
    }, {} as any)

    return (
      <div className="h-96 bg-gray-100 rounded-lg p-4">
        <h4 className="font-semibold mb-4">Customer Distribution</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-80 overflow-y-auto">
          {Object.entries(locationGroups).map(([location, data]: [string, any]) => (
            <div key={location} className="bg-white p-3 rounded border">
              <div className="flex justify-between items-start mb-2">
                <h5 className="font-medium text-sm">{location}</h5>
                <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                  {data.customers.length} visitors
                </span>
              </div>
              <div className="text-xs text-gray-600 space-y-1">
                <p>Avg Score: {Math.round(data.totalScore / data.customers.length)}%</p>
                <p>Total Page Views: {data.customers.reduce((sum: number, c: any) => sum + c.pageViews, 0)}</p>
                <p>Cart Actions: {data.customers.reduce((sum: number, c: any) => sum + c.cartActions, 0)}</p>
              </div>
              <div className="mt-2 flex gap-1">
                <button className="text-xs bg-blue-600 text-white px-2 py-1 rounded hover:bg-blue-700">
                  Target All
                </button>
                <button className="text-xs bg-green-600 text-white px-2 py-1 rounded hover:bg-green-700">
                  Call Campaign
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  // Add global function for targeting customers from map
  useEffect(() => {
    (window as any).targetCustomer = async (sessionId: string, method: string) => {
      try {
        const response = await fetch('/api/admin/target-customer', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ customerId: sessionId, method })
        })
        
        if (response.ok) {
          alert(`Customer targeted successfully via ${method}`)
        }
      } catch (error) {
        alert('Failed to target customer')
      }
    }

    return () => {
      delete (window as any).targetCustomer
    }
  }, [])

  return (
    <div>
      <div ref={mapRef} className="h-96 w-full rounded-lg" />
      {!window.google && renderFallbackMap()}
    </div>
  )
}
