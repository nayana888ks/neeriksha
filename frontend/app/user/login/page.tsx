"use client"
import { useState } from "react"
import { useRouter } from "next/navigation"

export default function LoginOrSignup() {
  const router = useRouter()
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [name, setName] = useState("")
  const [message, setMessage] = useState("")

  const toggleMode = () => {
    setIsLogin(!isLogin)
    setMessage("")
  }

  const handleSubmit = async () => {
    const endpoint = isLogin ? "/api/users/login" : "/api/users/signup"
    const payload = isLogin ? { email, password } : { name, email, password }
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (res.ok) {
        localStorage.setItem("user", JSON.stringify(data.user))
        setMessage("✅ Success!")
        setTimeout(() => router.push("/user/dashboard"), 800)
      } else setMessage(data.message || "❌ Failed.")
    } catch {
      setMessage("⚠️ Network error.")
    }
  }

  return (
    <div className="flex flex-col items-center justify-center h-screen bg-slate-100 gap-3">
      <h1 className="text-2xl font-bold text-blue-800">{isLogin ? "User Login" : "Create Account"}</h1>

      {!isLogin && (
        <input
          type="text"
          placeholder="Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="border p-2 rounded-md w-72"
        />
      )}
      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="border p-2 rounded-md w-72"
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="border p-2 rounded-md w-72"
      />

      <button onClick={handleSubmit} className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700">
        {isLogin ? "Login" : "Sign Up"}
      </button>

      <p onClick={toggleMode} className="text-blue-700 underline cursor-pointer text-sm">
        {isLogin ? "New user? Sign up" : "Already have an account? Login"}
      </p>

      <button onClick={() => router.push("/user")} className="mt-2 text-gray-600 underline text-sm">
        ← Back
      </button>

      {message && <p className="text-gray-700 text-sm mt-2">{message}</p>}
    </div>
  )
}
