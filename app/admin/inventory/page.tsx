"use client"
// app/admin/inventory/page.tsx
import { useEffect, useState } from "react"
import Image from "next/image"
import { createBrowserClient } from "@/lib/supabase"
import type { InventoryItem } from "@/lib/supabase"

export default function InventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null)
  const [editForm, setEditForm] = useState({
    title: "",
    description: "",
    stock_status: "In Stock" as "In Stock" | "Limited" | "Out of Stock",
    stock_quantity: 1,
  })
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)

  useEffect(() => {
    const supabase = createBrowserClient()
    if (!supabase) return

    supabase
      .from("inventory")
      .select("*")
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setItems((data as InventoryItem[]) ?? [])
        setLoading(false)
      })
  }, [])

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault()
    if (!editingItem) return

    const supabase = createBrowserClient()
    if (!supabase) return

    const { error } = await supabase
      .from("inventory")
      .update({
        title: editForm.title,
        description: editForm.description,
        stock_status: editForm.stock_status,
        stock_quantity: editForm.stock_quantity,
      })
      .eq("id", editingItem.id)

    if (error) {
      alert("Update failed: " + error.message)
    } else {
      setItems(items.map(i => i.id === editingItem.id ? { ...i, ...editForm } : i))
      setEditingItem(null)
    }
  }

  async function handleDelete(id: string) {
    const supabase = createBrowserClient()
    if (!supabase) return

    const { error } = await supabase.from("inventory").delete().eq("id", id)

    if (error) {
      alert("Delete failed: " + error.message)
    } else {
      setItems(items.filter(i => i.id !== id))
      setDeleteConfirm(null)
    }
  }

  function startEdit(item: InventoryItem) {
    setEditingItem(item)
    setEditForm({
      title: item.title,
      description: item.description || "",
      stock_status: item.stock_status,
      stock_quantity: item.stock_quantity,
    })
  }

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
            Inventory Management
          </span>
          <div className="h-px flex-1 bg-bronze/30" />
        </div>
        <h1 className="font-cormorant text-4xl text-obsidian">Manage Inventory</h1>
      </div>

      {items.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-premium p-12 border border-bronze/20 text-center">
          <p className="font-jost text-obsidian/70">No items in inventory.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border border-bronze/20 bg-white p-6 shadow-premium hover:shadow-premium-hover transition-all duration-300"
            >
              {editingItem?.id === item.id ? (
                <form onSubmit={handleUpdate} className="space-y-4">
                  <div>
                    <label className="block font-jost text-xs tracking-wider uppercase text-obsidian/60 mb-2">
                      Title
                    </label>
                    <input
                      value={editForm.title}
                      onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                      className="w-full rounded-lg border border-bronze/30 px-4 py-3 font-jost focus:border-bronze focus:ring-2 focus:ring-bronze/20 outline-none transition-all"
                    />
                  </div>
                  <div>
                    <label className="block font-jost text-xs tracking-wider uppercase text-obsidian/60 mb-2">
                      Description
                    </label>
                    <textarea
                      value={editForm.description}
                      onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                      rows={3}
                      className="w-full rounded-lg border border-bronze/30 px-4 py-3 font-jost focus:border-bronze focus:ring-2 focus:ring-bronze/20 outline-none transition-all resize-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block font-jost text-xs tracking-wider uppercase text-obsidian/60 mb-2">
                        Stock Status
                      </label>
                      <select
                        value={editForm.stock_status}
                        onChange={(e) => setEditForm({ ...editForm, stock_status: e.target.value as any })}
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
                        value={editForm.stock_quantity}
                        onChange={(e) => setEditForm({ ...editForm, stock_quantity: Math.max(1, parseInt(e.target.value) || 1) })}
                        className="w-full rounded-lg border border-bronze/30 px-4 py-3 font-jost focus:border-bronze focus:ring-2 focus:ring-bronze/20 outline-none transition-all"
                      />
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <button
                      type="submit"
                      className="px-6 py-3 rounded-lg bg-bronze-gradient text-parchment font-jost text-sm font-semibold tracking-wider uppercase hover:shadow-lg transition-all"
                    >
                      Save Changes
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingItem(null)}
                      className="px-6 py-3 rounded-lg border border-bronze/30 text-obsidian font-jost text-sm font-semibold tracking-wider uppercase hover:bg-bronze/10 transition-all"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="flex gap-6">
                  {item.image_url && (
                    <div className="w-32 h-32 flex-shrink-0 rounded-lg overflow-hidden border border-bronze/20">
                      <Image
                        src={item.image_url}
                        alt={item.title}
                        width={128}
                        height={128}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h2 className="font-cormorant text-2xl text-obsidian mb-1">{item.title}</h2>
                        <span className={`inline-block px-3 py-1 rounded-full text-[10px] font-jost font-semibold tracking-wider uppercase ${
                          item.stock_status === 'In Stock'
                            ? 'bg-patina/10 text-patina border border-patina/30'
                            : item.stock_status === 'Limited'
                            ? 'bg-terracotta/10 text-terracotta border border-terracotta/30'
                            : 'bg-obsidian/10 text-obsidian/50 border border-obsidian/30'
                        }`}>
                          {item.stock_status} ({item.stock_quantity})
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => startEdit(item)}
                          className="p-2 rounded-lg border border-bronze/30 text-bronze hover:bg-bronze/10 transition-colors"
                          title="Edit"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => setDeleteConfirm(item.id)}
                          className="p-2 rounded-lg border border-royalpurple/30 text-royalpurple hover:bg-royalpurple/10 transition-colors"
                          title="Delete"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                    {item.description && (
                      <p className="font-jost text-sm text-obsidian/70 line-clamp-2">{item.description}</p>
                    )}
                  </div>
                </div>
              )}

              {deleteConfirm === item.id && (
                <div className="mt-4 pt-4 border-t border-bronze/20 bg-royalpurple/10 rounded-lg p-4 relative z-10">
                  <p className="font-jost text-sm text-obsidian mb-3 font-medium">Are you sure you want to delete this item? This action cannot be undone.</p>
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleDelete(item.id)}
                      style={{ backgroundColor: '#7c3aed', color: '#ffffff' }}
                      className="px-6 py-3 rounded-lg font-jost text-sm font-semibold tracking-wider uppercase hover:opacity-90 transition-all shadow-md hover:shadow-lg relative z-20"
                    >
                      Yes, Delete
                    </button>
                    <button
                      onClick={() => setDeleteConfirm(null)}
                      style={{ backgroundColor: '#ffffff', color: '#1a1a1a' }}
                      className="px-6 py-3 rounded-lg border border-bronze/30 font-jost text-sm font-semibold tracking-wider uppercase hover:bg-bronze/10 transition-all relative z-20"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
