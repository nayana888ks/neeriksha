import { type NextRequest, NextResponse } from "next/server"
import { allIssuesStore } from "@/lib/storage"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { photo, location, description, reporterType, userId, reporterEmail } = body

    const dummyPriorities = ["High", "Medium", "Low"]
    const randomPriority = dummyPriorities[Math.floor(Math.random() * dummyPriorities.length)]

    const locationDisplay = location.name || `${location.lat}, ${location.lng}`

    const newIssue = {
      id: Date.now().toString(),
      _id: Date.now().toString(),
      photo,
      location: locationDisplay,
      latitude: location.lat,
      longitude: location.lng,
      city: location.city || "N/A",
      state: location.state || "N/A",
      formattedAddress: location.formattedAddress || locationDisplay,
      createdAt: new Date().toISOString(),
      date: new Date().toISOString(), // keep date field for backwards compatibility
      description,
      status: "Pending",
      title: description || "Reported Issue",
      category: "Others",
      priority: randomPriority,
      reporterType,
      userId,
      reporterEmail,
    }

    allIssuesStore.push(newIssue)

    return NextResponse.json({
      success: true,
      message: "Issue recorded successfully",
      issue: newIssue,
    })
  } catch (error) {
    console.error("[v0] Report error:", error)
    return NextResponse.json({ success: false, message: "Failed to report issue" }, { status: 500 })
  }
}

export async function GET(request: NextRequest) {
  try {
    return NextResponse.json(allIssuesStore)
  } catch (error) {
    return NextResponse.json({ success: false, message: "Failed to fetch issues" }, { status: 500 })
  }
}
