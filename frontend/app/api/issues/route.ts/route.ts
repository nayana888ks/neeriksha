// app/api/issues/route.ts
import { NextResponse } from "next/server"
import { getAllIssues } from "@/lib/storage"

export async function GET() {
  try {
    const { issues, stats } = getAllIssues()

    return NextResponse.json(
      {
        ok: true,
        issues,
        stats,
      },
      { status: 200 }
    )
  } catch (err) {
    console.error("Error in GET /api/issues:", err)
    return NextResponse.json(
      { ok: false, message: "Internal server error" },
      { status: 500 }
    )
  }
}
