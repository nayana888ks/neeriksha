"use client"

import { useRef, useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { MapPin, X } from "lucide-react"

interface LocationPickerProps {
  onLocationSelect: (lat: number, lng: number) => void
  onClose: () => void
  currentLat?: number
  currentLng?: number
}

export function LocationPicker({
  onLocationSelect,
  onClose,
  currentLat = 12.9716,
  currentLng = 77.5946,
}: LocationPickerProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const [selectedLat, setSelectedLat] = useState(currentLat)
  const [selectedLng, setSelectedLng] = useState(currentLng)
  const mapInstanceRef = useRef<any>(null)
  const markerRef = useRef<any>(null)

  useEffect(() => {
    // Dynamically load Leaflet
    const loadMap = async () => {
      const L = (await import("leaflet")).default

      // Load CSS
      const link = document.createElement("link")
      link.rel = "stylesheet"
      link.href = "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css"
      document.head.appendChild(link)

      if (!mapRef.current) return

      const map = L.map(mapRef.current).setView([selectedLat, selectedLng], 18)

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap contributors",
        maxZoom: 19,
      }).addTo(map)

      // Add draggable marker
      const marker = L.marker([selectedLat, selectedLng], { draggable: true }).addTo(map)

      marker.on("dragend", () => {
        const pos = marker.getLatLng()
        setSelectedLat(pos.lat)
        setSelectedLng(pos.lng)
        console.log("[v0] Marker moved to:", pos.lat, pos.lng)
      })

      map.on("click", (e: any) => {
        marker.setLatLng(e.latlng)
        setSelectedLat(e.latlng.lat)
        setSelectedLng(e.latlng.lng)
        console.log("[v0] Map clicked at:", e.latlng.lat, e.latlng.lng)
      })

      mapInstanceRef.current = map
      markerRef.current = marker
    }

    loadMap()

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove()
        mapInstanceRef.current = null
      }
    }
  }, [])

  const handleConfirm = () => {
    console.log("[v0] Location picker confirmed:", selectedLat, selectedLng)
    onLocationSelect(selectedLat, selectedLng)
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5" />
            <h2 className="text-lg font-semibold">Select Location</h2>
          </div>
          <button onClick={onClose} className="hover:bg-muted p-1 rounded">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Map Container */}
        <div ref={mapRef} className="flex-1 min-h-96 bg-muted" />

        {/* Coordinates Display */}
        <div className="p-4 bg-muted/50 border-t">
          <div className="flex gap-4 mb-4">
            <div className="flex-1">
              <p className="text-xs text-muted-foreground mb-1">Latitude</p>
              <p className="font-mono text-sm">{selectedLat.toFixed(6)}</p>
            </div>
            <div className="flex-1">
              <p className="text-xs text-muted-foreground mb-1">Longitude</p>
              <p className="font-mono text-sm">{selectedLng.toFixed(6)}</p>
            </div>
          </div>

          <div className="flex gap-3">
            <Button variant="outline" onClick={onClose} className="flex-1 bg-transparent">
              Cancel
            </Button>
            <Button onClick={handleConfirm} className="flex-1">
              Confirm Location
            </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}
