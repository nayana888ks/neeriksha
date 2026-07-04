import { type NextRequest, NextResponse } from "next/server"
import { visitorsStore } from "@/lib/storage"

export async function GET(request: NextRequest) {
  try {
    return NextResponse.json({
      success: true,
      totalVisitors: visitorsStore.length,
    })
  } catch (error) {
    console.error("[v0] Get visitor count error:", error)
    return NextResponse.json({ success: false, message: "Failed to fetch visitor count" }, { status: 500 })
  }
}
