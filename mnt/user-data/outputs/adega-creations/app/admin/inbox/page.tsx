// app/admin/inbox/page.tsx
// ─────────────────────────────────────────────────────────────
// Admin inbox: shows all submitted RFQs with client details,
// delivery location, and thumbnails of every requested item.
// Admins can update the inquiry status (New → Reviewed → Quoted).
// ─────────────────────────────────────────────────────────────

'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { supabase } from '@/lib/supabase';
import type { InquiryWithItems, Inquiry } from '@/lib/supabase';

const STATUS_OPTIONS: Inquiry['status'][] = ['New', 'Reviewed', 'Quoted', 'Closed'];

const STATUS_COLORS: Record<Inquiry['status'], string> = {
  New:      'bg-blue-50  text-blue-700  border-blue-200',
  Reviewed: 'bg-amber-50 text-amber-700 border-amber-200',
  Quoted:   'bg-emerald-50 text-emerald-700 border-emerald-200',
  Closed:   'bg-stone-100 text-stone-500  border-stone-200',
};

export default function AdminInboxPage() {
  const [inquiries,   setInquiries]   = useState<InquiryWithItems[]>([]);
  const [loading,     setLoading]     = useState(true);
  const [filterStatus, setFilterStatus] = useState<Inquiry['status'] | 'All'>('All');

  useEffect(() => {
    fetchInquiries();
  }, []);

  async function fetchInquiries() {
    setLoading(true);

    // Fetch inquiries with nested inquiry_items → inventory (title + image)
    const { data, error } = await supabase
      .from('inquiries')
      .select(`
        *,
        inquiry_items (
          item_id,
          inventory (
            id,
            title,
            image_url
          )
        )
      `)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Inbox fetch error:', error.message);
    } else {
      setInquiries((data as InquiryWithItems[]) ?? []);
    }
    setLoading(false);
  }

  async function updateInquiryStatus(id: string, newStatus: Inquiry['status']) {
    await supabase.from('inquiries').update({ status: newStatus }).eq('id', id);
    // Optimistic update in local state
    setInquiries(prev =>
      prev.map(inq => inq.id === id ? { ...inq, status: newStatus } : inq)
    );
  }

  // ── Filter ──────────────────────────────────────────
  const filtered = filterStatus === 'All'
    ? inquiries
    : inquiries.filter(inq => inq.status === filterStatus);

  // ── Count badges ────────────────────────────────────
  const newCount = inquiries.filter(i => i.status === 'New').length;

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="font-cormorant text-2xl font-semibold text-stone-800">
            Inquiry Inbox
            {newCount > 0 && (
              <span className="ml-2 font-jost text-sm font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded-full px-2 py-0.5">
                {newCount} new
              </span>
            )}
          </h2>
          <p className="font-jost text-xs text-stone-400 mt-0.5">
            {inquiries.length} total {inquiries.length === 1 ? 'inquiry' : 'inquiries'}
          </p>
        </div>

        {/* Refresh */}
        <button
          onClick={fetchInquiries}
          className="self-start sm:self-auto font-jost text-xs text-stone-500 hover:text-stone-800 border border-stone-200 px-3 py-1.5 rounded-sm hover:border-stone-400 transition-colors flex items-center gap-1.5"
        >
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          Refresh
        </button>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {(['All', ...STATUS_OPTIONS] as const).map(s => (
          <button
            key={s}
            onClick={() => setFilterStatus(s)}
            className={`
              font-jost text-xs px-3 py-1.5 rounded-sm border transition-colors
              ${filterStatus === s
                ? 'bg-stone-800 text-white border-stone-800'
                : 'bg-white text-stone-500 border-stone-200 hover:border-stone-400'
              }
            `}
          >
            {s}
            {s !== 'All' && (
              <span className="ml-1.5 opacity-60">
                {inquiries.filter(i => i.status === s).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ── Inquiry Cards ──────────────────────────────── */}
      {loading ? (
        <div className="flex justify-center py-16">
          <div className="w-5 h-5 border-2 border-stone-300 border-t-stone-700 rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16">
          <p className="font-cormorant text-2xl text-stone-400">No inquiries yet.</p>
          <p className="font-jost text-xs text-stone-400 mt-1">
            Submissions from the client catalog will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((inquiry) => (
            <InquiryCard
              key={inquiry.id}
              inquiry={inquiry}
              onStatusChange={updateInquiryStatus}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ── Sub-component: individual inquiry card ─────────────

function InquiryCard({
  inquiry,
  onStatusChange,
}: {
  inquiry: InquiryWithItems;
  onStatusChange: (id: string, status: Inquiry['status']) => void;
}) {
  const [open, setOpen] = useState(inquiry.status === 'New');

  const itemCount = inquiry.inquiry_items?.length ?? 0;
  const formattedDate = new Date(inquiry.created_at).toLocaleString('en-GB', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });

  return (
    <div className={`
      bg-white border rounded-sm overflow-hidden
      ${inquiry.status === 'New' ? 'border-blue-200 shadow-sm shadow-blue-50' : 'border-stone-200'}
    `}>
      {/* ── Collapsed Header (always visible) ─────────── */}
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full text-left px-5 py-4 flex items-center gap-4 hover:bg-stone-50 transition-colors"
      >
        {/* Expand arrow */}
        <svg
          className={`w-3.5 h-3.5 shrink-0 text-stone-400 transition-transform duration-200 ${open ? 'rotate-90' : ''}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
        </svg>

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-jost text-sm font-semibold text-stone-800">
              {inquiry.client_name}
            </span>
            <span className="font-jost text-xs text-stone-400">
              {inquiry.client_email}
            </span>
          </div>
          <div className="flex items-center gap-3 mt-0.5">
            <span className="font-jost text-xs text-stone-400">
              📍 {inquiry.delivery_location}
            </span>
            <span className="font-jost text-xs text-stone-300">·</span>
            <span className="font-jost text-xs text-stone-400">
              {itemCount} item{itemCount !== 1 ? 's' : ''}
            </span>
            <span className="font-jost text-xs text-stone-300">·</span>
            <span className="font-jost text-xs text-stone-400">
              {formattedDate}
            </span>
          </div>
        </div>

        {/* Status badge (prevents click propagation to avoid toggle) */}
        <span
          className={`
            shrink-0 font-jost text-xs px-2.5 py-1 rounded-full border font-medium
            ${STATUS_COLORS[inquiry.status]}
          `}
          onClick={e => e.stopPropagation()}
        >
          {inquiry.status}
        </span>
      </button>

      {/* ── Expanded Body ──────────────────────────────── */}
      {open && (
        <div className="border-t border-stone-100 px-5 py-5 space-y-5">

          {/* Client details grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <DetailField label="Full Name"         value={inquiry.client_name} />
            <DetailField label="Email"             value={inquiry.client_email} />
            <DetailField label="Delivery Location" value={inquiry.delivery_location} />
          </div>

          {/* Requested items */}
          <div>
            <p className="font-jost text-xs tracking-widest uppercase text-stone-400 mb-2">
              Requested Items ({itemCount})
            </p>
            {itemCount === 0 ? (
              <p className="font-jost text-xs text-stone-400">No items attached.</p>
            ) : (
              <div className="flex flex-wrap gap-3">
                {inquiry.inquiry_items.map(({ item_id, inventory: inv }) => (
                  <div
                    key={item_id}
                    className="flex items-center gap-2 bg-stone-50 border border-stone-100 rounded-sm p-2 max-w-[220px]"
                  >
                    <div className="w-10 h-10 shrink-0 rounded-sm overflow-hidden bg-parchment-100">
                      {inv?.image_url ? (
                        <Image
                          src={inv.image_url}
                          alt={inv.title ?? ''}
                          width={40}
                          height={40}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-parchment-200" />
                      )}
                    </div>
                    <p className="font-jost text-xs text-stone-700 leading-snug line-clamp-2">
                      {inv?.title ?? 'Deleted item'}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Status update */}
          <div className="flex items-center gap-3 pt-1">
            <label className="font-jost text-xs tracking-widest uppercase text-stone-400 shrink-0">
              Update Status:
            </label>
            <select
              value={inquiry.status}
              onChange={e => onStatusChange(inquiry.id, e.target.value as Inquiry['status'])}
              className="
                font-jost text-xs text-stone-700 bg-white
                border border-stone-200 rounded-sm px-2.5 py-1.5
                focus:outline-none focus:border-stone-400 transition-colors
              "
            >
              {STATUS_OPTIONS.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Helper: labelled field ─────────────────────────────

function DetailField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="font-jost text-xs tracking-widest uppercase text-stone-400 mb-0.5">
        {label}
      </p>
      <p className="font-jost text-sm text-stone-800 break-words">{value}</p>
    </div>
  );
}
