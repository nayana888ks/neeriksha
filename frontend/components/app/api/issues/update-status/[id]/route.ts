import { type NextRequest, NextResponse } from "next/server"
import { allIssuesStore } from "@/lib/storage"

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json()
    const { status, resolvedPhoto } = body
    const id = params.id

    const issueIndex = allIssuesStore.findIndex((i) => i.id === id || i._id === id)
    if (issueIndex === -1) {
      return NextResponse.json({ success: false, message: "Issue not found" }, { status: 404 })
    }

    allIssuesStore[issueIndex].status = status
    if (resolvedPhoto) {
      allIssuesStore[issueIndex].resolvedPhoto = resolvedPhoto
    }

    return NextResponse.json({
      success: true,
      message: "Status updated successfully",
      issue: allIssuesStore[issueIndex],
    })
  } catch (error) {
    return NextResponse.json({ success: false, message: "Failed to update status" }, { status: 500 })
  }
}
