"use client"
// app/admin/login/page.tsx
import { useState } from "react"
import { useRouter } from "next/navigation"
import { createBrowserClient } from "@/lib/supabase"

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    const supabase = createBrowserClient()
    if (!supabase) {
      setError("Supabase client not initialized")
      return
    }
    const { error: authError } = await supabase.auth.signInWithPassword({ email, password })
    if (authError) setError(authError.message)
    else router.replace("/admin/inbox")
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-4">
      <div className="bg-white rounded-2xl shadow-premium p-8 border border-bronze/20 animate-fade-in">
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-bronze/10 flex items-center justify-center">
            <svg className="w-8 h-8 text-bronze" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
            </svg>
          </div>
          <h1 className="font-cormorant text-3xl text-obsidian">Admin Sign In</h1>
        </div>
        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <input
              required
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-bronze/30 px-4 py-3 font-jost focus:border-bronze focus:ring-2 focus:ring-bronze/20 outline-none transition-all"
            />
          </div>
          <div>
            <input
              required
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-bronze/30 px-4 py-3 font-jost focus:border-bronze focus:ring-2 focus:ring-bronze/20 outline-none transition-all"
            />
          </div>
          {error && <p className="text-sm text-royalpurple font-jost text-center">{error}</p>}
          <button
            type="submit"
            className="w-full rounded-lg bg-bronze-gradient text-parchment px-6 py-4 font-semibold tracking-wider uppercase hover:shadow-lg transition-all font-jost text-sm"
          >
            Sign in
          </button>
        </form>
      </div>
    </main>
  )
}