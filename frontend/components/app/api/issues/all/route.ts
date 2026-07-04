import { type NextRequest, NextResponse } from "next/server"
import { allIssuesStore } from "@/lib/storage"

export async function GET(request: NextRequest) {
  try {
    return NextResponse.json(allIssuesStore)
  } catch (error) {
    console.error("[v0] All issues error:", error)
    return NextResponse.json({ success: false, message: "Failed to fetch issues" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    allIssuesStore.push(body)
    return NextResponse.json({ success: true, issues: allIssuesStore })
  } catch (error) {
    console.error("[v0] All issues POST error:", error)
    return NextResponse.json({ success: false, message: "Failed to store issues" }, { status: 500 })
  }
}
