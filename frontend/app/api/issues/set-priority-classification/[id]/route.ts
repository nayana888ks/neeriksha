import { type NextRequest, NextResponse } from "next/server"
import { updateIssue } from "@/lib/issuesStore"

type RouteContext = { params: Promise<{ id: string }> }

export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    const body = await request.json()
    const { priority, classification, category } = body
    const { id } = await context.params
    const issue = updateIssue(id, {
      priority,
      classification: classification ?? category,
    })

    if (!issue) {
      return NextResponse.json({ success: false, message: "Issue not found" }, { status: 404 })
    }

    return NextResponse.json(
      {
        success: true,
        message: "Priority and classification updated",
        issue,
      },
    )
  } catch (error) {
    return NextResponse.json({ success: false, message: "Failed to update priority/classification" }, { status: 500 })
  }
}
