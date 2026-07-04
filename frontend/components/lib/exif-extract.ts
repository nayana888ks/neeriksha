import piexif from "piexif"

interface ExifGPSData {
  latitude: number | null
  longitude: number | null
  hasGPS: boolean
}

export const extractGPSFromExif = async (file: File): Promise<ExifGPSData> => {
  return new Promise((resolve) => {
    const reader = new FileReader()

    reader.onload = (e) => {
      try {
        const arrayBuffer = e.target?.result as ArrayBuffer
        const uint8Array = new Uint8Array(arrayBuffer)

        const data = piexif.load(uint8Array)

        if (data.GPS && data.GPS[piexif.GPSIFD.GPSLatitude] && data.GPS[piexif.GPSIFD.GPSLongitude]) {
          const gpsLatitude = data.GPS[piexif.GPSIFD.GPSLatitude]
          const gpsLongitude = data.GPS[piexif.GPSIFD.GPSLongitude]
          const gpsLatitudeRef = data.GPS[piexif.GPSIFD.GPSLatitudeRef]
          const gpsLongitudeRef = data.GPS[piexif.GPSIFD.GPSLongitudeRef]

          // Convert from DMS (Degrees, Minutes, Seconds) to decimal coordinates
          let latitude =
            gpsLatitude[0][0] / gpsLatitude[0][1] +
            gpsLatitude[1][0] / gpsLatitude[1][1] / 60 +
            gpsLatitude[2][0] / gpsLatitude[2][1] / 3600

          let longitude =
            gpsLongitude[0][0] / gpsLongitude[0][1] +
            gpsLongitude[1][0] / gpsLongitude[1][1] / 60 +
            gpsLongitude[2][0] / gpsLongitude[2][1] / 3600

          // Apply sign based on reference (N/S for latitude, E/W for longitude)
          if (gpsLatitudeRef === "S") latitude = -latitude
          if (gpsLongitudeRef === "W") longitude = -longitude

          resolve({
            latitude,
            longitude,
            hasGPS: true,
          })
        } else {
          resolve({
            latitude: null,
            longitude: null,
            hasGPS: false,
          })
        }
      } catch (error) {
        console.error("[v0] EXIF extraction failed:", error)
        resolve({
          latitude: null,
          longitude: null,
          hasGPS: false,
        })
      }
    }

    reader.readAsArrayBuffer(file)
  })
}
