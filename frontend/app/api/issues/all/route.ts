import { NextResponse } from "next/server";
import { getAllIssues } from "@/lib/issuesStore";

export async function GET() {
  try {
    const issues = getAllIssues();

    return NextResponse.json(
      {
        ok: true,
        count: issues.length,
        issues,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error in GET /api/issues/all:", error);
    return NextResponse.json(
      { ok: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
