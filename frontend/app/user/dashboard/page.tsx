"use client"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Plus, Zap, Trophy, Target, Award, TrendingUp, Trash2, AlertCircle, Check } from "lucide-react"

const API_BASE = "http://localhost:5000"

interface Issue {
  id?: string
  _id?: string
  backendId?: string
  photo: string
  photoUrl?: string
  location: string
  date: string
  status: string
  description: string
  classification?: string
  priority?: string
  userId?: string
  resolvedPhoto?: string
  formattedAddress?: string
  city?: string
  state?: string
  createdAt?: string
  latitude?: number
  longitude?: number
}

const normalizeStatus = (status?: string) => {
  const value = (status || "").toLowerCase()
  if (["resolved", "completed", "complete", "done"].includes(value)) return "Resolved"
  if (["processing", "in_progress", "in progress", "progress"].includes(value)) return "Processing"
  if (["invalid", "rejected", "dismissed"].includes(value)) return "Invalid"
  if (["pending", "submitted", "new", "open"].includes(value)) return "Pending"
  return status || "Pending"
}

const normalizePriority = (priority?: string) => {
  const value = (priority || "").toLowerCase()
  if (value === "high") return "High"
  if (value === "medium") return "Medium"
  if (value === "low") return "Low"
  return priority || ""
}

const toNumber = (value: any) => {
  const num = Number(value)
  return Number.isFinite(num) ? num : undefined
}

