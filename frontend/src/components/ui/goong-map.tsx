"use client"

import { useEffect, useRef, useState } from "react"
import { Card, CardContent } from "./card"
import { Button } from "./button"
import { MapPin, Navigation, Layers, Loader2 } from "lucide-react"

import { Hospital } from "@/services/hospitalService"

interface MapHospital extends Omit<Hospital, 'hospitalId' | 'gallery'> {
  id: number
  hospitalId?: number
  gallery?: string[] // Override gallery to be string array instead of JSON string
}

interface GoongMapProps {
  hospitals: MapHospital[]
  selectedHospital?: MapHospital | null
  onHospitalSelect?: (hospital: MapHospital) => void
  className?: string
  height?: string
}

// Goong Maps configuration using new environment variables
const GOONG_MAP_KEY = process.env.NEXT_PUBLIC_MAP_GOONG_KEY || ""
const GOONG_API_KEY = process.env.NEXT_PUBLIC_API_GOONG_KEY || ""

export function GoongMap({ 
  hospitals, 
  selectedHospital, 
  onHospitalSelect, 
  className = "",
  height = "400px" 
}: GoongMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const [mapLoaded, setMapLoaded] = useState(false)
  const [map, setMap] = useState<any>(null)
  const [markers, setMarkers] = useState<any[]>([])

  // Load Goong Maps script
  useEffect(() => {
    if (!mapLoaded) {
      // Load the Goong JS script and CSS
      const script = document.createElement("script")
      script.src = "https://cdn.jsdelivr.net/npm/@goongmaps/goong-js@1.0.9/dist/goong-js.js"
      script.async = true
      script.onload = () => {
        const linkEl = document.createElement("link")
        linkEl.href = "https://cdn.jsdelivr.net/npm/@goongmaps/goong-js@1.0.9/dist/goong-js.css"
        linkEl.rel = "stylesheet"
        document.head.appendChild(linkEl)
        setMapLoaded(true)
      }
      document.body.appendChild(script)
    }
  }, [mapLoaded])

  // Initialize map
  useEffect(() => {
    if (mapLoaded && mapRef.current && !map && typeof window !== "undefined") {
      try {
        // Get the API key from environment variables
        if (!GOONG_MAP_KEY) {
          console.error("Goong Maps API key is missing")
          return
        }

        // Set the API access token before initializing the map
        window.goongjs.accessToken = GOONG_MAP_KEY

        // Default center (Ho Chi Minh City) or first hospital location
        const defaultCenter = hospitals.length > 0 && hospitals[0].latitude && hospitals[0].longitude
          ? [hospitals[0].longitude, hospitals[0].latitude]
          : [106.7, 10.8]

        // Initialize the map with a delay to ensure container is properly sized
        setTimeout(() => {
          if (mapRef.current) {
            const goongMap = new window.goongjs.Map({
              container: mapRef.current,
              style: "https://tiles.goong.io/assets/goong_map_web.json",
              center: defaultCenter,
              zoom: 12,
            })

            // Force resize after map is loaded to fix rendering issues
            goongMap.on("load", () => {
              goongMap.resize()
              addHospitalMarkers(goongMap)
            })

            setMap(goongMap)
          }
        }, 100)
      } catch (error) {
        console.error("Error initializing Goong Maps:", error)
      }
    }
  }, [mapLoaded, map, hospitals])

  // Add hospital markers
  const addHospitalMarkers = (goongMap: any) => {
    markers.forEach(marker => marker.remove())
    const newMarkers: any[] = []
    hospitals.forEach(hospital => {
      if (!hospital.latitude || !hospital.longitude) return
      try {
        const markerElement = document.createElement('div')
        markerElement.className = `w-12 h-12 bg-white rounded-full border-2 border-blue-500 shadow-lg flex items-center justify-center cursor-pointer overflow-hidden`
        
        // Sử dụng logo bệnh viện nếu có, không thì dùng SVG fallback
        if (hospital.logo) {
          markerElement.innerHTML = `<img src="${hospital.logo}" alt="${hospital.name}" class="w-full h-full object-cover rounded-full" />`
        } else {
          markerElement.innerHTML = `<svg class="w-6 h-6 text-blue-500 fill-current" viewBox="0 0 24 24"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14h-4v-4H8l4-4 4 4h-2v4z"/></svg>`
        }

        // Add click event
        markerElement.addEventListener('click', () => {
          onHospitalSelect?.(hospital)
          // Center the map on the selected location
          goongMap.flyTo({
            center: [hospital.longitude, hospital.latitude],
            zoom: 15,
            essential: true,
          })
        })

        // Create popup with hospital information
        const popup = new window.goongjs.Popup({ offset: 25 }).setHTML(`
          <div class="p-3 min-w-[200px]">
            <h3 class="font-semibold text-sm mb-1">${hospital.name}</h3>
            <p class="text-xs text-gray-600 mb-2">${hospital.address}</p>
            <div class="flex items-center justify-between">
              <span class="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">${hospital.type}</span>
              <div class="flex items-center">
                <svg class="w-3 h-3 text-yellow-400 fill-current" viewBox="0 0 24 24">
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
                </svg>
                <span class="text-xs ml-1">${hospital.rating || 'N/A'}</span>
              </div>
            </div>
          </div>
        `)

        // Create marker
        const marker = new window.goongjs.Marker(markerElement)
          .setLngLat([hospital.longitude, hospital.latitude])
          .setPopup(popup)
          .addTo(goongMap)

        newMarkers.push(marker)
      } catch (error) {
        console.error("Error creating marker for hospital:", hospital.name, error)
      }
    })

    setMarkers(newMarkers)
    if (newMarkers.length > 0) {
      setTimeout(() => goongMap.resize(), 100)
    }
  }

  // Update markers when hospitals or selected hospital changes
  useEffect(() => {
    if (map && hospitals.length > 0) {
      addHospitalMarkers(map)
    }
  }, [map, hospitals, selectedHospital])

  // Handle resize events to ensure map renders correctly
  useEffect(() => {
    const handleResize = () => {
      if (map) {
        map.resize()
      }
    }

    window.addEventListener("resize", handleResize)

    // Force resize on component mount
    if (map) {
      setTimeout(() => {
        map.resize()
      }, 200)
    }

    return () => {
      window.removeEventListener("resize", handleResize)
    }
  }, [map])

  // Fit map to show all hospitals
  const fitMapToHospitals = () => {
    if (!map || hospitals.length === 0) return

    const validHospitals = hospitals.filter(h => h.latitude && h.longitude)
    if (validHospitals.length === 0) return

    const bounds = new window.goongjs.LngLatBounds()
    validHospitals.forEach(hospital => {
      bounds.extend([hospital.longitude!, hospital.latitude!])
    })

    map.fitBounds(bounds, {
      padding: 50,
      maxZoom: 15
    })
  }

  // Go to user location
  const goToUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords
          map?.flyTo({
            center: [longitude, latitude],
            zoom: 15,
            essential: true,
          })
          
          // Add user location marker
          const userMarker = document.createElement('div')
          userMarker.className = 'w-4 h-4 bg-blue-600 rounded-full border-2 border-white'
          
          new window.goongjs.Marker(userMarker)
            .setLngLat([longitude, latitude])
            .addTo(map)
        },
        (error) => {
          console.error('Error getting user location:', error)
        }
      )
    }
  }

  if (!GOONG_MAP_KEY) {
    return (
      <div className={`relative ${className}`} style={{ height }}>
        <div className="flex items-center justify-center h-full bg-gray-100 rounded-lg border-2 border-dashed border-gray-300">
          <div className="text-center p-6">
            <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-sm font-medium text-gray-600 mb-2">Bản đồ không khả dụng</p>
            <p className="text-xs text-gray-500 mb-3">Thiếu NEXT_PUBLIC_MAP_GOONG_KEY</p>
            <div className="text-xs text-gray-400 bg-gray-50 p-2 rounded font-mono">
              Thêm vào .env.local:<br/>
              NEXT_PUBLIC_MAP_GOONG_KEY=your_key
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={`relative ${className}`} style={{ height }}>
      {!mapLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100 rounded-lg">
          <div className="flex flex-col items-center space-y-2">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            <p className="text-sm text-gray-600">Đang tải bản đồ...</p>
          </div>
        </div>
      )}
      
      <div ref={mapRef} className="w-full h-full rounded-lg overflow-hidden" style={{ minHeight: "100%" }} />
      
      {/* Debug info - only show in development */}
      {process.env.NODE_ENV === 'development' && (
        <div className="absolute top-2 right-2 bg-black bg-opacity-75 text-white text-xs p-2 rounded">
          Map Key: {GOONG_MAP_KEY ? '✅' : '❌'}
        </div>
      )}

      {mapLoaded && map && (
        <div className="absolute top-4 right-4 flex flex-col space-y-2">
          <Button
            size="sm"
            variant="secondary"
            onClick={fitMapToHospitals}
            className="shadow-lg"
            title="Xem tất cả bệnh viện"
          >
            <Layers className="h-4 w-4" />
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={goToUserLocation}
            className="shadow-lg"
            title="Vị trí của tôi"
          >
            <Navigation className="h-4 w-4" />
          </Button>
        </div>
      )}
    </div>
  )
}

