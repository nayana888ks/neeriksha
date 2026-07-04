import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  const { email, password } = await request.json()

  if (email && password.length >= 6) {
    return NextResponse.json({
      user: {
        id: "1",
        name: email.split("@")[0],
        email,
      },
    })
  }

  return NextResponse.json({ error: "Invalid credentials" }, { status: 401 })
}
