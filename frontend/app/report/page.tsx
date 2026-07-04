"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Trash2, Check, AlertCircle, Upload } from "lucide-react"

const API_BASE = "http://localhost:5000"

interface Issue {
  _id?: string
  id?: string
  backendId?: string
  photo: string
  photoUrl?: string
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
}

const normalizeStatus = (status?: string) => {
  const value = (status || "").toLowerCase()
  if (["resolved", "completed", "complete", "done"].includes(value)) return "Resolved"
  if (["processing", "in progress", "in_progress", "progress"].includes(value)) return "Processing"
  if (["invalid", "dismissed", "rejected"].includes(value)) return "Invalid"
  return "Pending"
}

const normalizePriority = (priority?: string) => {
  const value = (priority || "").toLowerCase()
  if (value === "high") return "High"
  if (value === "low") return "Low"
  return "Medium"
}

const toNumber = (value: any) => {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}

const getIssueKey = (issue: Partial<Issue> | null | undefined) => {
  if (!issue) return ""
  return String(issue.backendId || issue._id || issue.id || "").trim()
}

const getIssueUpdateId = (issue: Partial<Issue> | null | undefined) => {
  if (!issue) return ""
  return String(issue._id || issue.backendId || issue.id || "").trim()
}

const resolveImageSrc = (value?: string) => {
  if (!value) return ""
  if (
    value.startsWith("data:") ||
    value.startsWith("blob:") ||
    value.startsWith("http://") ||
    value.startsWith("https://")
  ) {
    return value
  }
  if (value.startsWith("/")) {
    return `${API_BASE}${value}`
  }
  return value
}

const normalizeIssueRecord = (issue: any): Issue | null => {
  if (!issue) return null

  const localId =
    issue.frontendIssueId ||
    (issue.backendId ? issue.id : undefined) ||
    issue.id ||
    issue.requestId ||
    issue.clientRequestId
  const backendId = issue.backendId || issue._id || (issue.frontendIssueId ? issue.id : undefined)
  const id = String(localId || backendId || "").trim()

  if (!id) return null

  const photo = resolveImageSrc(issue.imageUrl || issue.photoUrl || issue.photo || "")
  const lat = toNumber(issue.lat ?? issue.latitude)
  const lng = toNumber(issue.lng ?? issue.longitude)
  const location =
    issue.address ||
    issue.formattedAddress ||
    issue.location ||
    (lat || lng ? `${lat.toFixed(4)}, ${lng.toFixed(4)}` : "Unknown location")

  return {
    _id: backendId ? String(backendId) : undefined,
    id,
    backendId: backendId ? String(backendId) : undefined,
    photo,
    photoUrl: photo,
    location,
    date: issue.date || issue.createdAt || "",
    status: normalizeStatus(issue.status),
    title: issue.title || issue.category || "Issue",
    description: issue.description || "",
    category: issue.category || issue.classification || "Others",
    priority: normalizePriority(issue.priority),
    latitude: lat,
    longitude: lng,
    reporterType: issue.reporterType,
    reporterName: issue.reporterName || issue.reportedBy,
    userId: issue.userId || issue.reportedBy,
    resolvedPhoto: resolveImageSrc(issue.resolutionImageUrl || issue.resolvedPhoto || ""),
    createdAt: issue.createdAt || "",
  }
}

