// app/inquire/page.tsx
// ─────────────────────────────────────────────────────────────
// RFQ submission page.
// Shows: selected item thumbnails + contact/delivery form.
// On submit: writes to `inquiries` then `inquiry_items` in Supabase.
// ─────────────────────────────────────────────────────────────

'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { useRfqCart } from '@/context/RfqCartContext';
import { supabase } from '@/lib/supabase';

type FormState = {
  client_name: string;
  client_email: string;
  delivery_location: string;
};

type SubmitStatus = 'idle' | 'loading' | 'success' | 'error';

export default function InquirePage() {
  const router = useRouter();
  const { items, removeItem, clearCart, itemCount } = useRfqCart();

  const [form, setForm] = useState<FormState>({
    client_name: '',
    client_email: '',
    delivery_location: '',
  });
  const [status, setStatus] = useState<SubmitStatus>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  // If cart is empty, redirect back to catalog
  if (itemCount === 0 && status !== 'success') {
    return (
      <div className="min-h-screen bg-stone-50 flex flex-col items-center justify-center px-5 text-center">
        <p className="font-cormorant text-3xl text-stone-700 mb-2">
          Your inquiry is empty.
        </p>
        <p className="font-jost text-sm text-stone-400 mb-6">
          Return to the catalog and select pieces that interest you.
        </p>
        <Link
          href="/"
          className="font-jost text-xs tracking-widest uppercase border border-stone-800 text-stone-800 px-6 py-2.5 hover:bg-stone-800 hover:text-white transition-colors"
        >
          Browse Collection
        </Link>
      </div>
    );
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (itemCount === 0) return;

    setStatus('loading');
    setErrorMsg('');

    try {
      // ── Step 1: Insert the inquiry record ────────────
      const { data: inquiryData, error: inquiryError } = await supabase
        .from('inquiries')
        .insert({
          client_name:       form.client_name.trim(),
          client_email:      form.client_email.trim().toLowerCase(),
          delivery_location: form.delivery_location.trim(),
        })
        .select('id')
        .single();

      if (inquiryError || !inquiryData) {
        throw new Error(inquiryError?.message ?? 'Failed to create inquiry.');
      }

      // ── Step 2: Insert one row per selected item ─────
      const inquiryItems = items.map(item => ({
        inquiry_id: inquiryData.id,
        item_id:    item.id,
      }));

      const { error: itemsError } = await supabase
        .from('inquiry_items')
        .insert(inquiryItems);

      if (itemsError) {
        throw new Error(itemsError.message);
      }

      // ── Step 3: Clear cart and show success ──────────
      clearCart();
      setStatus('success');

    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'An unexpected error occurred.';
      setErrorMsg(message);
      setStatus('error');
    }
  }

  // ── Success screen ─────────────────────────────────
  if (status === 'success') {
    return (
      <div className="min-h-screen bg-stone-50 flex flex-col items-center justify-center px-5 text-center">
        <div className="mb-4 w-12 h-12 rounded-full bg-parchment-100 flex items-center justify-center">
          <svg className="w-5 h-5 text-parchment-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <h1 className="font-cormorant text-3xl sm:text-4xl font-light text-stone-800 mb-2">
          Inquiry Received
        </h1>
        <p className="font-jost text-sm text-stone-500 max-w-sm leading-relaxed mb-8">
          Thank you. We have received your request and will prepare a custom quote
          within 48 hours. Please check your email for confirmation.
        </p>
        <Link
          href="/"
          className="font-jost text-xs tracking-widest uppercase border border-stone-800 text-stone-800 px-6 py-2.5 hover:bg-stone-800 hover:text-white transition-colors"
        >
          Continue Browsing
        </Link>
      </div>
    );
  }

  // ── Main Form ──────────────────────────────────────
  return (
    <div className="min-h-screen bg-stone-50">
      {/* Header */}
      <header className="border-b border-stone-200 bg-white">
        <div className="max-w-3xl mx-auto px-5 py-4 flex items-center gap-3">
          <Link
            href="/"
            className="text-stone-400 hover:text-stone-700 transition-colors"
            aria-label="Back to catalog"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <div>
            <p className="font-jost text-xs tracking-[0.2em] uppercase text-parchment-600">
              Adega Creations
            </p>
            <h1 className="font-cormorant text-xl font-semibold text-stone-800 leading-none">
              Submit an Inquiry
            </h1>
          </div>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-5 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">

          {/* ── Left: Selected Items ───────────────────── */}
          <div className="lg:col-span-2">
            <h2 className="font-cormorant text-xl font-semibold text-stone-800 mb-4">
              Selected Pieces <span className="text-stone-400 font-light">({itemCount})</span>
            </h2>
            <div className="space-y-3">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 bg-white border border-stone-100 rounded-sm p-2"
                >
                  {/* Thumbnail */}
                  <div className="w-14 h-14 shrink-0 bg-parchment-100 rounded-sm overflow-hidden">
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
                  {/* Title */}
                  <p className="font-jost text-sm text-stone-700 flex-1 leading-snug line-clamp-2">
                    {item.title}
                  </p>
                  {/* Remove */}
                  <button
                    onClick={() => removeItem(item.id)}
                    className="shrink-0 text-stone-300 hover:text-red-500 transition-colors p-1"
                    aria-label={`Remove ${item.title}`}
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>

            <p className="mt-4 font-jost text-xs text-stone-400 leading-relaxed">
              No payment is required. We will contact you with a custom quote that
              includes delivery and any applicable documentation.
            </p>
          </div>

          {/* ── Right: Contact Form ────────────────────── */}
          <div className="lg:col-span-3">
            <h2 className="font-cormorant text-xl font-semibold text-stone-800 mb-4">
              Your Details
            </h2>
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>

              {/* Name */}
              <div>
                <label
                  htmlFor="client_name"
                  className="block font-jost text-xs tracking-widest uppercase text-stone-500 mb-1.5"
                >
                  Full Name <span className="text-red-400">*</span>
                </label>
                <input
                  id="client_name"
                  name="client_name"
                  type="text"
                  required
                  value={form.client_name}
                  onChange={handleChange}
                  placeholder="e.g. Alexandra Voss"
                  className="
                    w-full bg-white border border-stone-200
                    px-4 py-2.5 rounded-sm
                    font-jost text-sm text-stone-800
                    placeholder:text-stone-300
                    focus:outline-none focus:border-stone-500 focus:ring-1 focus:ring-stone-300
                    transition-colors
                  "
                />
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="client_email"
                  className="block font-jost text-xs tracking-widest uppercase text-stone-500 mb-1.5"
                >
                  Email Address <span className="text-red-400">*</span>
                </label>
                <input
                  id="client_email"
                  name="client_email"
                  type="email"
                  required
                  value={form.client_email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className="
                    w-full bg-white border border-stone-200
                    px-4 py-2.5 rounded-sm
                    font-jost text-sm text-stone-800
                    placeholder:text-stone-300
                    focus:outline-none focus:border-stone-500 focus:ring-1 focus:ring-stone-300
                    transition-colors
                  "
                />
              </div>

              {/* Delivery Location */}
              <div>
                <label
                  htmlFor="delivery_location"
                  className="block font-jost text-xs tracking-widest uppercase text-stone-500 mb-1.5"
                >
                  Delivery Location <span className="text-red-400">*</span>
                </label>
                <input
                  id="delivery_location"
                  name="delivery_location"
                  type="text"
                  required
                  value={form.delivery_location}
                  onChange={handleChange}
                  placeholder="City, Country (e.g. Geneva, Switzerland)"
                  className="
                    w-full bg-white border border-stone-200
                    px-4 py-2.5 rounded-sm
                    font-jost text-sm text-stone-800
                    placeholder:text-stone-300
                    focus:outline-none focus:border-stone-500 focus:ring-1 focus:ring-stone-300
                    transition-colors
                  "
                />
                <p className="mt-1.5 font-jost text-xs text-stone-400">
                  Used to calculate shipping, insurance, and customs documentation.
                </p>
              </div>

              {/* Error message */}
              {status === 'error' && (
                <div className="bg-red-50 border border-red-200 rounded-sm p-3">
                  <p className="font-jost text-xs text-red-600">{errorMsg}</p>
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={status === 'loading' || itemCount === 0}
                className="
                  w-full bg-stone-800 text-stone-50
                  py-3 px-6 rounded-sm
                  font-jost text-xs tracking-widest uppercase font-semibold
                  hover:bg-parchment-700 disabled:opacity-50 disabled:cursor-not-allowed
                  transition-colors duration-200
                "
              >
                {status === 'loading' ? 'Submitting…' : `Submit Inquiry for ${itemCount} Item${itemCount > 1 ? 's' : ''}`}
              </button>

              <p className="font-jost text-xs text-stone-400 text-center">
                By submitting you agree to be contacted by email regarding your inquiry.
                No financial commitment is made at this stage.
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
