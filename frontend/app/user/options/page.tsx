"use client"
import { useRouter } from "next/navigation"

export default function UserOptions() {
  const router = useRouter()

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-slate-100 gap-8">
      <h1 className="text-2xl font-bold text-blue-800">Neeriksha - User Portal</h1>
      <div className="flex gap-6">
        <button
          onClick={() => router.push("/user/quick-report")}
          className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700"
        >
          🚀 Quick Report
        </button>
        <button
          onClick={() => router.push("/user/login")}
          className="bg-green-600 text-white px-8 py-3 rounded-lg hover:bg-green-700"
        >
          🔐 Login to Track
        </button>
      </div>
    </div>
  )
}
