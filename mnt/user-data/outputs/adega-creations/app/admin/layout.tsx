// app/admin/layout.tsx
// ─────────────────────────────────────────────────────────────
// Admin area layout. Wraps all /admin/* routes.
// Checks for an active Supabase session on mount;
// redirects to /admin/login if not authenticated.
// ─────────────────────────────────────────────────────────────

'use client';

import { useEffect, useState, ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

export default function AdminLayout({ children }: { children: ReactNode }) {
  const router   = useRouter();
  const pathname = usePathname();
  const isLoginPage = pathname === '/admin/login';

  const [checking, setChecking] = useState(true);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    // Check session once on mount
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session && !isLoginPage) {
        router.replace('/admin/login');
      } else {
        setUserEmail(session?.user?.email ?? null);
        setChecking(false);
      }
    });

    // Listen for auth state changes (logout, login)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session && !isLoginPage) {
        router.replace('/admin/login');
      }
      setUserEmail(session?.user?.email ?? null);
    });

    return () => subscription.unsubscribe();
  }, [router, isLoginPage]);

  // Show nothing while verifying session to avoid flash
  if (checking && !isLoginPage) {
    return (
      <div className="min-h-screen bg-stone-900 flex items-center justify-center">
        <div className="w-5 h-5 border-2 border-stone-600 border-t-parchment-400 rounded-full animate-spin" />
      </div>
    );
  }

  // Login page renders without the admin shell
  if (isLoginPage) return <>{children}</>;

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push('/admin/login');
  }

  return (
    <div className="min-h-screen bg-stone-100 flex flex-col">
      {/* ── Admin Nav ─────────────────────────────────── */}
      <nav className="bg-stone-900 text-stone-300 px-5 py-3 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <span className="font-cormorant text-lg text-parchment-400 font-semibold">
            Adega Creations
          </span>
          <Link
            href="/admin/upload"
            className="font-jost text-xs tracking-wide hover:text-white transition-colors"
          >
            Upload
          </Link>
          <Link
            href="/admin/inbox"
            className="font-jost text-xs tracking-wide hover:text-white transition-colors"
          >
            Inbox
          </Link>
          <Link
            href="/"
            target="_blank"
            className="font-jost text-xs tracking-wide hover:text-white transition-colors"
          >
            View Site ↗
          </Link>
        </div>
        <div className="flex items-center gap-4">
          {userEmail && (
            <span className="hidden sm:block font-jost text-xs text-stone-500 truncate max-w-[160px]">
              {userEmail}
            </span>
          )}
          <button
            onClick={handleLogout}
            className="font-jost text-xs text-stone-400 hover:text-red-400 transition-colors"
          >
            Sign Out
          </button>
        </div>
      </nav>

      {/* ── Page Content ──────────────────────────────── */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-5 py-8">
        {children}
      </main>
    </div>
  );
}
