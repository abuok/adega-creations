// app/admin/upload/page.tsx
// ─────────────────────────────────────────────────────────────
// Admin page to upload a new Adega Creations item:
//   1. Pick an image file → upload to Supabase Storage bucket
//   2. Fill in title + description
//   3. Submit → insert row in `inventory` table
// Also shows the 10 most recent inventory items below the form
// so the admin can confirm uploads and mark items as Sold.
// ─────────────────────────────────────────────────────────────

'use client';

import { useState, useEffect, useRef, FormEvent, ChangeEvent } from 'react';
import Image from 'next/image';
import { supabase } from '@/lib/supabase';
import type { InventoryItem } from '@/lib/supabase';

type UploadStatus = 'idle' | 'uploading' | 'success' | 'error';

export default function AdminUploadPage() {
  // ── Form state ─────────────────────────────────────
  const [title,       setTitle]       = useState('');
  const [description, setDescription] = useState('');
  const [file,        setFile]         = useState<File | null>(null);
  const [preview,     setPreview]      = useState<string | null>(null);
  const [status,      setStatus]       = useState<UploadStatus>('idle');
  const [errorMsg,    setErrorMsg]     = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── Recent inventory list ───────────────────────────
  const [inventory, setInventory]   = useState<InventoryItem[]>([]);
  const [loadingList, setLoadingList] = useState(true);

  useEffect(() => {
    fetchRecentInventory();
  }, []);

  async function fetchRecentInventory() {
    setLoadingList(true);
    const { data } = await supabase
      .from('inventory')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(20);
    setInventory(data ?? []);
    setLoadingList(false);
  }

  // ── Image preview on file pick ─────────────────────
  function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
    const picked = e.target.files?.[0] ?? null;
    setFile(picked);
    if (picked) {
      const url = URL.createObjectURL(picked);
      setPreview(url);
    } else {
      setPreview(null);
    }
  }

  // ── Submit handler ─────────────────────────────────
  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!file || !title.trim()) return;

    setStatus('uploading');
    setErrorMsg('');

    try {
      // 1. Build a unique, URL-safe file path in the bucket
      const ext      = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

      // 2. Upload to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('antiquities_images')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false,
        });

      if (uploadError) throw new Error(`Storage: ${uploadError.message}`);

      // 3. Get the public URL for the uploaded image
      const { data: urlData } = supabase.storage
        .from('antiquities_images')
        .getPublicUrl(fileName);

      const publicUrl = urlData.publicUrl;

      // 4. Insert the inventory record
      const { error: insertError } = await supabase
        .from('inventory')
        .insert({
          title:       title.trim(),
          description: description.trim() || null,
          image_url:   publicUrl,
          status:      'Available',
        });

      if (insertError) throw new Error(`DB: ${insertError.message}`);

      // 5. Reset form and refresh list
      setTitle('');
      setDescription('');
      setFile(null);
      setPreview(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      setStatus('success');
      fetchRecentInventory();

      // Auto-clear success message after 4s
      setTimeout(() => setStatus('idle'), 4000);

    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Upload failed.');
      setStatus('error');
    }
  }

  // ── Status update (mark as Sold / Available) ────────
  async function updateStatus(id: string, newStatus: InventoryItem['status']) {
    await supabase.from('inventory').update({ status: newStatus }).eq('id', id);
    fetchRecentInventory();
  }

  // ── Delete item ─────────────────────────────────────
  async function deleteItem(id: string, imageUrl: string | null) {
    if (!confirm('Permanently delete this item and its image?')) return;

    // Extract the file path from the public URL
    if (imageUrl) {
      const path = imageUrl.split('/antiquities_images/')[1];
      if (path) {
        await supabase.storage.from('antiquities_images').remove([path]);
      }
    }
    await supabase.from('inventory').delete().eq('id', id);
    fetchRecentInventory();
  }

  // ── Render ─────────────────────────────────────────
  return (
    <div className="space-y-10">

      {/* ── Upload Form ─────────────────────────────── */}
      <section>
        <h2 className="font-cormorant text-2xl font-semibold text-stone-800 mb-5">
          Add New Item
        </h2>

        <form
          onSubmit={handleSubmit}
          className="bg-white border border-stone-200 rounded-sm p-6 space-y-5"
        >
          {/* Image picker + preview side by side */}
          <div className="flex flex-col sm:flex-row gap-5">

            {/* File input */}
            <div className="flex-1">
              <label className="block font-jost text-xs tracking-widest uppercase text-stone-500 mb-1.5">
                Image <span className="text-red-400">*</span>
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                required
                className="
                  w-full font-jost text-sm text-stone-600
                  file:mr-3 file:py-1.5 file:px-4
                  file:rounded-sm file:border file:border-stone-300
                  file:bg-transparent file:text-stone-600 file:text-xs
                  file:font-jost file:cursor-pointer
                  hover:file:bg-stone-50 transition-colors
                "
              />
              <p className="mt-1 font-jost text-xs text-stone-400">
                JPG, PNG, or WebP. Max recommended: 4 MB.
              </p>
            </div>

            {/* Preview */}
            {preview && (
              <div className="w-full sm:w-32 h-32 shrink-0 rounded-sm overflow-hidden bg-parchment-100 border border-stone-200">
                <Image
                  src={preview}
                  alt="Preview"
                  width={128}
                  height={128}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>

          {/* Title */}
          <div>
            <label
              htmlFor="title"
              className="block font-jost text-xs tracking-widest uppercase text-stone-500 mb-1.5"
            >
              Title <span className="text-red-400">*</span>
            </label>
            <input
              id="title"
              type="text"
              required
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g. Hand-Thrown Stoneware Vase, Limited Edition"
              className="
                w-full bg-white border border-stone-200 rounded-sm
                px-4 py-2.5 font-jost text-sm text-stone-800
                placeholder:text-stone-300
                focus:outline-none focus:border-stone-500 focus:ring-1 focus:ring-stone-200
                transition-colors
              "
            />
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="description"
              className="block font-jost text-xs tracking-widest uppercase text-stone-500 mb-1.5"
            >
              Description
            </label>
            <textarea
              id="description"
              rows={3}
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Materials, dimensions, origin, condition…"
              className="
                w-full bg-white border border-stone-200 rounded-sm
                px-4 py-2.5 font-jost text-sm text-stone-800
                placeholder:text-stone-300 resize-none
                focus:outline-none focus:border-stone-500 focus:ring-1 focus:ring-stone-200
                transition-colors
              "
            />
          </div>

          {/* Feedback */}
          {status === 'success' && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-sm px-4 py-2.5">
              <p className="font-jost text-xs text-emerald-700">
                ✓ Item uploaded successfully and is now live in the catalog.
              </p>
            </div>
          )}
          {status === 'error' && (
            <div className="bg-red-50 border border-red-200 rounded-sm px-4 py-2.5">
              <p className="font-jost text-xs text-red-600">{errorMsg}</p>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={status === 'uploading' || !file || !title.trim()}
            className="
              bg-stone-800 text-stone-50
              py-2.5 px-6 rounded-sm
              font-jost text-xs tracking-widest uppercase font-semibold
              hover:bg-parchment-700 disabled:opacity-40 disabled:cursor-not-allowed
              transition-colors duration-200
              flex items-center gap-2
            "
          >
            {status === 'uploading' && (
              <span className="w-3.5 h-3.5 border-2 border-stone-500 border-t-white rounded-full animate-spin inline-block" />
            )}
            {status === 'uploading' ? 'Uploading…' : 'Upload to Catalog'}
          </button>
        </form>
      </section>

      {/* ── Recent Inventory List ─────────────────────── */}
      <section>
        <h2 className="font-cormorant text-2xl font-semibold text-stone-800 mb-5">
          Current Inventory
        </h2>

        {loadingList ? (
          <div className="flex justify-center py-10">
            <div className="w-5 h-5 border-2 border-stone-300 border-t-stone-700 rounded-full animate-spin" />
          </div>
        ) : inventory.length === 0 ? (
          <p className="font-jost text-sm text-stone-400 py-6 text-center">
            No items yet. Upload one above.
          </p>
        ) : (
          <div className="space-y-3">
            {inventory.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-stone-200 rounded-sm p-4 flex items-center gap-4"
              >
                {/* Thumbnail */}
                <div className="w-14 h-14 shrink-0 rounded-sm overflow-hidden bg-parchment-100">
                  {item.image_url ? (
                    <Image
                      src={item.image_url}
                      alt={item.title}
                      width={56}
                      height={56}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-parchment-200" />
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="font-jost text-sm font-medium text-stone-800 truncate">
                    {item.title}
                  </p>
                  <p className="font-jost text-xs text-stone-400 mt-0.5">
                    Added {new Date(item.created_at).toLocaleDateString('en-GB', {
                      day: 'numeric', month: 'short', year: 'numeric',
                    })}
                  </p>
                </div>

                {/* Status badge */}
                <span className={`
                  shrink-0 font-jost text-xs px-2.5 py-1 rounded-full font-medium
                  ${item.status === 'Available' ? 'bg-emerald-50 text-emerald-700' : ''}
                  ${item.status === 'Pending'   ? 'bg-amber-50  text-amber-700'   : ''}
                  ${item.status === 'Sold'      ? 'bg-stone-100 text-stone-500'   : ''}
                `}>
                  {item.status}
                </span>

                {/* Actions */}
                <div className="shrink-0 flex items-center gap-2">
                  {item.status !== 'Sold' ? (
                    <button
                      onClick={() => updateStatus(item.id, 'Sold')}
                      className="font-jost text-xs text-stone-400 hover:text-stone-700 border border-stone-200 px-2.5 py-1 rounded-sm hover:border-stone-400 transition-colors"
                    >
                      Mark Sold
                    </button>
                  ) : (
                    <button
                      onClick={() => updateStatus(item.id, 'Available')}
                      className="font-jost text-xs text-stone-400 hover:text-emerald-600 border border-stone-200 px-2.5 py-1 rounded-sm transition-colors"
                    >
                      Re-list
                    </button>
                  )}
                  <button
                    onClick={() => deleteItem(item.id, item.image_url)}
                    className="font-jost text-xs text-stone-300 hover:text-red-500 transition-colors p-1"
                    aria-label="Delete item"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
