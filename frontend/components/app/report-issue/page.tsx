"use client"

import type React from "react"
import { useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { useCurrentLocation } from "@/lib/useCurrentLocation"
import { extractGpsFromFile } from "@/lib/exif"

interface LocationData {
  lat: number
  lng: number
}

export default function ReportIssuePage() {
  const router = useRouter()
  const videoRef = useRef<HTMLVideoElement>(null)
  const [photo, setPhoto] = useState<string | null>(null)
  const [cameraActive, setCameraActive] = useState(false)
  const [location, setLocation] = useState<LocationData | null>(null)
  const [date, setDate] = useState("")
  const [description, setDescription] = useState("")
  const [photoSource, setPhotoSource] = useState<"camera" | "file" | null>(null)
  const [message, setMessage] = useState("")
  const [accuracy, setAccuracy] = useState<number | null>(null)

  const { coords, loading: locating, error: locationError, requestLocation } = useCurrentLocation()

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

  useState(() => {
    if (coords && photoSource === "camera") {
      setLocation({ lat: coords.lat, lng: coords.lng })
      setAccuracy(coords.accuracy ?? null)
      setMessage("Photo captured successfully with location details.")
    }
  }, [coords, photoSource])

  useState(() => {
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
    if (!photo) return alert("Please capture or upload a photo.")
    if (!location || (location.lat === 0 && location.lng === 0)) {
      return alert("Please ensure photo has location data.")
    }

    const response = await fetch("/api/issues/report", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        photo,
        location,
        description,
        reporterType: "user",
        userId: "user123",
        reporterEmail: "user@example.com",
      }),
    })

    const currentTotal = Number.parseInt(localStorage.getItem("totalIssues") || "0", 10)
    const newTotal = currentTotal + 1
    localStorage.setItem("totalIssues", newTotal.toString())

    alert(
      `Issue reported!\nLatitude: ${location.lat.toFixed(6)}\nLongitude: ${location.lng.toFixed(6)}${accuracy ? `\nAccuracy: ${Math.round(accuracy)}m` : ""}`,
    )
    router.push("/dashboard")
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
            <div className="flex flex-col items-center">
              <img src={photo || "/placeholder.svg"} alt="Captured" className="w-72 h-52 border rounded-md shadow-md" />
              {location && location.lat !== 0 && location.lng !== 0 ? (
                <p className="text-sm text-gray-600 mt-1 text-center">
                  Latitude: {location.lat.toFixed(6)}
                  <br />
                  Longitude: {location.lng.toFixed(6)}
                  <br />
                  {accuracy != null && <>Accuracy: {Math.round(accuracy)} m</>}
                </p>
              ) : message === "No location data found in this photo" ? (
                <p className="text-sm text-gray-500 mt-1">{message}</p>
              ) : null}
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
