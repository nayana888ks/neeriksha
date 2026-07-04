import { type NextRequest, NextResponse } from "next/server"
import { createIssue, updateIssueStatus } from "@/lib/issuesStore"

type RouteContext = { params: Promise<{ id: string }> }

const update = async (request: NextRequest, context: RouteContext) => {
  try {
    const body = await request.json()
    const { status, priority, resolvedPhoto, fallbackIssue } = body
    const { id } = await context.params

    let issue = updateIssueStatus(id, status, priority, resolvedPhoto)

    if (!issue && fallbackIssue?.userId) {
      createIssue({
        backendId: fallbackIssue._id || fallbackIssue.backendId || id,
        userId: String(fallbackIssue.userId),
        reporterType: fallbackIssue.reporterType,
        reporterName: fallbackIssue.reporterName,
        title: fallbackIssue.title || fallbackIssue.description || "Issue",
        description: fallbackIssue.description || "",
        photoUrl: fallbackIssue.photoUrl || fallbackIssue.photo || null,
        location: fallbackIssue.location || null,
        latitude: fallbackIssue.latitude,
        longitude: fallbackIssue.longitude,
        formattedAddress: typeof fallbackIssue.location === "string" ? fallbackIssue.location : undefined,
        status,
        priority,
      })

      issue = updateIssueStatus(id, status, priority, resolvedPhoto)
    }

    if (!issue) {
      return NextResponse.json({ success: false, message: "Issue not found" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      message: "Status updated successfully",
      issue,
    })
  } catch (error) {
    return NextResponse.json({ success: false, message: "Failed to update status" }, { status: 500 })
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  return update(request, context)
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  return update(request, context)
}
