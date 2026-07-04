import { type NextRequest, NextResponse } from "next/server"
import { allIssuesStore } from "@/lib/storage"

export async function GET(request: NextRequest) {
  try {
    const userId = request.nextUrl.searchParams.get("userId")

    if (!userId) {
      return NextResponse.json({ success: false, message: "User ID required" }, { status: 400 })
    }

    const userIssues = allIssuesStore.filter((issue) => issue.userId === userId)
    return NextResponse.json(userIssues)
  } catch (error) {
    console.error("[v0] User issues error:", error)
    return NextResponse.json({ success: false, message: "Failed to fetch user issues" }, { status: 500 })
  }
}