const getIssueKey = (issue: Partial<Issue> | null | undefined) => {
  if (!issue) return ""
  return String(issue.backendId || issue._id || issue.id || "").trim()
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

const stripDataUrl = (value?: string) => {
  if (!value) return undefined
  return value.startsWith("data:") ? undefined : value
}

const toStoredIssue = (issue: Issue) => ({
  ...issue,
  photo: stripDataUrl(issue.photo),
  photoUrl: stripDataUrl(issue.photoUrl),
  resolvedPhoto: stripDataUrl(issue.resolvedPhoto),
})

const toPrevIssueSnapshot = (issue: Issue) => ({
  id: issue.id,
  _id: issue._id,
  backendId: issue.backendId,
  status: issue.status,
})

const getUserIdentifiers = (u: any) => {
  if (!u) return []
  const ids = new Set<string>()
  const push = (val: any) => {
    if (val == null) return
    const str = String(val).trim()
    if (str) ids.add(str)
  }
  push(u._id)
  push(u.id)
  push(u.userId)
  push(u.uid)
  push(u.email)
  return Array.from(ids)
}

const issueMatchesUser = (issue: any, identifiers: string[]) => {
  if (identifiers.length === 0) return true
  const candidates: any[] = [
    issue?.userId,
    issue?.reportedBy,
    issue?.reporterEmail,
    issue?.reporterName,
    issue?.user?._id,
    issue?.user?.id,
    issue?.user?.email,
    issue?.reportedBy?._id,
    issue?.reportedBy?.id,
    issue?.reportedBy?.email,
  ]
  const normalized = candidates
    .filter((c) => c != null)
    .map((c) => String(c))

  if (normalized.length === 0) {
    return true
  }

  return normalized.some((c) => identifiers.includes(c))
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
  const fallbackId = issue.createdAt || issue.updatedAt || issue.description || issue.title
  const id = String(localId || backendId || fallbackId || "").trim()

  if (!id) return null

  const latitude = toNumber(issue.latitude ?? issue.lat ?? issue.location?.lat ?? issue.location?.latitude)
  const longitude = toNumber(issue.longitude ?? issue.lng ?? issue.location?.lng ?? issue.location?.lon ?? issue.location?.longitude)
  const photo = resolveImageSrc(issue.photoUrl || issue.imageUrl || issue.photo || "")
  const formattedAddress =
    issue.formattedAddress ||
    issue.address ||
    (typeof issue.location === "string" ? issue.location : undefined) ||
    ""

  return {
    id,
    _id: backendId ? String(backendId) : undefined,
    backendId: backendId ? String(backendId) : undefined,
    photo,
    photoUrl: photo,
    location: formattedAddress || (issue.location ? String(issue.location) : "Not specified"),
    date: issue.date || issue.createdAt || issue.updatedAt || "",
    status: normalizeStatus(issue.status),
    description: issue.description || issue.title || issue.category || "No description",
    classification: issue.classification || issue.category || issue.title || "",
    priority: normalizePriority(issue.priority),
    userId:
      typeof issue.userId === "string"
        ? issue.userId
        : typeof issue.reportedBy === "string"
          ? issue.reportedBy
          : undefined,
    resolvedPhoto: resolveImageSrc(issue.resolvedPhoto || issue.resolutionImageUrl || ""),
    formattedAddress,
    city: issue.city || "",
    state: issue.state || "",
    createdAt: issue.createdAt || issue.date || "",
    latitude,
    longitude,
  }
}

const mergeIssues = (base: Issue, incoming: Issue): Issue => ({
  ...base,
  ...incoming,
  id: base.id || incoming.id,
  _id: incoming._id || base._id,
  backendId: incoming.backendId || base.backendId,
  photo: incoming.photo || base.photo,
  photoUrl: incoming.photoUrl || base.photoUrl,
  resolvedPhoto: incoming.resolvedPhoto || base.resolvedPhoto,
  location: incoming.location || base.location,
  formattedAddress: incoming.formattedAddress || base.formattedAddress,
  city: incoming.city || base.city,
  state: incoming.state || base.state,
  latitude: incoming.latitude ?? base.latitude,
  longitude: incoming.longitude ?? base.longitude,
  description: incoming.description || base.description,
  classification: incoming.classification || base.classification,
  priority: incoming.priority || base.priority,
  status: incoming.status || base.status,
  date: incoming.date || base.date,
  createdAt: incoming.createdAt || base.createdAt,
  userId: incoming.userId || base.userId,
})

export default function UserDashboard() {
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [issues, setIssues] = useState<Issue[]>([])
  const [stats, setStats] = useState({ total: 0, resolved: 0, processing: 0, invalid: 0 })
  const [points, setPoints] = useState(0)
  const [level, setLevel] = useState("Citizen")
  const [message, setMessage] = useState("")
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [deleteModalStep, setDeleteModalStep] = useState<"confirm" | "select">("confirm")
  const [selectedForDelete, setSelectedForDelete] = useState<Set<string>>(new Set())
  const [showPhotoModal, setShowPhotoModal] = useState(false)
  const [selectedPhoto, setSelectedPhoto] = useState<{
    url: string
    type: "reported" | "resolved"
    description: string
    issueData?: Issue
  } | null>(null)

  useEffect(() => {
    const stored = localStorage.getItem("user")
    if (!stored) {
      router.push("/user/login")
      return
    }
    const u = JSON.parse(stored)
    setUser(u)
    fetchIssues(u)
  }, [])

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

  const saveIssuesToLocalStorage = (issuesToSave: Issue[]) => {
    if (user) {
      try {
        localStorage.setItem(`issues_${user._id || user.id}`, JSON.stringify(issuesToSave.map(toStoredIssue)))
      } catch {
        // Skip cache writes when browser storage is full.
      }
    }
  }

  const loadIssuesFromLocalStorage = () => {
    if (user) {
      const stored = localStorage.getItem(`issues_${user._id || user.id}`)
      return stored ? JSON.parse(stored) : []
    }
    return []
  }

  const applyIssuesState = (nextIssues: Issue[]) => {
    setIssues(nextIssues)
    saveIssuesToLocalStorage(nextIssues)

    const total = nextIssues.length
    const resolved = nextIssues.filter((i) => i.status === "Resolved").length
    const processing = nextIssues.filter((i) => i.status === "Processing").length
    const invalid = nextIssues.filter((i) => i.status === "Invalid").length
    setStats({ total, resolved, processing, invalid })

    const p = resolved * 50 + processing * 20 + total * 10
    setPoints(p)
    setLevel(p < 100 ? "Citizen" : p < 300 ? "Active Reporter" : p < 600 ? "City Hero" : "Civic Legend")

    const prevIssues: Array<Pick<Issue, "id" | "_id" | "backendId" | "status">> = JSON.parse(
      sessionStorage.getItem("prevIssues") || "[]",
    )
    const changedIssue = nextIssues.find((issue) => {
      const prev = prevIssues.find((prevIssue) => getIssueKey(prevIssue) === getIssueKey(issue))
      return prev && normalizeStatus(prev.status) !== issue.status
    })

    if (changedIssue) {
      setMessage(`Issue status updated to ${changedIssue.status}`)
      setTimeout(() => setMessage(""), 4000)
    }

    try {
      sessionStorage.setItem("prevIssues", JSON.stringify(nextIssues.map(toPrevIssueSnapshot)))
    } catch {
      // Skip status snapshot writes when browser storage is full.
    }
  }

  const fetchIssues = async (currentUser: any) => {
    const userIdentifiers = getUserIdentifiers(currentUser)
    const primaryUserId = userIdentifiers[0]

    if (!primaryUserId) {
      return
    }

    try {
      let backendIssues: Issue[] = []
      try {
        const backendRes = await fetch("http://localhost:5000/api/reports")
        if (backendRes.ok) {
          const backendData = await backendRes.json()
          const backendList = Array.isArray(backendData) ? backendData : backendData.data || []
          backendIssues = backendList
            .filter((issue: any) => issueMatchesUser(issue, userIdentifiers))
            .map(normalizeIssueRecord)
            .filter(Boolean) as Issue[]
        }
      } catch (err) {
        console.warn("Backend fetch failed, will use frontend store", err)
      }

      // Get frontend store issues
      const res = await fetch(`/api/issues/user?userId=${encodeURIComponent(primaryUserId)}`)
      if (res.ok) {
        const data = await res.json()
        const frontendIssues = (data.issues && Array.isArray(data.issues) ? data.issues : [])
          .map(normalizeIssueRecord)
          .filter(Boolean) as Issue[]

        const mergedIssueMap = new Map<string, Issue>()

        for (const frontendIssue of frontendIssues) {
          mergedIssueMap.set(getIssueKey(frontendIssue), frontendIssue)
        }

        for (const backendIssue of backendIssues) {
          const key = getIssueKey(backendIssue)
          const existing = mergedIssueMap.get(key)
          mergedIssueMap.set(key, existing ? mergeIssues(existing, backendIssue) : backendIssue)
        }

        const mergedIssues = Array.from(mergedIssueMap.values()).sort((a, b) => {
          const dateA = new Date(a.createdAt || a.date || 0).getTime()
          const dateB = new Date(b.createdAt || b.date || 0).getTime()
          return dateB - dateA
        })

        applyIssuesState(mergedIssues)

      } else {
        // Try to load from cache if API fails
        const localIssues = (loadIssuesFromLocalStorage() || [])
          .map(normalizeIssueRecord)
          .filter(Boolean) as Issue[]
        if (localIssues.length > 0) {
          applyIssuesState(localIssues)
          setMessage("Showing cached data (offline mode)")
          setTimeout(() => setMessage(""), 3000)
        }
      }
    } catch (err) {
      console.error("Error fetching issues:", err)
      // Load from cache on error
      const localIssues = (loadIssuesFromLocalStorage() || [])
        .map(normalizeIssueRecord)
        .filter(Boolean) as Issue[]
      if (localIssues.length > 0) {
        applyIssuesState(localIssues)
        setMessage("Showing cached data (offline mode)")
        setTimeout(() => setMessage(""), 3000)
      }
    }
  }

  useEffect(() => {
    if (user) {
      // Fetch immediately first
      fetchIssues(user)
      // Then set up polling with shorter interval (2 seconds instead of 8)
      const interval = setInterval(() => fetchIssues(user), 2000)
      return () => clearInterval(interval)
    }
  }, [user])

  const refreshNow = () => {
    if (!user) return
    fetchIssues(user)
    setMessage("Refreshed")
    setTimeout(() => setMessage(""), 2000)
  }

  const levelThresholds = { Citizen: 100, "Active Reporter": 300, "City Hero": 600, "Civic Legend": 1000 }
  const currentThreshold = levelThresholds[level as keyof typeof levelThresholds] || 1000
  const prevThreshold =
    Object.values(levelThresholds).filter((v) => v < currentThreshold)[
      Object.values(levelThresholds).filter((v) => v < currentThreshold).length - 1
    ] || 0
  const progressPercentage = ((points - prevThreshold) / (currentThreshold - prevThreshold)) * 100

  const achievements = [
    { name: "Problem Solver", icon: "🏆", unlocked: stats.resolved > 0, description: "Resolve your first issue" },
    { name: "Active Citizen", icon: "⭐", unlocked: stats.total >= 5, description: "Report 5 issues" },
    { name: "City Guardian", icon: "🛡️", unlocked: stats.total >= 10, description: "Report 10 issues" },
    { name: "Legend Status", icon: "👑", unlocked: points >= 600, description: "Reach 600 points" },
  ]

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
      setMessage("Please select issues to delete")
      return
    }

    for (const issueId of selectedForDelete) {
      await fetch(`/api/issues/delete?id=${issueId}`, {
        method: "DELETE",
      })
    }

    setMessage(`✅ ${selectedForDelete.size} issue(s) deleted successfully`)
    setSelectedForDelete(new Set())
    setShowDeleteModal(false)
    setDeleteModalStep("confirm")
    if (user) {
      fetchIssues(user)
    }
    setTimeout(() => setMessage(""), 3000)
  }

  const openPhotoModal = async (photoUrl: string, type: "reported" | "resolved", issue: Issue) => {
    let addressData = {
      formattedAddress: issue.location || issue.formattedAddress || "Not specified",
      city: issue.city || "Not specified",
      state: issue.state || "Not specified",
    }
    
    // If we don't have a formatted address but have coordinates, try to fetch it
    if (!issue.formattedAddress && issue.latitude && issue.longitude && 
        (typeof issue.latitude === "number" && issue.latitude !== 0)) {
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=json&lat=${issue.latitude}&lon=${issue.longitude}&zoom=18&addressdetails=1`,
          { signal: AbortSignal.timeout(5000) as any }
        )
        if (response.ok) {
          const data = await response.json()
          const address = data.address || {}
          
          // Get the most specific location name available
          const displayName = 
            address.residential ||
            address.house ||
            address.building ||
            address.shop ||
            address.college ||
            address.school ||
            address.hospital ||
            address.village ||
            address.town ||
            address.city ||
            address.county ||
            address.district ||
            address.region ||
            data.name ||
            `${issue.latitude.toFixed(4)}, ${issue.longitude.toFixed(4)}`
          
          addressData = {
            formattedAddress: displayName,
            city: address.city || address.town || address.village || "Not specified",
            state: address.state || address.county || address.region || "Not specified",
          }
        }
      } catch (err) {
        console.warn("Could not fetch address", err)
      }
    }

    setSelectedPhoto({
      url: photoUrl,
      type,
      description: issue.description || "No description",
      issueData: { 
        ...issue,
        formattedAddress: addressData.formattedAddress,
        city: addressData.city,
        state: addressData.state,
      },
    })
    setShowPhotoModal(true)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <div className="max-w-6xl mx-auto mb-8 px-4 pt-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">Neeriksha</h1>
            <p className="text-slate-300 text-sm">Welcome back, {user?.name || "Reporter"}!</p>
          </div>
          <button
            onClick={() => router.push("/user")}
            className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-700 rounded-lg transition-all"
          >
            ← Back
          </button>
        </div>
      </div>

      {/* Stats Row */}
      <div className="max-w-6xl mx-auto mb-8 px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-gradient-to-br from-blue-600 to-blue-700 rounded-lg shadow-lg p-5 text-white border border-blue-500/30">
            <p className="text-blue-100 text-xs font-semibold uppercase tracking-wide">📝 Total Issues</p>
            <p className="text-4xl font-bold mt-2">{stats.total}</p>
          </div>
          <div className="bg-gradient-to-br from-green-600 to-green-700 rounded-lg shadow-lg p-5 text-white border border-green-500/30">
            <p className="text-green-100 text-xs font-semibold uppercase tracking-wide">✅ Resolved</p>
            <p className="text-4xl font-bold mt-2">{stats.resolved}</p>
          </div>
          <div className="bg-gradient-to-br from-amber-600 to-amber-700 rounded-lg shadow-lg p-5 text-white border border-amber-500/30">
            <p className="text-amber-100 text-xs font-semibold uppercase tracking-wide">🕒 Processing</p>
            <p className="text-4xl font-bold mt-2">{stats.processing}</p>
          </div>
          <div className="bg-gradient-to-br from-red-600 to-red-700 rounded-lg shadow-lg p-5 text-white border border-red-500/30">
            <p className="text-red-100 text-xs font-semibold uppercase tracking-wide">❌ Invalid</p>
            <p className="text-4xl font-bold mt-2">{stats.invalid}</p>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto mb-8 px-4">
        <div className="bg-gradient-to-r from-purple-700 via-blue-600 to-indigo-700 rounded-xl shadow-2xl p-8 border border-purple-500/30 overflow-hidden relative">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-0 right-0 w-96 h-96 bg-white rounded-full filter blur-3xl"></div>
          </div>

          <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Points Section */}
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 border border-white/20 hover:bg-white/15 transition-all">
              <div className="flex items-center justify-between mb-4">
                <span className="text-purple-100 text-xs font-semibold uppercase tracking-widest">Points Earned</span>
                <Zap size={20} className="text-yellow-300 animate-pulse" />
              </div>
              <p className="text-5xl font-bold text-white">{points}</p>
              <p className="text-purple-200 text-xs mt-3">+50 resolved • +20 processing • +10 reported</p>
            </div>

            {/* Level Section */}
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 border border-white/20 hover:bg-white/15 transition-all">
              <div className="flex items-center justify-between mb-4">
                <span className="text-purple-100 text-xs font-semibold uppercase tracking-widest">Your Level</span>
                <Trophy size={20} className="text-yellow-300" />
              </div>
              <p className="text-3xl font-bold text-white mb-4">{level}</p>
              <div className="w-full bg-black/30 rounded-full h-3 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-yellow-300 to-orange-400 h-full rounded-full transition-all duration-500"
                  style={{ width: `${Math.min(progressPercentage, 100)}%` }}
                ></div>
              </div>
              <p className="text-purple-200 text-xs mt-3">{Math.round(progressPercentage)}% to next level</p>
            </div>

            {/* Streak Section */}
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 border border-white/20 hover:bg-white/15 transition-all">
              <div className="flex items-center justify-between mb-4">
                <span className="text-purple-100 text-xs font-semibold uppercase tracking-widest">Impact Score</span>
                <TrendingUp size={20} className="text-green-300" />
              </div>
              <p className="text-3xl font-bold text-white mb-2">
                {Math.floor((stats.resolved / (stats.total || 1)) * 100)}%
              </p>
              <p className="text-purple-200 text-xs">Issue resolution rate</p>
            </div>

            {/* Rank Section */}
            <div className="bg-white/10 backdrop-blur-sm rounded-lg p-6 border border-white/20 hover:bg-white/15 transition-all">
              <div className="flex items-center justify-between mb-4">
                <span className="text-purple-100 text-xs font-semibold uppercase tracking-widest">Rank Info</span>
                <Award size={20} className="text-amber-300" />
              </div>
              <p className="text-2xl font-bold text-white mb-3">
                {level === "Civic Legend" ? "🥇 #1" : level === "City Hero" ? "🥈 Top" : "🎯 Rising"}
              </p>
              <p className="text-purple-200 text-xs">Among active citizens</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto mb-8 px-4">
        <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
          <Target size={24} /> Achievements
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {achievements.map((ach, idx) => (
            <div
              key={idx}
              className={`rounded-lg p-5 border-2 transition-all ${
                ach.unlocked
                  ? "bg-gradient-to-br from-yellow-500/20 to-amber-500/20 border-yellow-400 shadow-lg"
                  : "bg-slate-700/30 border-slate-600 opacity-60"
              }`}
            >
              <div className="text-3xl mb-2">{ach.icon}</div>
              <p className="text-white font-bold text-sm">{ach.name}</p>
              <p className="text-slate-300 text-xs mt-1">{ach.description}</p>
              {ach.unlocked && <p className="text-yellow-300 text-xs mt-2 font-semibold">✓ Unlocked</p>}
            </div>
          ))}
        </div>
      </div>

      {/* Report Button */}
      <div className="max-w-6xl mx-auto mb-8 px-4">
        <Link href="/user/quick-report">
          <button className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-bold py-4 px-6 rounded-lg shadow-lg transition-all transform hover:scale-105 flex items-center justify-center gap-2 border border-green-400/30">
            <Plus size={24} />
            <span className="text-lg">Report New Issue</span>
          </button>
        </Link>
      </div>

      {/* Issues Table */}
      <div className="max-w-6xl mx-auto px-4 mb-8">
        <div className="bg-slate-800 rounded-lg shadow-xl border border-slate-700 overflow-hidden">
          <div className="p-6 border-b border-slate-700 flex items-center justify-between bg-slate-750">
            <h2 className="text-lg font-bold text-white">📋 My Reported Issues</h2>
            <div className="flex gap-2">
              <button
                onClick={handleDeleteClick}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors"
              >
                <Trash2 size={18} />
                Delete Issues
              </button>
              <button
                onClick={refreshNow}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                Refresh
              </button>
            </div>
          </div>

          {issues.length === 0 ? (
            <p className="p-12 text-center text-slate-400">No issues reported yet. Start by reporting one!</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-700 border-b border-slate-600">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-200">Photo</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-200">Description</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-200">Priority</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-200">Date</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-200">Status</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-200">Resolved Photo</th>
                  </tr>
                </thead>
                <tbody>
                  {issues.map((it, idx) => (
                    <tr key={idx} className={idx % 2 === 0 ? "bg-slate-800" : "bg-slate-750"}>
                      <td className="px-6 py-4">
                        <img
                          src={it.photoUrl || it.photo || "/placeholder.svg"}
                          alt="issue"
                          className="h-12 w-12 rounded object-cover border border-slate-600 cursor-pointer hover:opacity-75 transition-opacity hover:shadow-lg"
                          onClick={() => openPhotoModal(it.photoUrl || it.photo || "/placeholder.svg", "reported", it)}
                          title="Click to view full size"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = "/placeholder.svg";
                          }}
                        />
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-300">{it.description}</td>
                      <td className="px-6 py-4 text-sm text-slate-300">{it.priority || "—"}</td>
                      <td className="px-6 py-4 text-sm text-slate-300">
                        {new Date(it.date || it.createdAt || "").toLocaleString()}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`px-3 py-1 rounded text-xs font-semibold ${
                            it.status === "Resolved"
                              ? "bg-green-900/50 text-green-300 border border-green-700"
                              : it.status === "Processing"
                                ? "bg-amber-900/50 text-amber-300 border border-amber-700"
                                : it.status === "Invalid"
                                  ? "bg-red-900/50 text-red-300 border border-red-700"
                                  : "bg-slate-700 text-slate-300 border border-slate-600"
                          }`}
                        >
                          {it.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {it.resolvedPhoto ? (
                          <div className="flex items-center gap-2">
                            <img
                              src={it.resolvedPhoto || "/placeholder.svg"}
                              alt="Resolved"
                              className="h-10 w-10 rounded object-cover border-2 border-green-400 shadow-lg cursor-pointer hover:opacity-75 transition-opacity"
                              onClick={() => openPhotoModal(it.resolvedPhoto || it.photo || it.photoUrl || "/placeholder.svg", "resolved", it)}
                              title="Click to view full size"
                            />
                            <span className="text-xs text-green-300">✓ Resolved</span>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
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

      {/* Delete Modal */}
      {showDeleteModal && deleteModalStep === "confirm" && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-slate-800 rounded-lg shadow-lg max-w-md w-full border border-slate-700">
            <div className="p-6 border-b border-slate-700 flex items-center gap-3">
              <AlertCircle className="text-red-400" size={24} />
              <h2 className="text-xl font-bold text-white">Delete Issues</h2>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-slate-200">Do you want to delete some issues? Click Continue to select which ones.</p>
              <div className="bg-blue-900/30 border border-blue-700 rounded-lg p-4">
                <p className="text-sm text-blue-200">
                  You'll be able to select specific issues to delete in the next step.
                </p>
              </div>
            </div>
            <div className="p-6 border-t border-slate-700 flex justify-end gap-3">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 border border-slate-600 rounded-lg text-slate-200 hover:bg-slate-700 font-medium"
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
          <div className="bg-slate-800 rounded-lg shadow-lg max-w-2xl w-full max-h-96 overflow-y-auto border border-slate-700">
            <div className="p-6 border-b border-slate-700 sticky top-0 bg-slate-800">
              <h2 className="text-xl font-bold text-white mb-2">Select Issues to Delete</h2>
              <p className="text-sm text-slate-300">
                {selectedForDelete.size} of {issues.length} selected
              </p>
            </div>
            <div className="p-6 space-y-3">
              {issues.map((issue) => (
                <label
                  key={getIssueKey(issue)}
                  className="flex items-center gap-3 p-4 border border-slate-700 rounded-lg hover:bg-slate-700 cursor-pointer transition-all"
                >
                  <input
                    type="checkbox"
                    checked={selectedForDelete.has(getIssueKey(issue))}
                    onChange={() => toggleSelectForDelete(getIssueKey(issue))}
                    className="rounded w-4 h-4 cursor-pointer"
                  />
                  <div className="flex-1">
                    <p className="font-medium text-slate-100">{issue.description || "No description"}</p>
                    <p className="text-xs text-slate-400">
                      {new Date(issue.date || issue.createdAt || "").toLocaleString()} • {formatLocation(issue.location || issue.formattedAddress || issue.city)}
                    </p>
                  </div>
                  <img src={issue.photo || issue.photoUrl || "/placeholder.svg"} alt="Issue" className="h-10 w-10 rounded object-cover" />
                </label>
              ))}
            </div>
            <div className="p-6 border-t border-slate-700 flex justify-end gap-3 sticky bottom-0 bg-slate-800">
              <button
                onClick={() => {
                  setShowDeleteModal(false)
                  setDeleteModalStep("confirm")
                  setSelectedForDelete(new Set())
                }}
                className="px-4 py-2 border border-slate-600 rounded-lg text-slate-200 hover:bg-slate-700 font-medium"
              >
                Back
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

      {/* Photo Lightbox Modal */}
      {showPhotoModal && selectedPhoto && (
        <div
          className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50"
          onClick={() => setShowPhotoModal(false)}
        >
          <div
            className="bg-slate-900 rounded-lg shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-700"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-700 flex justify-between items-center sticky top-0 bg-slate-900">
              <div>
                <h2 className="text-xl font-bold text-white">
                  {selectedPhoto.type === "reported" ? "📸 Reported Issue" : "✅ Resolution Photo"}
                </h2>
                <p className="text-sm text-slate-400 mt-1">
                  {selectedPhoto.issueData?.description || "No description"}
                </p>
              </div>
              <button
                onClick={() => setShowPhotoModal(false)}
                className="text-slate-400 hover:text-white text-2xl font-light transition-colors"
              >
                ✕
              </button>
            </div>

            {/* Photo Display */}
            <div className="p-6 space-y-4">
              <div className="bg-slate-800 rounded-lg overflow-hidden">
                <img
                  src={selectedPhoto.url || "/placeholder.svg"}
                  alt={selectedPhoto.type === "reported" ? "Reported issue" : "Resolution"}
                  className="w-full h-auto object-contain max-h-[60vh]"
                />
              </div>

              {/* Issue Details */}
              <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4 space-y-3">
                <div>
                  <p className="text-xs text-slate-400 uppercase font-semibold">Description</p>
                  <p className="text-slate-200 mt-1">{selectedPhoto.issueData?.description}</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-slate-400 uppercase font-semibold">Location</p>
                    <p className="text-slate-200 mt-1">
                      {selectedPhoto.issueData?.formattedAddress ||
                        selectedPhoto.issueData?.location ||
                        "Not specified"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 uppercase font-semibold">City & State</p>
                    <p className="text-slate-200 mt-1">
                      {selectedPhoto.issueData?.city && selectedPhoto.issueData?.state
                        ? `${selectedPhoto.issueData.city}, ${selectedPhoto.issueData.state}`
                        : "Not specified"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 uppercase font-semibold">Date</p>
                    <p className="text-slate-200 mt-1">
                      {new Date(
                        selectedPhoto.issueData?.date || selectedPhoto.issueData?.createdAt || "",
                      ).toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-400 uppercase font-semibold">Status</p>
                    <p className="text-slate-200 mt-1">{selectedPhoto.issueData?.status}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-slate-700 flex justify-end gap-3 sticky bottom-0 bg-slate-900">
              <button
                onClick={() => setShowPhotoModal(false)}
                className="px-4 py-2 border border-slate-600 rounded-lg text-slate-300 hover:bg-slate-800 font-medium transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Message feedback */}
      {message && (
        <div className="fixed bottom-4 right-4 bg-gradient-to-r from-green-600 to-emerald-600 text-white px-6 py-3 rounded-lg shadow-lg animate-in border border-green-400/50">
          {message}
        </div>
      )}
    </div>
  )
}
