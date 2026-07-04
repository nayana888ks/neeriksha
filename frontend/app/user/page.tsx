"use client"
import { useRouter } from "next/navigation"

export default function UserPage() {
  const router = useRouter()

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gradient-to-b from-blue-50 to-white gap-8">
      <h1 className="text-4xl font-bold text-blue-800">Neeriksha</h1>
      <p className="text-lg text-gray-600">Choose how you want to help</p>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Quick Report Option */}
        <button
          onClick={() => router.push("/user/quick-report")}
          className="flex flex-col items-center justify-center w-64 h-48 bg-gradient-to-br from-blue-100 to-cyan-100 border-2 border-blue-600 rounded-lg hover:shadow-xl hover:border-blue-700 transition-all"
        >
          <div className="text-5xl mb-4">📸</div>
          <p className="text-2xl font-bold text-gray-900">Quick Report</p>
          <p className="text-sm text-gray-600 text-center px-4">Report issues anonymously with photos</p>
        </button>

        {/* Login to Track Option */}
        <button
          onClick={() => router.push("/user/login")}
          className="flex flex-col items-center justify-center w-64 h-48 bg-gradient-to-br from-green-100 to-emerald-100 border-2 border-green-600 rounded-lg hover:shadow-xl hover:border-green-700 transition-all"
        >
          <div className="text-5xl mb-4">👤</div>
          <p className="text-2xl font-bold text-gray-900">Login to Track</p>
          <p className="text-sm text-gray-600 text-center px-4">Create account and track your reports</p>
        </button>
      </div>

      <button onClick={() => router.push("/")} className="text-blue-600 hover:text-blue-700 font-semibold mt-4">
        ← Back to Home
      </button>
    </div>
  )
}
