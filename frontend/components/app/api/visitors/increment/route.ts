import { type NextRequest, NextResponse } from "next/server"
import { visitorsStore } from "@/lib/storage"

interface VisitorSession {
  sessionId: string
  timestamp: number
}

// Store active sessions to prevent double counting
const activeSessions: Set<string> = new Set()

export async function POST(request: NextRequest) {
  try {
    const { sessionId } = await request.json()

    if (activeSessions.has(sessionId)) {
      return NextResponse.json({
        success: true,
        message: "Session already counted",
        totalVisitors: visitorsStore.length,
      })
    }

    activeSessions.add(sessionId)
    const newVisitor: VisitorSession = {
      sessionId,
      timestamp: Date.now(),
    }
    visitorsStore.push(newVisitor)

    const twentyFourHoursAgo = Date.now() - 24 * 60 * 60 * 1000
    const currentIndex = visitorsStore.findIndex((v: VisitorSession) => v.timestamp > twentyFourHoursAgo)

    return NextResponse.json({
      success: true,
      message: "Visitor count incremented",
      totalVisitors: visitorsStore.length,
    })
  } catch (error) {
    console.error("[v0] Increment visitor error:", error)
    return NextResponse.json({ success: false, message: "Failed to increment visitor count" }, { status: 500 })
  }
}
