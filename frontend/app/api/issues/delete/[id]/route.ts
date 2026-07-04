import { type NextRequest, NextResponse } from "next/server"
import { deleteIssue } from "@/lib/issuesStore"

type RouteContext = { params: Promise<{ id: string }> }

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params

    const success = deleteIssue(id)

    if (!success) {
      return NextResponse.json({ success: false, message: "Issue not found" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      message: "Issue deleted successfully",
    })
  } catch (error) {
    console.error("[v0] Delete error:", error)
    return NextResponse.json({ success: false, message: "Failed to delete issue" }, { status: 500 })
  }
}
