"use client"
import { useRef, useState, useEffect } from "react"
import type React from "react"
import { useRouter } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { useCurrentLocation } from "@/lib/useCurrentLocation"
import { extractGpsFromFile } from "@/lib/exif"

interface LocationData {
  lat: number
  lng: number
}

export default function QuickReport() {
  const router = useRouter()
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [photo, setPhoto] = useState<string | null>(null)
  const [location, setLocation] = useState<LocationData | null>(null)
  const [date, setDate] = useState<string>("")
  const [description, setDescription] = useState("")
  const [message, setMessage] = useState("")
  const [photoSource, setPhotoSource] = useState<"camera" | "file" | null>(null)
  const [accuracy, setAccuracy] = useState<number | null>(null)

  const { coords, loading: locating, error: locationError, requestLocation } = useCurrentLocation()

  const startCamera = async () => {
    try {
      const userStream = await navigator.mediaDevices.getUserMedia({ video: true })
      setStream(userStream)
      if (videoRef.current) {
        videoRef.current.srcObject = userStream
      }
      setMessage("Camera started! You can now capture a photo.")
    } catch (err) {
      alert("Please allow camera access in your browser settings.")
    }
  }

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream
    }
  }, [stream])

  const capturePhoto = () => {
    if (!videoRef.current) return
    const canvas = document.createElement("canvas")
    canvas.width = videoRef.current.videoWidth
    canvas.height = videoRef.current.videoHeight
    const ctx = canvas.getContext("2d")
    if (ctx) ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height)
    const dataUrl = canvas.toDataURL("image/png")
    setPhoto(dataUrl)
    setPhotoSource("camera")
    if (stream) {
      stream.getTracks().forEach((track) => track.stop())
      setStream(null)
    }

    setLocation(null)
    setAccuracy(null)
    setDate("")
    setMessage("Fetching current coordinates...")

    requestLocation()
  }

  useEffect(() => {
    if (coords && photoSource === "camera") {
      setLocation({ lat: coords.lat, lng: coords.lng })
      setAccuracy(coords.accuracy ?? null)
      setDate(new Date().toLocaleString())
      setMessage("Photo captured successfully with location details.")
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
      setMessage("Photo location extracted from EXIF metadata!")
    } else {
      console.log("[v0] No GPS metadata in photo")
      setLocation(null)
      setAccuracy(null)
      setMessage("No location data found in this photo")
    }
  }

  const handleSubmit = async () => {
    if (!photo) {
      alert("Please capture or upload a photo first.")
      return
    }

    setMessage("Submitting issue...")

    const userData = localStorage.getItem("user")
    const userId = userData ? JSON.parse(userData)._id || JSON.parse(userData).id : null
    const reporterEmail = userData ? JSON.parse(userData).email : null

    const payload = {
      photo,
      location: location || { lat: 0, lng: 0 },
      date,
      description,
      reporterType: userId ? "registered" : "anonymous",
      userId,
      reporterEmail,
    }

    try {
      const res = await fetch("/api/issues/report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      if (res.ok) {
        setMessage("Issue submitted successfully!")
        setTimeout(() => {
          if (userId) {
            router.push("/user/dashboard")
          } else {
            setPhoto(null)
            setDescription("")
          }
        }, 1500)
      } else {
        setMessage("Failed to submit. Try again.")
      }
    } catch {
      setMessage("Network error.")
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <div className="sticky top-0 z-50 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shadow-sm">
        <h1 className="text-2xl font-bold text-blue-700">Quick Report</h1>
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          aria-label="Go back"
        >
          <ArrowLeft size={20} />
          <span className="text-sm font-medium">Back</span>
        </button>
      </div>

      <div className="p-6 flex flex-col items-center gap-4">
        <div className="flex flex-wrap justify-center gap-6 mt-4">
          <div className="flex flex-col items-center gap-2">
            {!stream && !photo && (
              <button
                onClick={startCamera}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 font-medium"
              >
                Open Camera
              </button>
            )}

            <video
              ref={videoRef}
              autoPlay
              playsInline
              className="w-72 h-52 border-2 border-gray-400 rounded-md bg-black"
            />

            {stream && (
              <button
                onClick={capturePhoto}
                className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 font-medium disabled:opacity-50"
                disabled={locating}
              >
                {locating ? "Getting Location..." : "Click"}
              </button>
            )}

            {photo && (
              <div className="flex flex-col items-center">
                <img
                  src={photo || "/placeholder.svg"}
                  alt="Captured"
                  className="w-72 h-52 border rounded-md shadow-md"
                />
                <div className="text-sm text-gray-600 mt-2 text-center">
                  {location && location.lat !== 0 && location.lng !== 0 ? (
                    <>
                      <p>Latitude: {location.lat.toFixed(6)}</p>
                      <p>Longitude: {location.lng.toFixed(6)}</p>
                      {accuracy != null && <p>Accuracy: {Math.round(accuracy)} m</p>}
                    </>
                  ) : message === "No location data found in this photo" ? (
                    <p className="text-gray-500">{message}</p>
                  ) : null}
                  <p className="text-xs text-gray-400 mt-1">
                    {date}
                    {photoSource === "camera" && <span> (Camera)</span>}
                    {photoSource === "file" && <span> (EXIF)</span>}
                  </p>
                </div>
                <button onClick={() => setPhoto(null)} className="text-blue-600 text-sm underline mt-1 font-medium">
                  Retake
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-col items-center">
            <label className="bg-gray-200 px-6 py-2 rounded-md cursor-pointer hover:bg-gray-300 font-medium">
              Choose File
              <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>
        </div>

        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Description (optional)"
          className="border border-gray-300 p-3 rounded-md w-80 mt-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
        ></textarea>

        <button
          onClick={handleSubmit}
          className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 mt-2 font-medium"
        >
          Submit Issue
        </button>

        {message && <p className="text-gray-700 text-sm mt-3 text-center max-w-md">{message}</p>}
      </div>
    </div>
  )
}
