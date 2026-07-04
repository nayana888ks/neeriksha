import exifr from "exifr"

export async function extractGpsFromFile(file: File): Promise<{
  hasGps: boolean
  lat?: number
  lng?: number
  error?: string
}> {
  try {
    const gps = await exifr.gps(file)
    if (!gps || gps.latitude == null || gps.longitude == null) {
      return { hasGps: false }
    }
    return {
      hasGps: true,
      lat: gps.latitude,
      lng: gps.longitude,
    }
  } catch (err: any) {
    console.error("EXIF GPS error:", err)
    return { hasGps: false, error: err.message ?? "Unknown EXIF error" }
  }
}
