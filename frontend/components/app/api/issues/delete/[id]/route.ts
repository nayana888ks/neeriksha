import { type NextRequest, NextResponse } from "next/server"
import { allIssuesStore } from "@/lib/storage"

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = params.id

    const initialLength = allIssuesStore.length
    const index = allIssuesStore.findIndex((i) => i.id === id || i._id === id)

    if (index === -1) {
      return NextResponse.json({ success: false, message: "Issue not found" }, { status: 404 })
    }

    allIssuesStore.splice(index, 1)

    return NextResponse.json({
      success: true,
      message: "Issue deleted successfully",
    })
  } catch (error) {
    console.error("[v0] Delete error:", error)
    return NextResponse.json({ success: false, message: "Failed to delete issue" }, { status: 500 })
  }
}