// New component for address picking
interface GoongMapAddressPickerProps {
  onLocationSelect: (location: { address: string; latitude: number; longitude: number }) => void;
  initialLocation?: { address: string; latitude: number; longitude: number } | null;
  className?: string;
}

export function GoongMapAddressPicker({ 
  onLocationSelect, 
  initialLocation,
  className = "" 
}: GoongMapAddressPickerProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const [mapLoaded, setMapLoaded] = useState(false)
  const [map, setMap] = useState<any>(null)
  const [marker, setMarker] = useState<any>(null)
  const [selectedPosition, setSelectedPosition] = useState<{ lat: number; lng: number } | null>(
    initialLocation ? { lat: initialLocation.latitude, lng: initialLocation.longitude } : null
  )

  // Load Goong Maps script
  useEffect(() => {
    if (!mapLoaded) {
      const script = document.createElement("script")
      script.src = "https://cdn.jsdelivr.net/npm/@goongmaps/goong-js@1.0.9/dist/goong-js.js"
      script.async = true
      script.onload = () => {
        const linkEl = document.createElement("link")
        linkEl.href = "https://cdn.jsdelivr.net/npm/@goongmaps/goong-js@1.0.9/dist/goong-js.css"
        linkEl.rel = "stylesheet"
        document.head.appendChild(linkEl)
        setMapLoaded(true)
      }
      document.body.appendChild(script)
    }
  }, [mapLoaded])

  // Initialize map for address picking
  useEffect(() => {
    if (mapLoaded && mapRef.current && !map && typeof window !== "undefined") {
      try {
        if (!GOONG_MAP_KEY) {
          console.error("Goong Maps API key is missing")
          return
        }

        window.goongjs.accessToken = GOONG_MAP_KEY

        // Default center or initial location
        const center = initialLocation 
          ? [initialLocation.longitude, initialLocation.latitude]
          : [106.7, 10.8] // HCM City center

        setTimeout(() => {
          if (mapRef.current) {
            const goongMap = new window.goongjs.Map({
              container: mapRef.current,
              style: "https://tiles.goong.io/assets/goong_map_web.json",
              center: center,
              zoom: 15,
            })

            goongMap.on("load", () => {
              goongMap.resize()
              
              // Add initial marker if location exists
              if (initialLocation) {
                addMarker(initialLocation.latitude, initialLocation.longitude, goongMap)
              }

              // Handle map clicks for address selection
              goongMap.on('click', async (e: any) => {
                const { lng, lat } = e.lngLat
                setSelectedPosition({ lat, lng })
                
                // Add/move marker
                addMarker(lat, lng, goongMap)
                
                // Reverse geocoding to get address
                try {
                  const address = await reverseGeocode(lat, lng)
                  onLocationSelect({
                    address,
                    latitude: lat,
                    longitude: lng
                  })
                } catch (error) {
                  console.error('Error getting address:', error)
                  onLocationSelect({
                    address: `${lat.toFixed(6)}, ${lng.toFixed(6)}`,
                    latitude: lat,
                    longitude: lng
                  })
                }
              })
            })

            setMap(goongMap)
          }
        }, 100)
      } catch (error) {
        console.error("Error initializing address picker map:", error)
      }
    }
  }, [mapLoaded, map, initialLocation])

  const addMarker = (lat: number, lng: number, goongMap: any) => {
    // Remove existing marker
    if (marker) {
      marker.remove()
    }

    // Create new marker
    const markerElement = document.createElement('div')
    markerElement.className = 'w-6 h-6 bg-red-500 rounded-full border-2 border-white shadow-lg'
    
    const newMarker = new window.goongjs.Marker(markerElement)
      .setLngLat([lng, lat])
      .addTo(goongMap)
    
    setMarker(newMarker)
  }

  const reverseGeocode = async (lat: number, lng: number): Promise<string> => {
    if (!GOONG_API_KEY) {
      throw new Error('Goong API key not found')
    }

    try {
      const response = await fetch(
        `https://rsapi.goong.io/Geocode?latlng=${lat},${lng}&api_key=${GOONG_API_KEY}`
      )

      if (!response.ok) {
        throw new Error('Geocoding failed')
      }

      const data = await response.json()
      
      if (data.results && data.results.length > 0) {
        return data.results[0].formatted_address
      } else {
        throw new Error('No address found')
      }
    } catch (error) {
      console.error('Reverse geocoding error:', error)
      throw error
    }
  }

  // Handle resize events
  useEffect(() => {
    const handleResize = () => {
      if (map) {
        map.resize()
      }
    }

    window.addEventListener("resize", handleResize)
    
    if (map) {
      setTimeout(() => {
        map.resize()
      }, 200)
    }

    return () => {
      window.removeEventListener("resize", handleResize)
    }
  }, [map])

  if (!GOONG_MAP_KEY) {
    return (
      <div className={`relative h-64 ${className}`}>
        <div className="flex items-center justify-center h-full bg-gray-100 rounded-lg border-2 border-dashed border-gray-300">
          <div className="text-center p-6">
            <MapPin className="h-8 w-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-600">Map không khả dụng</p>
            <p className="text-xs text-gray-500">Thiếu API key</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <Card className={className}>
      <CardContent className="p-4">
        <div className="space-y-4">
          <div className="relative h-64">
            {!mapLoaded && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-100 rounded-lg">
                <div className="flex flex-col items-center space-y-2">
                  <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                  <p className="text-sm text-gray-600">Đang tải bản đồ...</p>
                </div>
              </div>
            )}
            <div ref={mapRef} className="w-full h-full rounded-lg overflow-hidden" style={{ minHeight: "100%" }} />
          </div>
          
          {selectedPosition && (
            <div className="text-sm text-gray-600">
              <p>Vị trí đã chọn: {selectedPosition.lat.toFixed(6)}, {selectedPosition.lng.toFixed(6)}</p>
            </div>
          )}
          
          <p className="text-xs text-gray-500">
            💡 Nhấp vào bản đồ để chọn vị trí
          </p>
        </div>
      </CardContent>
    </Card>
  )
}