const mergeIssues = (base: Issue, incoming: Issue): Issue => ({
  ...base,
  ...incoming,
  id: base.id || incoming.id,
  _id: incoming._id || base._id,
  backendId: incoming.backendId || base.backendId,
  photo: incoming.photo || incoming.photoUrl || base.photo || base.photoUrl || "",
  photoUrl: incoming.photoUrl || incoming.photo || base.photoUrl || base.photo || "",
  resolvedPhoto: incoming.resolvedPhoto || base.resolvedPhoto,
  location: incoming.location || base.location,
  date: incoming.date || base.date,
  status: incoming.status || base.status,
  title: incoming.title || base.title,
  description: incoming.description || base.description,
  category: incoming.category || base.category,
  priority: incoming.priority || base.priority,
  latitude: incoming.latitude || base.latitude,
  longitude: incoming.longitude || base.longitude,
  reporterType: incoming.reporterType || base.reporterType,
  reporterName: incoming.reporterName || base.reporterName,
  userId: incoming.userId || base.userId,
  createdAt: incoming.createdAt || base.createdAt,
})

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
    fallbackIssue?: Issue | null,
  ) => {
    try {
      await fetch(`/api/issues/update-status/${issueId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...updates,
          fallbackIssue,
        }),
      })
    } catch (error) {
      console.warn("Could not sync issue locally:", error)
    }
  }

  useEffect(() => {
    const authorityEmail = localStorage.getItem("authority_email")
    if (!authorityEmail) {
      router.push("/authority/login")
      return
    }
    setAuthority(localStorage.getItem("authority_name") || "Authority")
    fetchAllIssues()
    const interval = setInterval(fetchAllIssues, 8000)
    return () => clearInterval(interval)
  }, [router])

  // 🔹 FETCH ISSUES FROM NODE BACKEND
  const fetchAllIssues = async () => {
    try {
      const [backendRes, localRes] = await Promise.all([
        fetch(`${API_BASE}/api/reports`),
        fetch("/api/issues/all"),
      ])

      const backendData = backendRes.ok ? await backendRes.json() : []
      const localData = localRes.ok ? await localRes.json() : { issues: [] }

      const backendIssues = (Array.isArray(backendData) ? backendData : backendData?.data || [])
        .map(normalizeIssueRecord)
        .filter(Boolean) as Issue[]
      const localIssues = (Array.isArray(localData?.issues) ? localData.issues : [])
        .map(normalizeIssueRecord)
        .filter(Boolean) as Issue[]

      const merged = new Map<string, Issue>()

      for (const localIssue of localIssues) {
        merged.set(getIssueKey(localIssue), localIssue)
      }

      for (const backendIssue of backendIssues) {
        const key = getIssueKey(backendIssue)
        const existing = merged.get(key)
        merged.set(key, existing ? mergeIssues(existing, backendIssue) : backendIssue)
      }

      const mergedIssues = Array.from(merged.values()).sort((a, b) => {
        const dateA = new Date(a.createdAt || a.date || 0).getTime()
        const dateB = new Date(b.createdAt || b.date || 0).getTime()
        return dateB - dateA
      })

      setIssues(mergedIssues)
    } catch (err) {
      console.error("Failed to fetch issues", err)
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
      const issueDate = new Date(issue.date || issue.createdAt || "")
      const sevenDaysAgo = new Date()
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
      return issueDate >= sevenDaysAgo && priorityMatch
    }

    if (categoryFilter === "Older issues") {
      const issueDate = new Date(issue.date || issue.createdAt || "")
      const sevenDaysAgo = new Date()
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
      return issueDate < sevenDaysAgo && priorityMatch
    }

    return categoryMatch && priorityMatch
  })

  // 🔹 UPDATE STATUS → PATCH /api/reports/:id/status
  const handleStatusUpdate = async (issueId: string, newStatus: string) => {
    if (!issueId) return
    try {
      const currentIssue = issues.find((i) => getIssueUpdateId(i) === issueId) || null
      const res = await fetch(`${API_BASE}/api/reports/${issueId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      })
      if (res.ok) {
        await syncIssueUpdateLocally(issueId, { status: newStatus }, currentIssue)
        showToast("Status updated successfully", "success")
        fetchAllIssues()
      } else {
        showToast("Failed to update status", "error")
      }
    } catch (err) {
      console.error("Status update error", err)
      showToast("Failed to update status", "error")
    }
  }

  // 🔹 UPLOAD RESOLVED PHOTO → PATCH /api/reports/:id/status
  const handleResolvedPhotoUpload = async (issueId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file || !issueId) return

    const currentIssue = issues.find((i) => getIssueUpdateId(i) === issueId) || null
    setUploadingIssueId(issueId)

    const reader = new FileReader()
    reader.onload = async (event) => {
      try {
        const base64Photo = event.target?.result as string
        const currentStatus =
          currentIssue?.status || "Processing"

        const res = await fetch(`${API_BASE}/api/reports/${issueId}/status`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            status: currentStatus,
            resolvedPhoto: base64Photo,
            resolutionImageUrl: base64Photo,
          }),
        })

        if (res.ok) {
          await syncIssueUpdateLocally(issueId, { status: currentStatus, resolvedPhoto: base64Photo }, currentIssue)
          showToast("Resolution photo uploaded successfully", "success")
          fetchAllIssues()
        } else {
          showToast("Failed to upload photo", "error")
        }
      } catch (err) {
        console.error("Upload photo error", err)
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

  // 🔹 BULK DELETE → DELETE /api/reports/:id
  const handleBulkDelete = async () => {
    if (selectedForDelete.size === 0) {
      showToast("Please select issues to delete", "error")
      return
    }

    try {
      for (const issueId of selectedForDelete) {
        await fetch(`${API_BASE}/api/reports/${issueId}`, {
          method: "DELETE",
        })
      }

      showToast(`${selectedForDelete.size} issue(s) deleted successfully`, "success")
      setSelectedForDelete(new Set())
      setShowDeleteModal(false)
      setDeleteModalStep("confirm")
      fetchAllIssues()
    } catch (err) {
      console.error("Bulk delete error", err)
      showToast("Failed to delete issues", "error")
    }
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

  return (
    <div className="min-h-screen bg-slate-50">
      {toast && (
        <div
          className={`fixed top-6 right-6 px-6 py-3 rounded-md text-white shadow-lg animate-in slide-in-from-right z-50 ${
            toast.type === "success" ? "bg-green-600" : "bg-red-600"
          }`}
        >
          {toast.message}
        </div>
      )}

      <header className="bg-blue-800 text-white border-b-4 border-yellow-500">
        <div className="max-w-7xl mx-auto px-4 py-6 flex items-center justify-between">
          <Link href="/" className="text-2xl font-bold text-white hover:text-gray-100 transition-colors">
            Neeriksha
          </Link>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm text-blue-100">Logged in as</p>
              <p className="font-semibold">{authority}</p>
            </div>
            <button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 px-4 py-2 rounded-md text-sm font-medium transition-colors"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-700 font-semibold transition-colors"
          >
            ← Back to Home
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatBox title="Total Cases" number={stats.total} bgColor="bg-red-600" />
          <StatBox title="Resolved Cases" number={stats.resolved} bgColor="bg-green-600" />
          <StatBox title="Processing" number={stats.processing} bgColor="bg-amber-500" />
          <StatBox title="Invalid/Dismissed Cases" number={stats.invalid} bgColor="bg-green-700" />
        </div>

        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="p-6 border-b border-slate-200 bg-slate-100 flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <h2 className="text-lg font-bold text-slate-800">Reported Issues</h2>
            </div>
            <div className="flex gap-4">
              <button
                onClick={handleDeleteClick}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-medium flex items-center gap-2 transition-colors"
              >
                <Trash2 size={18} />
                Delete Issues
              </button>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="px-4 py-2 border border-slate-300 rounded-md bg-white text-slate-800 font-medium"
              >
                <option value="All">All</option>
                <option value="Streetlight Issues">Streetlight issues</option>
                <option value="Road Damage">Road damage</option>
                <option value="Garbage Overflow">Garbage overflow</option>
                <option value="Recent issues">Recent issues</option>
                <option value="Older issues">Older issues</option>
                <option value="Others">Others</option>
              </select>

              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="px-4 py-2 border border-slate-300 rounded-md bg-white text-slate-800 font-medium"
              >
                <option value="All priorities">All priorities</option>
                <option value="High">High Priority</option>
                <option value="Medium">Medium Priority</option>
                <option value="Low">Low Priority</option>
              </select>
            </div>
          </div>

          {filteredIssues.length === 0 ? (
            <div className="p-12 text-center text-slate-500">
              <p className="text-lg">No issues found matching your filters</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-100 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-slate-800">No.</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-slate-800">Photo</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-slate-800">Location</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-slate-800">Date</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-slate-800">Description</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-slate-800">Priority</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-slate-800">Status</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-slate-800">Resolution</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredIssues.map((issue, index) => (
                    <tr key={getIssueKey(issue)} className={index % 2 === 0 ? "bg-white" : "bg-slate-50"}>
                      <td className="px-6 py-4 text-sm text-slate-800">{index + 1}</td>
                      <td className="px-6 py-4">
                        <img
                          src={issue.photo || issue.photoUrl || "/placeholder.svg"}
                          alt="Issue"
                          className="h-16 w-16 rounded object-cover cursor-pointer hover:opacity-80"
                          onClick={() => {
                            setSelectedIssue(issue)
                            setShowModal(true)
                          }}
                        />
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">{issue.location}</td>
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {issue.date || issue.createdAt
                          ? new Date(issue.date || issue.createdAt!).toLocaleString()
                          : "—"}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600 max-w-xs truncate">{issue.description}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 rounded text-xs font-semibold text-white ${getPriorityColor(
                            issue.priority,
                          )}`}
                        >
                          {issue.priority}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <select
                          value={issue.status}
                          onChange={(e) => handleStatusUpdate(getIssueUpdateId(issue), e.target.value)}
                          className="px-3 py-1 text-sm border border-slate-300 rounded-md bg-white"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Processing">Processing</option>
                          <option value="Resolved">Resolved</option>
                          <option value="Invalid">Invalid</option>
                        </select>
                      </td>
                      <td className="px-6 py-4">
                        <label className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-xs font-medium flex items-center gap-1 cursor-pointer inline-flex transition-colors">
                          <Upload size={14} />
                          {uploadingIssueId === getIssueUpdateId(issue) ? "Uploading..." : "Upload"}
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleResolvedPhotoUpload(getIssueUpdateId(issue), e)}
                            className="hidden"
                          />
                        </label>
                        {issue.resolvedPhoto && (
                          <img
                            src={issue.resolvedPhoto || "/placeholder.svg"}
                            alt="Resolved"
                            className="h-8 w-8 rounded mt-1 object-cover border border-blue-300"
                          />
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {showDeleteModal && deleteModalStep === "confirm" && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-lg max-w-md w-full">
            <div className="p-6 border-b border-slate-200 flex items-center gap-3">
              <AlertCircle className="text-red-600" size={24} />
              <h2 className="text-xl font-bold text-slate-800">Delete Issues</h2>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-slate-700">
                Do you want to delete some issues? Click <span className="font-bold">Continue</span> to select which
                ones.
              </p>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  You'll be able to select specific issues to delete in the next step. No issues will be deleted yet.
                </p>
              </div>
            </div>

            <div className="p-6 border-t border-slate-200 flex justify-end gap-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 border border-slate-300 rounded-lg text-slate-800 hover:bg-slate-50 font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleProceedToSelect}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium flex items-center gap-2"
              >
                <Check size={18} />
                Continue
              </button>
            </div>
          </div>
        </div>
      )}

      {showDeleteModal && deleteModalStep === "select" && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full max-h-96 overflow-y-auto">
            <div className="p-6 border-b border-slate-200 sticky top-0 bg-white">
              <h2 className="text-xl font-bold text-slate-800 mb-2">Select Issues to Delete</h2>
              <p className="text-sm text-slate-600">
                {selectedForDelete.size} of {filteredIssues.length} selected
              </p>
            </div>

            <div className="p-6 space-y-3">
              {filteredIssues.map((issue) => (
                <label
                  key={issue.id || issue._id}
                  className="flex items-center gap-3 p-4 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer transition-all"
                >
                  <input
                    type="checkbox"
                    checked={selectedForDelete.has(issue.id || issue._id || "")}
                    onChange={() => toggleSelectForDelete(issue.id || issue._id || "")}
                    className="rounded w-4 h-4 cursor-pointer"
                  />
                  <div className="flex-1">
                    <p className="font-medium text-slate-800">{issue.description || "No description"}</p>
                    <p className="text-xs text-slate-600">
                      {(issue.date || issue.createdAt
                        ? new Date(issue.date || issue.createdAt!).toLocaleString()
                        : "—") + " • " + issue.location}
                    </p>
                  </div>
                  <img src={issue.photo || issue.photoUrl || "/placeholder.svg"} alt="Issue" className="h-10 w-10 rounded object-cover" />
                </label>
              ))}
            </div>

            <div className="p-6 border-t border-slate-200 flex justify-end gap-3 sticky bottom-0 bg-white">
              <button
                onClick={() => {
                  setShowDeleteModal(false)
                  setDeleteModalStep("confirm")
                  setSelectedForDelete(new Set())
                }}
                className="px-4 py-2 border border-slate-300 rounded-lg text-slate-800 hover:bg-slate-50 font-medium"
              >
                Back
              </button>
              <button
                onClick={() => setDeleteModalStep("confirm")}
                className="px-4 py-2 border border-slate-300 rounded-lg text-slate-800 hover:bg-slate-50 font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleBulkDelete}
                disabled={selectedForDelete.size === 0}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <Trash2 size={18} />
                Delete {selectedForDelete.size}
              </button>
            </div>
          </div>
        </div>
      )}

      {showModal && selectedIssue && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-lg max-w-2xl w-full max-h-96 overflow-y-auto">
            <div className="p-6 border-b border-slate-200 flex justify-between items-center">
              <h2 className="text-xl font-bold text-slate-800">Photo Details</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-500 hover:text-slate-700 text-2xl">
                ×
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <img
                  src={selectedIssue.photo || selectedIssue.photoUrl || "/placeholder.svg"}
                  alt="Issue"
                  className="w-full h-64 object-cover rounded-lg"
                />
              </div>

              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <p className="text-sm font-semibold text-slate-700 mb-2">Photo Description:</p>
                <p className="text-slate-800">{selectedIssue.description || "No description provided"}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-slate-600">Title</p>
                  <p className="font-semibold text-slate-800">{selectedIssue.title}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-600">Category</p>
                  <p className="font-semibold text-slate-800">{selectedIssue.category}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-600">Location</p>
                  <p className="font-semibold text-slate-800">{formatLocation(selectedIssue.location)}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-600">Date</p>
                  <p className="font-semibold text-slate-800">
                    {selectedIssue.date || selectedIssue.createdAt
                      ? new Date(selectedIssue.date || selectedIssue.createdAt!).toLocaleString()
                      : "—"}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-slate-200 flex justify-end gap-3">
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 border border-slate-300 rounded text-slate-800 hover:bg-slate-50 font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="bg-slate-900 text-slate-200 py-8 mt-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div>
              <h3 className="font-bold text-white mb-3">About Neeriksha</h3>
              <p className="text-sm text-slate-300">
                A community-driven platform empowering citizens to report urban issues and authorities to manage them.
              </p>
            </div>
            <div>
              <h3 className="font-bold text-white mb-3">Features</h3>
              <ul className="text-sm text-slate-300 space-y-1">
                <li>✓ Real-time issue reporting</li>
                <li>✓ Geolocation verification</li>
                <li>✓ Gamification & rewards</li>
                <li>✓ Authority management dashboard</li>
              </ul>
            </div>
            <div>
              <h3 className="font-bold text-white mb-3">Rights & Privacy</h3>
              <p className="text-sm text-slate-300">
                All data is encrypted. Photos with geolocation are verified for authenticity.
              </p>
            </div>
          </div>
          <div className="border-t border-slate-700 pt-6 text-center text-sm text-slate-400">
            <p>&copy; 2025 Neeriksha. Making cities better together.</p>
          </div>
        </div>
      </footer>
    </div>
  )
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
