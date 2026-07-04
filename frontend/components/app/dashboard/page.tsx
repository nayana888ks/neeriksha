"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { GamificationSidebar } from "@/components/gamification-sidebar"

export default function UserDashboard() {
  const router = useRouter()
  const [userEmail, setUserEmail] = useState("")
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [totalIssues, setTotalIssues] = useState(() => {
    if (typeof window !== "undefined") {
      return Number.parseInt(localStorage.getItem("totalIssues") || "0", 10)
    }
    return 0
  })
  const [resolvedIssues, setResolvedIssues] = useState(2)
  const [inProgressIssues, setInProgressIssues] = useState(1)

  useEffect(() => {
    const loggedIn = localStorage.getItem("isLoggedIn")
    const email = localStorage.getItem("userEmail")

    if (!loggedIn) {
      router.push("/login")
    } else {
      setIsLoggedIn(true)
      setUserEmail(email || "")
      const savedIssues = Number.parseInt(localStorage.getItem("totalIssues") || "0", 10)
      setTotalIssues(savedIssues)
    }
  }, [router])

  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn")
    localStorage.removeItem("userEmail")
    localStorage.removeItem("totalIssues")
    router.push("/")
  }

  const handleReportIssue = () => {
    router.push("/report-issue")
  }

  if (!isLoggedIn) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Header with Logout */}
      <div className="bg-white border-b p-4 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-blue-700">Neeriksha</h1>
        <button onClick={handleLogout} className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700">
          Logout
        </button>
      </div>

      <div className="flex gap-6 p-8 max-w-7xl mx-auto">
        {/* Main Content */}
        <div className="flex-1">
          {/* User Profile Section */}
          <div className="bg-white rounded-xl shadow-md p-8 mb-8">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 bg-blue-600 rounded-full flex items-center justify-center text-white text-2xl">
                👤
              </div>
              <div>
                <h2 className="text-3xl font-bold text-gray-900">Welcome Back!</h2>
                <p className="text-gray-600 text-lg">{userEmail}</p>
              </div>
            </div>
          </div>

          {/* Stats Section */}
          <div className="text-center mb-8">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">Your Statistics</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white shadow-md rounded-lg p-6">
              <h2 className="font-semibold text-gray-700">📝 Total Issues</h2>
              <p className="text-4xl font-bold text-blue-700 mt-3">{totalIssues}</p>
            </div>
            <div className="bg-white shadow-md rounded-lg p-6">
              <h2 className="font-semibold text-gray-700">✅ Resolved</h2>
              <p className="text-4xl font-bold text-green-600 mt-3">{resolvedIssues}</p>
            </div>
            <div className="bg-white shadow-md rounded-lg p-6">
              <h2 className="font-semibold text-gray-700">⏳ In Progress</h2>
              <p className="text-4xl font-bold text-amber-500 mt-3">{inProgressIssues}</p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-4 justify-center mb-8">
            <button
              onClick={handleReportIssue}
              className="bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 font-semibold"
            >
              📍 Report New Issue
            </button>
            <Link href="/" className="bg-gray-200 text-gray-900 px-8 py-3 rounded-lg hover:bg-gray-300 font-semibold">
              ← Back to Home
            </Link>
          </div>
        </div>

        {/* Gamification Sidebar */}
        <div className="w-80">
          <GamificationSidebar userLevel={5} userPoints={totalIssues * 100} userStreak={12} />
        </div>
      </div>
    </div>
  )
}
