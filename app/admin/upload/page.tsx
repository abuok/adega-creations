"use client"
// app/admin/upload/page.tsx
import { useState } from "react"
import { createBrowserClient } from "@/lib/supabase"

export default function UploadPage() {
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [stockStatus, setStockStatus] = useState<"In Stock" | "Limited" | "Out of Stock">("In Stock")
  const [stockQuantity, setStockQuantity] = useState(1)
  const [file, setFile] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault()
    if (!file) return

    const supabase = createBrowserClient()
    if (!supabase) {
      setMsg("Database connection not available.")
      return
    }

    // Guardrails: images only, max 5 MB.
    if (!file.type.startsWith("image/")) {
      setMsg("Please choose an image file.")
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setMsg("Image must be under 5 MB.")
      return
    }

    setBusy(true)
    setMsg(null)

    // 1) Upload image to storage with a unique name.
    const path = `${Date.now()}-${file.name.replace(/\s+/g, "-")}`
    const { error: upErr } = await supabase.storage
      .from("antiquities_images")
      .upload(path, file)

    if (upErr) {
      setMsg("Image upload failed: " + upErr.message)
      setBusy(false)
      return
    }

    // 2) Get its public URL.
    const { data: pub } = supabase.storage
      .from("antiquities_images")
      .getPublicUrl(path)

    // 3) Insert the inventory record.
    const { error: insErr } = await supabase.from("inventory").insert({
      title,
      description,
      image_url: pub.publicUrl,
      stock_status: stockStatus,
      stock_quantity: stockQuantity,
    })

    if (insErr) {
      setMsg("Saving item failed: " + insErr.message)
    } else {
      setMsg("Added! It is now live in the gallery.")
      setTitle("")
      setDescription("")
      setStockStatus("In Stock")
      setStockQuantity(1)
      setFile(null)
      ;(e.target as HTMLFormElement).reset()
    }
    setBusy(false)
  }

  return (
    <section className="animate-fade-in">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="h-px w-12 bg-bronze" />
          <span className="font-jost text-xs tracking-[0.3em] uppercase text-bronze">
            Inventory Management
          </span>
          <div className="h-px flex-1 bg-bronze/30" />
        </div>
        <h1 className="font-cormorant text-4xl text-obsidian">Add a Piece</h1>
      </div>
      
      <div className="bg-white rounded-2xl shadow-premium p-8 border border-bronze/20">
        <form onSubmit={handleUpload} className="space-y-6">
          <div>
            <label className="block font-jost text-xs tracking-wider uppercase text-obsidian/60 mb-2">
              Image
            </label>
            <input
              required
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="w-full text-sm font-jost file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-bronze/10 file:text-bronze hover:file:bg-bronze/20 transition-all"
            />
          </div>
          <div>
            <label className="block font-jost text-xs tracking-wider uppercase text-obsidian/60 mb-2">
              Title
            </label>
            <input
              required
              placeholder="Piece title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-lg border border-bronze/30 px-4 py-3 font-jost focus:border-bronze focus:ring-2 focus:ring-bronze/20 outline-none transition-all"
            />
          </div>
          <div>
            <label className="block font-jost text-xs tracking-wider uppercase text-obsidian/60 mb-2">
              Description
            </label>
            <textarea
              placeholder="Detailed description of the piece"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="w-full rounded-lg border border-bronze/30 px-4 py-3 font-jost focus:border-bronze focus:ring-2 focus:ring-bronze/20 outline-none transition-all resize-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block font-jost text-xs tracking-wider uppercase text-obsidian/60 mb-2">
                Stock Status
              </label>
              <select
                value={stockStatus}
                onChange={(e) => setStockStatus(e.target.value as "In Stock" | "Limited" | "Out of Stock")}
                className="w-full rounded-lg border border-bronze/30 px-4 py-3 font-jost focus:border-bronze focus:ring-2 focus:ring-bronze/20 outline-none transition-all"
              >
                <option value="In Stock">In Stock</option>
                <option value="Limited">Limited</option>
                <option value="Out of Stock">Out of Stock</option>
              </select>
            </div>
            <div>
              <label className="block font-jost text-xs tracking-wider uppercase text-obsidian/60 mb-2">
                Stock Quantity
              </label>
              <input
                type="number"
                min="1"
                value={stockQuantity}
                onChange={(e) => setStockQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-full rounded-lg border border-bronze/30 px-4 py-3 font-jost focus:border-bronze focus:ring-2 focus:ring-bronze/20 outline-none transition-all"
              />
            </div>
          </div>
          {msg && (
            <div className={`p-4 rounded-lg font-jost text-sm ${msg.includes('Added') ? 'bg-patina/10 text-patina' : 'bg-royalpurple/10 text-royalpurple'}`}>
              {msg}
            </div>
          )}
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-lg bg-bronze-gradient text-parchment px-6 py-4 font-semibold tracking-wider uppercase hover:shadow-lg transition-all disabled:opacity-50 font-jost text-sm"
          >
            {busy ? "Uploading…" : "Publish to gallery"}
          </button>
        </form>
      </div>
    </section>
  )
}