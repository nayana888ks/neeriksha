"use client"

import type React from "react"
import { useRef, useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useCurrentLocation } from "@/lib/useCurrentLocation"
import { extractGpsFromFile } from "@/lib/exif"

interface LocationData {
  lat: number
  lng: number
}

interface AddressData {
  street: string
  area: string
  city: string
  state: string
  fullAddress: string
}

export default function ReportIssuePage() {
  const router = useRouter()
  const videoRef = useRef<HTMLVideoElement>(null)
  const [photo, setPhoto] = useState<string | null>(null)
  const [cameraActive, setCameraActive] = useState(false)
  const [location, setLocation] = useState<LocationData | null>(null)
  const [address, setAddress] = useState<AddressData | null>(null)
  const [date, setDate] = useState("")
  const [description, setDescription] = useState("")
  const [photoSource, setPhotoSource] = useState<"camera" | "file" | null>(null)
  const [message, setMessage] = useState("")
  const [accuracy, setAccuracy] = useState<number | null>(null)
  const [reverseGeocodingLoading, setReverseGeocodingLoading] = useState(false)

  const { coords, loading: locating, error: locationError, requestLocation } = useCurrentLocation()

  // Reverse geocode coordinates to get human-readable address
  const getReverseGeocodeAddress = async (lat: number, lng: number) => {
    try {
      setReverseGeocodingLoading(true)
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`
      )
      const data = await response.json()
      
      console.log("Nominatim response:", data)
      
      const addressObj = data.address || {}
      
      // Extract detailed address components
      const street = addressObj.road || addressObj.building || addressObj.house || ""
      const area = addressObj.suburb || addressObj.residential || addressObj.village || ""
      const city = addressObj.city || addressObj.town || addressObj.county || ""
      const state = addressObj.state || addressObj.region || ""
      
      // Build full formatted address
      const parts = []
      if (street) parts.push(street)
      if (area) parts.push(area)
      if (city) parts.push(city)
      if (state) parts.push(state)
      
      const fullAddress = parts.length > 0 ? parts.join(", ") : `${lat.toFixed(4)}, ${lng.toFixed(4)}`
      
      const addressData: AddressData = {
        street,
        area,
        city,
        state,
        fullAddress,
      }
      
      setAddress(addressData)
      console.log("Address data:", addressData)
      setReverseGeocodingLoading(false)
      return addressData
    } catch (err) {
      console.error("Error reverse geocoding:", err)
      setReverseGeocodingLoading(false)
      return null
    }
  }

  const openCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true })
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
        setCameraActive(true)
      }
    } catch (err) {
      alert("Please allow camera access in browser settings.")
    }
  }

  const capturePhoto = async () => {
    const video = videoRef.current
    if (!video) return

    const canvas = document.createElement("canvas")
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const ctx = canvas.getContext("2d")
    ctx?.drawImage(video, 0, 0, canvas.width, canvas.height)
    const image = canvas.toDataURL("image/png")

    setPhoto(image)
    setPhotoSource("camera")
    setCameraActive(false)
    video.srcObject && (video.srcObject as MediaStream).getTracks().forEach((t) => t.stop())

    setDate(new Date().toLocaleString())
    setMessage("Fetching current coordinates...")

    requestLocation()
  }

  useEffect(() => {
    if (coords && photoSource === "camera") {
      setLocation({ lat: coords.lat, lng: coords.lng })
      setAccuracy(coords.accuracy ?? null)
      setMessage("📍 Location captured! Getting address details...")
      
      // Get reverse geocoded address
      getReverseGeocodeAddress(coords.lat, coords.lng)
    }
  }, [coords, photoSource])

  useEffect(() => {
    if (locationError && photoSource === "camera") {
      setMessage(`Location Error: ${locationError}`)
    }
  }, [locationError, photoSource])

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setPhotoSource("file")
    const reader = new FileReader()
    reader.onloadend = () => setPhoto(reader.result as string)
    reader.readAsDataURL(file)
    setDate(new Date().toLocaleString())

    console.log("[v0] Checking file for EXIF GPS metadata...")
    const result = await extractGpsFromFile(file)

    if (result.hasGps && result.lat != null && result.lng != null) {
      console.log("[v0] GPS found in EXIF:", result.lat, result.lng)
      setLocation({ lat: result.lat, lng: result.lng })
      setAccuracy(null)
      setMessage("📍 Location extracted from photo! Getting address details...")
      
      // Get reverse geocoded address
      await getReverseGeocodeAddress(result.lat, result.lng)
    } else {
      console.log("[v0] No GPS metadata in photo")
      setLocation(null)
      setAddress(null)
      setAccuracy(null)
      setMessage("❌ No location data found in this photo. Please use Camera option instead.")
    }
  }

  const handleSubmit = async () => {
    if (!photo) return alert("Please capture or upload a photo.")
    if (!location || (location.lat === 0 && location.lng === 0)) {
      return alert("Please ensure photo has location data.")
    }

    try {
      // Get user from localStorage
      const userStr = localStorage.getItem("user")
      const user = userStr ? JSON.parse(userStr) : { _id: "anonymous", name: "Anonymous" }

      const response = await fetch("/api/issues/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          photo,
          location,
          description,
          reporterType: "user",
          userId: user._id || user.id || "anonymous",
          reporterEmail: user.email || "user@example.com",
          reporterName: user.name || "Anonymous",
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to report issue")
      }

      const data = await response.json()
      
      // Immediately redirect and show success
      alert(
        `Issue reported!\nLatitude: ${location.lat.toFixed(6)}\nLongitude: ${location.lng.toFixed(6)}${accuracy ? `\nAccuracy: ${Math.round(accuracy)}m` : ""}`,
      )
      router.push("/user/dashboard")
    } catch (error) {
      console.error("Error reporting issue:", error)
      alert("Failed to report issue. Please try again.")
    }
  }

  return (
    <div className="p-6 flex flex-col items-center gap-4">
      <div className="w-full flex items-center justify-between mb-4">
        <button
          onClick={() => router.push("/dashboard")}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-800 font-semibold"
        >
          Back
        </button>
      </div>

      <h1 className="text-xl font-bold text-blue-700 mb-2">Report Issue</h1>

      <div className="flex flex-wrap justify-center items-start gap-6 mt-2">
        <div className="flex flex-col items-center gap-2">
          {!cameraActive && !photo && (
            <button
              onClick={openCamera}
              className="bg-blue-600 text-white px-8 py-4 text-lg rounded-lg hover:bg-blue-700 font-semibold disabled:opacity-50"
              disabled={locating}
            >
              Camera
            </button>
          )}
          {cameraActive && (
            <>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                className="w-72 h-52 border-2 border-gray-400 rounded-md bg-black"
              />
              <button
                onClick={capturePhoto}
                className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50"
                disabled={locating}
              >
                {locating ? "Getting Location..." : "Click"}
              </button>
            </>
          )}
          {photo && (
            <div className="flex flex-col items-center gap-3">
              <img src={photo || "/placeholder.svg"} alt="Captured" className="w-72 h-52 border rounded-md shadow-md" />
              
              {/* Address Display */}
              {address && (
                <div className="w-72 bg-gradient-to-r from-blue-50 to-cyan-50 border-2 border-blue-300 rounded-lg p-4 shadow-md">
                  <p className="text-xs font-semibold text-blue-700 uppercase tracking-wide mb-2">📍 Location Details</p>
                  
                  {/* Full Address */}
                  <p className="text-sm font-bold text-gray-800 mb-3 leading-relaxed">
                    {address.fullAddress}
                  </p>
                  
                  {/* Detailed Components */}
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {address.street && (
                      <div className="bg-white rounded p-2 border border-blue-200">
                        <p className="font-semibold text-blue-700">Street</p>
                        <p className="text-gray-700">{address.street}</p>
                      </div>
                    )}
                    {address.area && (
                      <div className="bg-white rounded p-2 border border-blue-200">
                        <p className="font-semibold text-blue-700">Area</p>
                        <p className="text-gray-700">{address.area}</p>
                      </div>
                    )}
                    {address.city && (
                      <div className="bg-white rounded p-2 border border-blue-200">
                        <p className="font-semibold text-blue-700">City</p>
                        <p className="text-gray-700">{address.city}</p>
                      </div>
                    )}
                    {address.state && (
                      <div className="bg-white rounded p-2 border border-blue-200">
                        <p className="font-semibold text-blue-700">State</p>
                        <p className="text-gray-700">{address.state}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}
              
              {/* Loading State */}
              {reverseGeocodingLoading && (
                <div className="text-center">
                  <p className="text-sm text-blue-600 font-semibold animate-pulse">🔄 Getting address details...</p>
                </div>
              )}
              
              {/* Coordinates Only (if no address available) */}
              {!address && location && location.lat !== 0 && location.lng !== 0 && !reverseGeocodingLoading && (
                <p className="text-sm text-gray-700 mt-4 p-3 bg-yellow-50 border border-yellow-300 rounded text-center">
                  🔄 Fetching address details... Please wait.
                </p>
              )}
              
              {/* Error Message */}
              {message === "❌ No location data found in this photo. Please use Camera option instead." && (
                <p className="text-sm text-red-500 mt-1">{message}</p>
              )}
              
              <div className="flex gap-2 mt-2">
                <button onClick={() => setPhoto(null)} className="text-blue-600 underline text-sm">
                  Retake
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-col items-center gap-2">
          <label className="bg-gray-200 px-8 py-4 text-lg rounded-md cursor-pointer hover:bg-gray-300 font-semibold">
            Choose File
            <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
          </label>
        </div>
      </div>

      <textarea
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        placeholder="Description (optional)"
        className="border p-2 rounded-md w-80 mt-2"
      />

      <button onClick={handleSubmit} className="bg-green-500 text-white px-6 py-2 rounded-lg hover:bg-green-600 mt-2">
        Submit Issue
      </button>

      {message && <p className="text-gray-700 text-sm mt-3 text-center max-w-md">{message}</p>}
    </div>
  )
}
