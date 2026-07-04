// app/api/visitors/count/route.ts
import { NextResponse } from "next/server"
import { getVisitorCount } from "@/lib/visitorStore"

export async function GET() {
  try {
    return NextResponse.json(
      {
        ok: true,
        count: getVisitorCount(),
      },
      { status: 200 }
    )
  } catch (err) {
    console.error("Error in GET /api/visitors/count:", err)
    return NextResponse.json(
      { ok: false, message: "Internal server error" },
      { status: 500 }
    )
  }
}
