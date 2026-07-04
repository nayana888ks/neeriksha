import { type NextRequest, NextResponse } from "next/server"

// In-memory storage
let allIssues: any[] = []

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const body = await request.json()
    const { priority, classification } = body
    const id = params.id

    // Get current issues from localStorage via header or initialize
    const issuesHeader = request.headers.get("x-issues")
    if (issuesHeader) {
      allIssues = JSON.parse(issuesHeader)
    }

    // Find and update the issue
    const issueIndex = allIssues.findIndex((i) => i.id === id || i._id === id)
    if (issueIndex === -1) {
      return NextResponse.json({ success: false, message: "Issue not found" }, { status: 404 })
    }

    allIssues[issueIndex].priority = priority
    allIssues[issueIndex].classification = classification

    // Store back to client via response header
    return NextResponse.json(
      {
        success: true,
        message: "Priority and classification updated",
        issue: allIssues[issueIndex],
      },
      {
        headers: {
          "x-issues": JSON.stringify(allIssues),
        },
      },
    )
  } catch (error) {
    return NextResponse.json({ success: false, message: "Failed to update priority/classification" }, { status: 500 })
  }
}
