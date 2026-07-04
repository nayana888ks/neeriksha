"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"

export default function AuthorityLogin() {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState<"login" | "signup">("login")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [error, setError] = useState("")
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null)

  const validateEmail = (emailToValidate: string) => {
    const validDomains = ["@gov.in", "@kmc.karnataka.gov.in"]
    return validDomains.some((domain) => emailToValidate.endsWith(domain))
  }

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!email || !password) {
      setError("Please fill in all fields")
      return
    }

    if (!validateEmail(email)) {
      showToast("Only official government emails are allowed.", "error")
      return
    }

    // Store authority session
    localStorage.setItem("authority_email", email)
    localStorage.setItem("authority_name", email.split("@")[0])
    showToast("Login successful!", "success")
    setTimeout(() => router.push("/authority/dashboard"), 1500)
  }

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!email || !password || !confirmPassword) {
      setError("Please fill in all fields")
      return
    }

    if (!validateEmail(email)) {
      showToast("Only official government emails are allowed.", "error")
      return
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match")
      return
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters")
      return
    }

    // Store authority session
    localStorage.setItem("authority_email", email)
    localStorage.setItem("authority_name", email.split("@")[0])
    showToast("Account created successfully!", "success")
    setTimeout(() => router.push("/authority/dashboard"), 1500)
  }

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center px-4">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-6 right-6 px-6 py-3 rounded-md text-white shadow-lg animate-in slide-in-from-right z-50 ${
            toast.type === "success" ? "bg-green-600" : "bg-red-600"
          }`}
        >
          {toast.message}
        </div>
      )}

      {/* Main Card */}
      <div className="w-full max-w-md">
        <div className="bg-white rounded-lg shadow-md p-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="text-4xl mb-4">🏛️</div>
            <h1 className="text-2xl font-bold text-slate-800">Authority Login Portal</h1>
            <p className="text-sm text-slate-600 mt-2">Karnataka Municipality</p>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mb-8 border-b border-slate-200">
            <button
              onClick={() => {
                setActiveTab("login")
                setError("")
              }}
              className={`flex-1 pb-3 text-sm font-medium transition-colors ${
                activeTab === "login"
                  ? "text-blue-800 border-b-2 border-blue-800"
                  : "text-slate-600 hover:text-slate-800"
              }`}
            >
              Login
            </button>
            <button
              onClick={() => {
                setActiveTab("signup")
                setError("")
              }}
              className={`flex-1 pb-3 text-sm font-medium transition-colors ${
                activeTab === "signup"
                  ? "text-blue-800 border-b-2 border-blue-800"
                  : "text-slate-600 hover:text-slate-800"
              }`}
            >
              Sign Up
            </button>
          </div>

          {/* Form */}
          <form onSubmit={activeTab === "login" ? handleLogin : handleSignup} className="space-y-4">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">{error}</div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="user@gov.in"
                className="w-full px-4 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-800"
              />
              <p className="text-xs text-slate-600 mt-1">Use @gov.in or @kmc.karnataka.gov.in domain</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-800"
              />
            </div>

            {activeTab === "signup" && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Confirm Password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-4 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-800"
                />
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-blue-800 text-white py-2 rounded-md font-semibold hover:bg-blue-900 transition-colors"
            >
              {activeTab === "login" ? "Login" : "Sign Up"}
            </button>
          </form>

          {/* Back Link */}
          <div className="mt-6 text-center">
            <Link href="/" className="text-sm text-blue-800 hover:text-blue-900">
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
