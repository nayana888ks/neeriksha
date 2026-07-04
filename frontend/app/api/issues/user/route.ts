import { NextRequest, NextResponse } from "next/server";
import { getIssuesByUser } from "@/lib/issuesStore";

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const userId = url.searchParams.get("userId");

    if (!userId) {
      return NextResponse.json(
        { ok: false, message: "Missing userId" },
        { status: 400 }
      );
    }

    const issues = getIssuesByUser(userId);

    return NextResponse.json(
      {
        ok: true,
        count: issues.length,
        issues,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error in GET /api/issues/user:", error);
    return NextResponse.json(
      { ok: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
