"use client"
// app/admin/inbox/page.tsx
import { useEffect, useState } from "react"
import { createBrowserClient } from "@/lib/supabase"

type InboxRow = {
  id: string
  client_name: string
  client_email: string
  delivery_location: string | null
  status: string
  created_at: string
  inquiry_items: { inventory: { title: string } | null }[]
}

export default function InboxPage() {
  const [rows, setRows] = useState<InboxRow[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createBrowserClient()
    if (!supabase) return

    // Nested select: inquiries -> inquiry_items -> inventory(title)
    supabase
      .from("inquiries")
      .select(
        "id, client_name, client_email, delivery_location, status, created_at, inquiry_items(inventory(title))"
      )
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setRows((data as InboxRow[]) ?? [])
        setLoading(false)
      })
  }, [])

  if (loading) return (
    <div className="flex items-center justify-center py-12">
      <div className="w-8 h-8 border-2 border-gold border-t-transparent rounded-full animate-spin"></div>
    </div>
  )

  return (
    <section className="animate-fade-in">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="h-px w-12 bg-bronze" />
          <span className="font-jost text-xs tracking-[0.3em] uppercase text-bronze">
            Inquiries
          </span>
          <div className="h-px flex-1 bg-bronze/30" />
        </div>
        <h1 className="font-cormorant text-4xl text-obsidian">Inbox</h1>
      </div>
      
      {rows.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-premium p-12 border border-bronze/20 text-center">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-parchment flex items-center justify-center">
            <svg className="w-10 h-10 text-bronze/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
            </svg>
          </div>
          <p className="font-jost text-obsidian/70">No inquiries yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {rows.map((r) => (
            <article
              key={r.id}
              className="rounded-2xl border border-bronze/20 bg-white p-6 shadow-premium hover:shadow-premium-hover transition-all duration-300"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="font-cormorant text-2xl text-obsidian mb-1">{r.client_name}</h2>
                  <a
                    href={"mailto:" + r.client_email}
                    className="text-sm text-bronze hover:text-agedgold transition-colors font-jost"
                  >
                    {r.client_email}
                  </a>
                </div>
                <span className={`rounded-full px-4 py-1.5 text-xs font-semibold tracking-wider uppercase font-jost ${
                  r.status === 'New' ? 'bg-terracotta/10 text-terracotta' :
                  r.status === 'Quoted' ? 'bg-patina/10 text-patina' :
                  'bg-obsidian/10 text-obsidian'
                }`}>
                  {r.status}
                </span>
              </div>

              <div className="flex items-center gap-2 mb-4">
                <svg className="w-4 h-4 text-bronze/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <p className="text-sm text-obsidian/60 font-jost">
                  Deliver to: {r.delivery_location || "—"}
                </p>
              </div>

              <div className="bg-parchment rounded-lg p-4">
                <h3 className="font-jost text-xs tracking-wider uppercase text-obsidian/60 mb-3">
                  Requested Items ({r.inquiry_items.length})
                </h3>
                <ul className="space-y-2">
                  {r.inquiry_items.map((ii, idx) => (
                    <li key={idx} className="flex items-center gap-2 text-sm text-obsidian font-jost">
                      <div className="w-1.5 h-1.5 rounded-full bg-bronze" />
                      {ii.inventory?.title ?? "Item removed"}
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}