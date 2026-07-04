// app/api/visitors/increment/route.ts
import { NextResponse } from "next/server"
import { incrementVisitorCount } from "@/lib/visitorStore"

export async function POST() {
  try {
    const count = incrementVisitorCount()

    return NextResponse.json(
      {
        ok: true,
        count,
      },
      { status: 200 }
    )
  } catch (err) {
    console.error("Error in POST /api/visitors/increment:", err)
    return NextResponse.json(
      { ok: false, message: "Internal server error" },
      { status: 500 }
    )
  }
}
