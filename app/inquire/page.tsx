"use client"
// app/inquire/page.tsx
import { useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { createBrowserClient } from "@/lib/supabase"
import { useRfqCart } from "@/context/RfqCartContext"

export default function InquirePage() {
  const { items, removeItem, updateQuantity, clearCart } = useRfqCart()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [location, setLocation] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)

    const supabase = createBrowserClient()
    if (!supabase) {
      console.error("Supabase client is null. isDemoMode:", process.env.NEXT_PUBLIC_SUPABASE_URL)
      setError("Database connection not available. Please check your configuration.")
      setSubmitting(false)
      return
    }

    console.log("Attempting to submit inquiry with items:", items.length)
    console.log("Supabase URL:", process.env.NEXT_PUBLIC_SUPABASE_URL)

    // 1) Create the inquiry row and get its id back.
    const { data: inquiry, error: inqErr } = await supabase
      .from("inquiries")
      .insert({
        client_name: name,
        client_email: email,
        delivery_location: location,
      })
      .select("id")
      .single()

    console.log("Inquiry result:", { inquiry, inqErr })

    if (inqErr || !inquiry) {
      console.error("Inquiry error:", inqErr)
      setError(`Error: ${inqErr?.message || "Something went wrong. Please try again."}`)
      setSubmitting(false)
      return
    }

    // 2) Link each selected item to the inquiry with quantities.
    const rows = items.map((i) => ({ inquiry_id: inquiry.id, item_id: i.id, quantity: i.quantity }))
    console.log("Linking items:", rows)
    const { error: linkErr } = await supabase.from("inquiry_items").insert(rows)

    if (linkErr) {
      console.error("Link error:", linkErr)
      setError(`Error: ${linkErr.message || "Your details were saved but items failed to attach."}`)
      setSubmitting(false)
      return
    }

    // 3) Send email notification
    try {
      await fetch('/api/send-inquiry-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, location, items })
      })
    } catch (emailErr) {
      console.error("Email notification failed:", emailErr)
      // Don't fail the submission if email fails
    }

    clearCart()
    setDone(true)
    setSubmitting(false)
  }

  if (done) {
    return (
      <main className="mx-auto max-w-xl px-4 py-20 text-center animate-fade-in">
        <div className="bg-white rounded-2xl shadow-premium p-8 border border-bronze/20">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-patina/10 flex items-center justify-center">
            <svg className="w-10 h-10 text-patina" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="font-cormorant text-4xl text-obsidian mb-4">Thank You</h1>
          <p className="mt-3 font-jost text-obsidian/70 leading-relaxed">
            Your inquiry is in. We'll prepare a tailored quote (including shipping
            to your location) and email you shortly.
          </p>
          <Link href="/" className="mt-8 inline-block px-6 py-3 bg-agedgold text-obsidian rounded-lg font-jost text-sm font-semibold tracking-wider uppercase hover:bg-bronze transition-colors">
            Back to the gallery
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-12">
      <div className="animate-slide-up">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-px w-12 bg-gold" />
          <span className="font-jost text-xs tracking-[0.3em] uppercase text-gold-dark">
            Your Selection
          </span>
          <div className="h-px flex-1 bg-gold/30" />
        </div>
        <h1 className="mb-8 font-cormorant text-4xl text-charcoal">Your Inquiry</h1>

        {items.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-premium p-8 border border-bronze/20 text-center">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-parchment flex items-center justify-center">
              <svg className="w-8 h-8 text-bronze/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
            </div>
            <p className="font-jost text-obsidian/70 mb-4">
              You haven't selected any pieces yet.
            </p>
            <Link href="/" className="inline-block px-6 py-3 bg-agedgold text-obsidian rounded-lg font-jost text-sm font-semibold tracking-wider uppercase hover:bg-bronze transition-colors">
              Browse the gallery
            </Link>
          </div>
        ) : (
          <>
            {/* Selected item thumbnails */}
            <div className="mb-8 bg-white rounded-2xl shadow-premium p-6 border border-bronze/20">
              <h3 className="font-jost text-xs tracking-widest uppercase text-obsidian/60 mb-4">
                Selected Items ({items.length})
              </h3>
              <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                {items.map((i) => (
                  <li key={i.id} className="relative group">
                    {i.image_url ? (
                      <Image
                        src={i.image_url}
                        alt={i.title}
                        width={200}
                        height={200}
                        className="h-28 w-full rounded-lg object-cover border border-bronze/20"
                      />
                    ) : (
                      <div className="h-28 w-full rounded-lg bg-parchment flex items-center justify-center border border-bronze/20">
                        <svg className="w-8 h-8 text-bronze/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    )}
                    <button
                      onClick={() => removeItem(i.id)}
                      className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-royalpurple text-white text-xs flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                      aria-label={"Remove " + i.title}
                    >
                      ×
                    </button>
                    <div className="absolute bottom-2 left-2 right-2 bg-white/90 backdrop-blur-sm rounded px-2 py-1 flex items-center justify-between">
                      <span className="text-xs font-jost text-obsidian truncate">Qty: {i.quantity}</span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => updateQuantity(i.id, Math.max(1, i.quantity - 1))}
                          className="w-5 h-5 rounded bg-bronze/10 text-bronze text-xs hover:bg-bronze/20 transition-colors"
                        >
                          −
                        </button>
                        <button
                          type="button"
                          onClick={() => updateQuantity(i.id, i.quantity + 1)}
                          className="w-5 h-5 rounded bg-bronze/10 text-bronze text-xs hover:bg-bronze/20 transition-colors"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact + delivery form */}
            <div className="bg-white rounded-2xl shadow-premium p-8 border border-bronze/20">
              <h3 className="font-jost text-xs tracking-widest uppercase text-obsidian/60 mb-6">
                Your Details
              </h3>
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <input
                    required
                    placeholder="Full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-lg border border-bronze/30 px-4 py-3 font-jost focus:border-bronze focus:ring-2 focus:ring-bronze/20 outline-none transition-all"
                  />
                </div>
                <div>
                  <input
                    required
                    type="email"
                    placeholder="Email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-lg border border-bronze/30 px-4 py-3 font-jost focus:border-bronze focus:ring-2 focus:ring-bronze/20 outline-none transition-all"
                  />
                </div>
                <div>
                  <input
                    required
                    placeholder="Delivery location (e.g. Nairobi, Kenya)"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full rounded-lg border border-bronze/30 px-4 py-3 font-jost focus:border-bronze focus:ring-2 focus:ring-bronze/20 outline-none transition-all"
                  />
                </div>

                {error && <p className="text-sm text-royalpurple font-jost">{error}</p>}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-lg bg-bronze-gradient text-parchment px-6 py-4 font-semibold tracking-wider uppercase hover:shadow-lg transition-all disabled:opacity-50 font-jost text-sm"
                >
                  {submitting ? "Sending…" : "Submit inquiry"}
                </button>
              </form>
            </div>
          </>
        )}
      </div>
    </main>
  )
}