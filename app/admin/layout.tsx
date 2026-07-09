"use client"
// app/admin/layout.tsx
import { useEffect, useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase"

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const pathname = usePathname()
  const [ready, setReady] = useState(false)

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      const isLogin = pathname === "/admin/login"
      if (!data.session && !isLogin) {
        router.replace("/admin/login")
      } else {
        setReady(true)
      }
    })
  }, [pathname, router])

  if (!ready) return null // avoids flashing protected content

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <nav className="mb-8 flex items-center justify-between">
        <div className="flex gap-6">
          <a href="/admin/upload" className="font-jost text-sm font-medium text-obsidian hover:text-bronze transition-colors tracking-wide">
            Upload
          </a>
          <a href="/admin/inbox" className="font-jost text-sm font-medium text-obsidian hover:text-bronze transition-colors tracking-wide">
            Inbox
          </a>
        </div>
        <button
          onClick={async () => {
            await supabase.auth.signOut()
            router.replace("/admin/login")
          }}
          className="font-jost text-sm text-obsidian/60 hover:text-royalpurple transition-colors tracking-wide"
        >
          Sign out
        </button>
      </nav>
      {children}
    </div>
  )
}