// Helper functions for search
export const searchGoongAddress = async (query: string) => {
  if (!GOONG_API_KEY) {
    throw new Error('Goong API key not found')
  }

  try {
    const response = await fetch(
      `https://rsapi.goong.io/Place/AutoComplete?api_key=${GOONG_API_KEY}&input=${encodeURIComponent(query)}`
    )
    
    if (!response.ok) {
      throw new Error('Search failed')
    }
    
    const data = await response.json()
    return data.predictions || []
  } catch (error) {
    console.error('Search error:', error)
    return []
  }
}

export const getGoongPlaceDetails = async (placeId: string) => {
  if (!GOONG_API_KEY) {
    throw new Error('Goong API key not found')
  }

  try {
    const response = await fetch(
      `https://rsapi.goong.io/Place/Detail?place_id=${placeId}&api_key=${GOONG_API_KEY}`
    )
    
    if (!response.ok) {
      throw new Error('Place details failed')
    }
    
    const data = await response.json()
    return data.result
  } catch (error) {
    console.error('Place details error:', error)
    throw error
  }
}

// GoongMapAutoFit không còn nhận selectedHospital, onHospitalSelect
interface GoongMapAutoFitProps extends Omit<GoongMapProps, 'selectedHospital' | 'onHospitalSelect'> {}

