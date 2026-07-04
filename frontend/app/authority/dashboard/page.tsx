// Restored original code from user zip
"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Trash2, Check, AlertCircle, Upload } from "lucide-react"

// ✅ Backend base URL
const API_BASE = "http://localhost:5000"

interface Issue {
  _id?: string
  id?: string
  photo: string
  location: string
  date: string
  status: "Pending" | "Processing" | "Resolved" | "Invalid"
  title: string
  description: string
  category: string
  priority: "High" | "Medium" | "Low"
  latitude: number
  longitude: number
  reporterType?: string
  reporterName?: string
  userId?: string
  resolvedPhoto?: string
  createdAt?: string
  photoUrl?: string
}

export default function AuthorityDashboard() {
  const router = useRouter()
  const [authority, setAuthority] = useState("")
  const [issues, setIssues] = useState<Issue[]>([])
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleteModalStep, setDeleteModalStep] = useState<"confirm" | "select">("confirm")
  const [selectedForDelete, setSelectedForDelete] = useState<Set<string>>(new Set())
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null)
  const [categoryFilter, setCategoryFilter] = useState("All")
  const [priorityFilter, setPriorityFilter] = useState("All priorities")
  const [uploadingIssueId, setUploadingIssueId] = useState<string | null>(null)

  useEffect(() => {
    const authorityEmail = localStorage.getItem("authority_email")
    if (!authorityEmail) {
      router.push("/authority/login")
      return
    }
    setAuthority(localStorage.getItem("authority_name") || "Authority")
    fetchAllIssues()
    const interval = setInterval(fetchAllIssues, 3000)
    return () => clearInterval(interval)
  }, [router])

  const formatLocation = (loc: any) => {
    if (!loc) return "Not specified"
    if (typeof loc === "string") return loc
    if (typeof loc === "object") {
      if (loc.formattedAddress) return loc.formattedAddress
      const lat = (loc.lat ?? loc.latitude ?? loc.latlng ?? loc.latLng)
      const lng = (loc.lng ?? loc.longitude ?? loc.lon ?? loc.lon)
      if (lat != null && lng != null) return `${lat}, ${lng}`
      try {
        return JSON.stringify(loc)
      } catch {
        return "Not specified"
      }
    }
    return String(loc)
  }

  const syncIssueUpdateLocally = async (
    issueId: string,
    updates: { status?: string; priority?: string; resolvedPhoto?: string | null },
  ) => {
    try {
      await fetch(`/api/issues/update-status/${issueId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      })
    } catch (error) {
      console.warn("Could not sync issue locally:", error)
    }
  }

  const fetchAllIssues = async () => {
    try {
      const res = await fetch(`${API_BASE}/api/reports`)
      if (res.ok) {
        const data = await res.json()
        const transformedIssues = Array.isArray(data) ? data.map((report: any) => {
          const locationStr = report.address || (report.lat && report.lng ? `${report.lat.toFixed(4)}, ${report.lng.toFixed(4)}` : "Not specified")
          return {
            _id: report._id || report.id,
            id: report._id || report.id,
            photo: report.imageUrl || report.photoUrl || report.photo || "",
            photoUrl: report.imageUrl || report.photoUrl || report.photo || "",
            location: locationStr,
            date: report.createdAt || new Date().toISOString(),
            status: report.status || "Pending",
            title: report.category || "Reported Issue",
            description: report.description || "",
            category: report.category || "General",
            priority: report.priority || "Medium",
            latitude: report.lat || 0,
            longitude: report.lng || 0,
            reporterType: "user",
            reporterName: report.reportedBy || "Anonymous",
            userId: report.userId || report.reportedBy || "unknown",
            resolvedPhoto: report.resolutionImageUrl || report.resolvedPhoto || "",
            createdAt: report.createdAt || new Date().toISOString(),
          }
        }) : []
        setIssues(transformedIssues)
        localStorage.setItem("authority_issues_cache", JSON.stringify(transformedIssues))
      } else {
        console.error("Failed to fetch issues:", res.status)
        const cached = localStorage.getItem("authority_issues_cache")
        if (cached) {
          setIssues(JSON.parse(cached))
        }
      }
    } catch (error) {
      console.error("Error fetching issues:", error)
      const cached = localStorage.getItem("authority_issues_cache")
      if (cached) {
        setIssues(JSON.parse(cached))
      }
    }
  }

  const filteredIssues = issues.filter((issue) => {
    const categoryMatch =
      categoryFilter === "All" ||
      categoryFilter === "Recent issues" ||
      categoryFilter === "Older issues" ||
      issue.category === categoryFilter

    const priorityMatch = priorityFilter === "All priorities" || issue.priority === priorityFilter

    if (categoryFilter === "Recent issues") {
      const dateStr = issue.date || issue.createdAt || ''
      const issueDate = new Date(dateStr)
      const sevenDaysAgo = new Date()
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
      return issueDate >= sevenDaysAgo && priorityMatch
    }

    if (categoryFilter === "Older issues") {
      const dateStr = issue.date || issue.createdAt || ''
      const issueDate = new Date(dateStr)
      const sevenDaysAgo = new Date()
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
      return issueDate < sevenDaysAgo && priorityMatch
    }

    return categoryMatch && priorityMatch
  })

  const handleStatusUpdate = async (issueId: string, newStatus: string) => {
    try {
      const res = await fetch(`${API_BASE}/api/reports/${issueId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      })
      if (res.ok) {
        await syncIssueUpdateLocally(issueId, { status: newStatus })
        showToast("Status updated successfully", "success")
        fetchAllIssues()
      } else {
        showToast("Failed to update status", "error")
      }
    } catch (error) {
      console.error("Error updating status:", error)
      showToast("Failed to update status", "error")
    }
  }

  const handleResolvedPhotoUpload = async (issueId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingIssueId(issueId)
    const reader = new FileReader()
    reader.onload = async (event) => {
      const base64Photo = event.target?.result as string
      const currentStatus = issues.find((i) => i.id === issueId || i._id === issueId)?.status || "Processing"
      try {
        const res = await fetch(`${API_BASE}/api/reports/${issueId}/status`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            status: currentStatus,
            resolutionImageUrl: base64Photo,
            resolvedPhoto: base64Photo,
          }),
        })
        if (res.ok) {
          await syncIssueUpdateLocally(issueId, { status: currentStatus, resolvedPhoto: base64Photo })
          showToast("Resolution photo uploaded successfully", "success")
          fetchAllIssues()
        } else {
          showToast("Failed to upload photo", "error")
        }
      } catch (error) {
        console.error("Error uploading photo:", error)
        showToast("Failed to upload photo", "error")
      } finally {
        setUploadingIssueId(null)
      }
    }
    reader.readAsDataURL(file)
  }

  const toggleSelectForDelete = (issueId: string) => {
    const newSelected = new Set(selectedForDelete)
    if (newSelected.has(issueId)) {
      newSelected.delete(issueId)
    } else {
      newSelected.add(issueId)
    }
    setSelectedForDelete(newSelected)
  }

  const handleDeleteClick = () => {
    setShowDeleteModal(true)
    setDeleteModalStep("confirm")
  }

  const handleProceedToSelect = () => {
    setDeleteModalStep("select")
    setSelectedForDelete(new Set())
  }

  const handleBulkDelete = async () => {
    if (selectedForDelete.size === 0) {
      showToast("Please select issues to delete", "error")
      return
    }
    for (const issueId of selectedForDelete) {
      await fetch(`/api/issues/delete?id=${issueId}`, { method: "DELETE" })
      try {
        await fetch(`${API_BASE}/api/reports/${issueId}`, { method: "DELETE" })
      } catch (err) {
        console.warn("Could not delete from backend", err)
      }
    }
    showToast(`${selectedForDelete.size} issue(s) deleted successfully`, "success")
    setSelectedForDelete(new Set())
    setShowDeleteModal(false)
    setDeleteModalStep("confirm")
    fetchAllIssues()
  }

  const showToast = (message: string, type: "success" | "error") => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }

  const handleLogout = () => {
    localStorage.removeItem("authority_email")
    localStorage.removeItem("authority_name")
    router.push("/")
  }

  const stats = {
    total: issues.length,
    resolved: issues.filter((i) => i.status === "Resolved").length,
    processing: issues.filter((i) => i.status === "Processing").length,
    invalid: issues.filter((i) => i.status === "Invalid").length,
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "High":
        return "bg-red-600 text-white"
      case "Medium":
        return "bg-blue-500 text-white"
      case "Low":
        return "bg-green-600 text-white"
      default:
        return "bg-gray-500 text-white"
    }
  }

  return null
}

function StatBox({
  title,
  number,
  bgColor,
}: {
  title: string
  number: number
  bgColor: string
}) {
  return (
    <div
      className={`${bgColor} text-white rounded-lg shadow-md p-6 hover:-translate-y-1 hover:shadow-lg transition-all`}
    >
      <div className="flex flex-col items-center text-center space-y-2">
        <p className="text-sm font-medium opacity-90">{title}</p>
        <p className="text-3xl font-bold">{number}</p>
      </div>
    </div>
  )
}
