// app/admin/page.tsx
// ─────────────────────────────────────────────────────────────
// Admin dashboard - main entry point for admin functions
// ─────────────────────────────────────────────────────────────

import Link from 'next/link';

export default function AdminPage() {
  return (
    <main className="max-w-6xl mx-auto px-5 py-12 animate-fade-in">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-4">
          <div className="h-px w-12 bg-bronze" />
          <span className="font-jost text-xs tracking-[0.3em] uppercase text-bronze">
            Administration
          </span>
          <div className="h-px flex-1 bg-bronze/30" />
        </div>
        <h1 className="font-cormorant text-4xl text-obsidian">Admin Dashboard</h1>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <Link
          href="/admin/inbox"
          className="bg-white rounded-2xl shadow-premium p-8 border border-bronze/20 hover:shadow-premium-hover transition-all duration-300 group"
        >
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-lg bg-bronze/10 flex items-center justify-center flex-shrink-0">
              <svg className="w-6 h-6 text-bronze" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
              </svg>
            </div>
            <div>
              <h2 className="font-cormorant text-2xl text-obsidian mb-2 group-hover:text-agedgold transition-colors">
                Inbox
              </h2>
              <p className="font-jost text-sm text-obsidian/60">
                View and manage client inquiries
              </p>
            </div>
          </div>
        </Link>

        <Link
          href="/admin/upload"
          className="bg-white rounded-2xl shadow-premium p-8 border border-bronze/20 hover:shadow-premium-hover transition-all duration-300 group"
        >
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-lg bg-patina/10 flex items-center justify-center flex-shrink-0">
              <svg className="w-6 h-6 text-patina" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <h2 className="font-cormorant text-2xl text-obsidian mb-2 group-hover:text-agedgold transition-colors">
                Upload
              </h2>
              <p className="font-jost text-sm text-obsidian/60">
                Add new pieces to the gallery
              </p>
            </div>
          </div>
        </Link>

        <Link
          href="/admin/inventory"
          className="bg-white rounded-2xl shadow-premium p-8 border border-bronze/20 hover:shadow-premium-hover transition-all duration-300 group"
        >
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-lg bg-terracotta/10 flex items-center justify-center flex-shrink-0">
              <svg className="w-6 h-6 text-terracotta" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <div>
              <h2 className="font-cormorant text-2xl text-obsidian mb-2 group-hover:text-agedgold transition-colors">
                Inventory
              </h2>
              <p className="font-jost text-sm text-obsidian/60">
                View, edit, or delete items
              </p>
            </div>
          </div>
        </Link>
      </div>
    </main>
  );
}