export function GoongMapAutoFit({
  hospitals,
  className = "",
  height = "400px"
}: GoongMapAutoFitProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const [mapLoaded, setMapLoaded] = useState(false)
  const [map, setMap] = useState<any>(null)
  const [markers, setMarkers] = useState<any[]>([])

  // Load Goong Maps script
  useEffect(() => {
    if (!mapLoaded) {
      const script = document.createElement("script")
      script.src = "https://cdn.jsdelivr.net/npm/@goongmaps/goong-js@1.0.9/dist/goong-js.js"
      script.async = true
      script.onload = () => {
        const linkEl = document.createElement("link")
        linkEl.href = "https://cdn.jsdelivr.net/npm/@goongmaps/goong-js@1.0.9/dist/goong-js.css"
        linkEl.rel = "stylesheet"
        document.head.appendChild(linkEl)
        setMapLoaded(true)
      }
      document.body.appendChild(script)
    }
  }, [mapLoaded])

  // Initialize map
  useEffect(() => {
    if (mapLoaded && mapRef.current && !map && typeof window !== "undefined") {
      try {
        if (!GOONG_MAP_KEY) {
          console.error("Goong Maps API key is missing")
          return
        }
        window.goongjs.accessToken = GOONG_MAP_KEY
        // Default center: HCM
        const defaultCenter = [106.7, 10.8]
        setTimeout(() => {
          if (mapRef.current) {
            const goongMap = new window.goongjs.Map({
              container: mapRef.current,
              style: "https://tiles.goong.io/assets/goong_map_web.json",
              center: defaultCenter,
              zoom: 12,
            })
            goongMap.on("load", () => {
              goongMap.resize()
              addHospitalMarkers(goongMap)
              fitMapToHospitals(goongMap)
            })
            setMap(goongMap)
          }
        }, 100)
      } catch (error) {
        console.error("Error initializing Goong Maps:", error)
      }
    }
  }, [mapLoaded, map, hospitals])

  // Add hospital markers
  const addHospitalMarkers = (goongMap: any) => {
    markers.forEach(marker => marker.remove())
    const newMarkers: any[] = []
    hospitals.forEach(hospital => {
      if (!hospital.latitude || !hospital.longitude) return
      try {
        const markerElement = document.createElement('div')
        markerElement.className = `w-12 h-12 bg-white rounded-full border-2 border-blue-500 shadow-lg flex items-center justify-center cursor-pointer overflow-hidden`
        
        // Sử dụng logo bệnh viện nếu có, không thì dùng SVG fallback
        if (hospital.logo) {
          markerElement.innerHTML = `<img src="${hospital.logo}" alt="${hospital.name}" class="w-full h-full object-cover rounded-full" />`
        } else {
          markerElement.innerHTML = `<svg class="w-6 h-6 text-blue-500 fill-current" viewBox="0 0 24 24"><path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-5 14h-4v-4H8l4-4 4 4h-2v4z"/></svg>`
        }
        
        const popup = new window.goongjs.Popup({ offset: 25 }).setHTML(`
          <div class="p-3 min-w-[200px]">
            <div class="flex items-center mb-2">
              ${hospital.logo ? `<img src="${hospital.logo}" alt="${hospital.name}" class="w-8 h-8 object-cover rounded-full mr-2" />` : ''}
              <h3 class="font-semibold text-sm">${hospital.name}</h3>
            </div>
            <p class="text-xs text-gray-600 mb-2">${hospital.address}</p>
            <div class="flex items-center justify-between">
              <span class="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">${hospital.type}</span>
              <div class="flex items-center">
                <svg class="w-3 h-3 text-yellow-400 fill-current" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                <span class="text-xs ml-1">${hospital.rating || 'N/A'}</span>
              </div>
            </div>
          </div>
        `)
        const marker = new window.goongjs.Marker(markerElement)
          .setLngLat([hospital.longitude, hospital.latitude])
          .setPopup(popup)
          .addTo(goongMap)
        newMarkers.push(marker)
      } catch (error) {
        console.error("Error creating marker for hospital:", hospital.name, error)
      }
    })
    setMarkers(newMarkers)
  }

  // Fit map to show all hospitals
  const fitMapToHospitals = (goongMap: any) => {
    if (!goongMap || hospitals.length === 0) return
    const validHospitals = hospitals.filter(h => h.latitude && h.longitude)
    if (validHospitals.length === 0) return
    const bounds = new window.goongjs.LngLatBounds()
    validHospitals.forEach(hospital => {
      bounds.extend([hospital.longitude!, hospital.latitude!])
    })
    goongMap.fitBounds(bounds, { padding: 50, maxZoom: 15 })
  }

  // Update markers and fit when hospitals or selected hospital changes
  useEffect(() => {
    if (map && hospitals.length > 0) {
      addHospitalMarkers(map)
      fitMapToHospitals(map)
    }
  }, [map, hospitals])

  // Handle resize events
  useEffect(() => {
    const handleResize = () => { if (map) map.resize() }
    window.addEventListener("resize", handleResize)
    if (map) { setTimeout(() => { map.resize() }, 200) }
    return () => { window.removeEventListener("resize", handleResize) }
  }, [map])

  if (!GOONG_MAP_KEY) {
    return (
      <div className={`relative ${className}`} style={{ height }}>
        <div className="flex items-center justify-center h-full bg-gray-100 rounded-lg border-2 border-dashed border-gray-300">
          <div className="text-center p-6">
            <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-sm font-medium text-gray-600 mb-2">Bản đồ không khả dụng</p>
            <p className="text-xs text-gray-500 mb-3">Thiếu NEXT_PUBLIC_MAP_GOONG_KEY</p>
            <div className="text-xs text-gray-400 bg-gray-50 p-2 rounded font-mono">
              Thêm vào .env.local:<br/>
              NEXT_PUBLIC_MAP_GOONG_KEY=your_key
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={`relative ${className}`} style={{ height }}>
      {!mapLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100 rounded-lg">
          <div className="flex flex-col items-center space-y-2">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            <p className="text-sm text-gray-600">Đang tải bản đồ...</p>
          </div>
        </div>
      )}
      <div ref={mapRef} className="w-full h-full rounded-lg overflow-hidden" style={{ minHeight: "100%" }} />
    </div>
  )
}

declare global {
  interface Window {
    goongjs: any
  }
} 