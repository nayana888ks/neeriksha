"use client"

import { useCallback, useEffect, useRef, useState } from "react"

interface LocationData {
  lat: number
  lng: number
  name?: string
  locality?: string
  city?: string
  state?: string
  formattedAddress?: string
  accuracy?: number
}

interface LocationState {
  coordinates: { lat: number; lng: number } | null
  location: LocationData | null
  loading: boolean
  error: string | null
  accuracy: number | null
}

export function useCurrentLocation() {
  const [state, setState] = useState<LocationState>({
    coordinates: null,
    location: null,
    loading: false,
    error: null,
    accuracy: null,
  })

  const timeoutRef = useRef<NodeJS.Timeout | null>(null)
  const watchIdRef = useRef<number | null>(null)

  const reverseGeocode = useCallback(async (lat: number, lng: number): Promise<LocationData | null> => {
    try {
      const response = await fetch("/api/geocode/reverse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ latitude: lat, longitude: lng }),
      })

      if (response.ok) {
        const data = await response.json()
        if (data.success && data.location) {
          return {
            lat,
            lng,
            name: data.location.placeName,
            locality: data.location.locality,
            city: data.location.city,
            state: data.location.state,
            formattedAddress: data.location.formattedAddress,
          }
        }
      }
    } catch (error) {
      console.error("[v0] Geocoding error:", error)
    }

    return {
      lat,
      lng,
      name: `Location (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
      locality: "N/A",
      city: "N/A",
      state: "N/A",
    }
  }, [])

  const getLocation = useCallback(
    (enableHighAccuracy = true, timeout = 30000) => {
      return new Promise<LocationState>((resolve) => {
        if (!navigator.geolocation) {
          const errorMsg = "Geolocation is not supported by this browser"
          console.error(`[v0] ❌ ${errorMsg}`)
          setState((prev) => ({ ...prev, error: errorMsg, loading: false }))
          resolve({ ...state, error: errorMsg, loading: false })
          return
        }

        setState((prev) => ({ ...prev, loading: true, error: null }))

        const options = { enableHighAccuracy, timeout, maximumAge: 0 }

        const onSuccess = async (pos: GeolocationPosition) => {
          if (timeoutRef.current) clearTimeout(timeoutRef.current)

          const lat = pos.coords.latitude
          const lng = pos.coords.longitude
          const accuracy = pos.coords.accuracy

          console.log(`[v0] ✅ Got GPS coordinates`)
          console.log(`[v0] Latitude: ${lat}`)
          console.log(`[v0] Longitude: ${lng}`)
          console.log(`[v0] Accuracy: ${accuracy}m`)

          const locationData = await reverseGeocode(lat, lng)

          const newState: LocationState = {
            coordinates: { lat, lng },
            location: { ...locationData, accuracy },
            loading: false,
            error: null,
            accuracy,
          }

          setState(newState)
          resolve(newState)
        }

        const onError = (error: GeolocationPositionError) => {
          if (timeoutRef.current) clearTimeout(timeoutRef.current)

          console.error(`[v0] ❌ Geolocation error code: ${error.code}`)
          console.error(`[v0] Error message: ${error.message}`)

          let errorMsg = "Location permission denied"
          if (error.code === 1) {
            errorMsg = "Please enable location permissions in browser settings"
          } else if (error.code === 3) {
            errorMsg = "Location request timed out. Ensure GPS is enabled"
          } else if (error.code === 2) {
            errorMsg = "Position unavailable. Move to an open area with clear sky view"
          }

          const newState: LocationState = {
            ...state,
            loading: false,
            error: errorMsg,
          }

          setState(newState)
          resolve(newState)
        }

        timeoutRef.current = setTimeout(() => {
          console.warn("[v0] Geolocation taking longer than expected. GPS may need clear sky view")
        }, 15000)

        navigator.geolocation.getCurrentPosition(onSuccess, onError, options)
      })
    },
    [state, reverseGeocode],
  )

  const setManualLocation = useCallback(
    async (lat: number, lng: number) => {
      setState((prev) => ({ ...prev, loading: true }))

      const locationData = await reverseGeocode(lat, lng)

      const newState: LocationState = {
        coordinates: { lat, lng },
        location: locationData,
        loading: false,
        error: null,
        accuracy: null,
      }

      setState(newState)
      return newState
    },
    [reverseGeocode],
  )

  const clearLocation = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    if (watchIdRef.current) navigator.geolocation.clearWatch(watchIdRef.current)

    setState({
      coordinates: null,
      location: null,
      loading: false,
      error: null,
      accuracy: null,
    })
  }, [])

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
      if (watchIdRef.current) navigator.geolocation.clearWatch(watchIdRef.current)
    }
  }, [])

  return {
    ...state,
    getLocation,
    setManualLocation,
    clearLocation,
  }
}
