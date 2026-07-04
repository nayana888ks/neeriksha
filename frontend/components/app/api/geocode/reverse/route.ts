import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { latitude, longitude } = await request.json()

    if (!latitude || !longitude) {
      return NextResponse.json({ success: false, message: "Latitude and longitude required" }, { status: 400 })
    }

    // Using OpenStreetMap's Nominatim API (free, no API key required)
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`,
      {
        headers: {
          "User-Agent": "Neeriksha-App/1.0",
        },
      },
    )

    if (!response.ok) {
      throw new Error("Geocoding API failed")
    }

    const data = await response.json()

    const address = data.address || {}
    const locationName = {
      // Try to get the most specific location name
      placeName:
        data.name || address.hospital || address.school || address.shop || address.building || "Unknown Location",
      locality: address.suburb || address.city_district || address.locality || "N/A",
      city: address.city || address.county || "N/A",
      state: address.state || "N/A",
      country: address.country || "N/A",
      // Keep coordinates as fallback
      latitude,
      longitude,
      formattedAddress: data.display_name || "N/A",
    }

    return NextResponse.json({
      success: true,
      location: locationName,
    })
  } catch (error) {
    console.error("[v0] Reverse geocoding error:", error)

    const { latitude, longitude } = await request.json().catch(() => ({ latitude: 0, longitude: 0 }))
    return NextResponse.json({
      success: true,
      location: {
        placeName: "Location",
        locality: "N/A",
        city: "N/A",
        state: "N/A",
        country: "N/A",
        latitude,
        longitude,
        formattedAddress: `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
      },
    })
  }
}
