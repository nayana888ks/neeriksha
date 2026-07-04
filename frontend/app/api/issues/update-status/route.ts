import { NextRequest, NextResponse } from "next/server";
import { updateIssueStatus } from "@/lib/issuesStore";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, status, priority, resolvedPhoto } = body;

    if (!id) {
      return NextResponse.json(
        { ok: false, message: "Missing issue id" },
        { status: 400 }
      );
    }

    const updated = updateIssueStatus(id, status, priority, resolvedPhoto);

    if (!updated) {
      return NextResponse.json(
        { ok: false, message: "Issue not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { ok: true, issue: updated },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error in POST /api/issues/update-status:", error);
    return NextResponse.json(
      { ok: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
