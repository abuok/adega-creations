// app/admin/login/page.tsx
// ─────────────────────────────────────────────────────────────
// Admin login screen using Supabase Email + Password auth.
// On success, the admin layout listener redirects to /admin/upload.
// ─────────────────────────────────────────────────────────────

'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    const { error: authError } = await supabase.auth.signInWithPassword({
      email:    email.trim().toLowerCase(),
      password: password,
    });

    if (authError) {
      setError(authError.message);
      setLoading(false);
    } else {
      router.push('/admin/upload');
    }
  }

  return (
    <div className="min-h-screen bg-stone-900 flex items-center justify-center px-5">
      <div className="w-full max-w-sm">

        {/* Logo / title */}
        <div className="text-center mb-8">
          <p className="font-jost text-xs tracking-[0.3em] uppercase text-parchment-500 mb-1">
            Adega Creations
          </p>
          <h1 className="font-cormorant text-3xl font-semibold text-stone-100">
            Admin Access
          </h1>
        </div>

        {/* Card */}
        <div className="bg-stone-800 border border-stone-700 rounded-sm p-6">
          <form onSubmit={handleLogin} className="space-y-4" noValidate>

            <div>
              <label
                htmlFor="email"
                className="block font-jost text-xs tracking-widest uppercase text-stone-400 mb-1.5"
              >
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="
                  w-full bg-stone-900 border border-stone-600
                  px-4 py-2.5 rounded-sm
                  font-jost text-sm text-stone-100
                  placeholder:text-stone-600
                  focus:outline-none focus:border-parchment-500
                  transition-colors
                "
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block font-jost text-xs tracking-widest uppercase text-stone-400 mb-1.5"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="
                  w-full bg-stone-900 border border-stone-600
                  px-4 py-2.5 rounded-sm
                  font-jost text-sm text-stone-100
                  placeholder:text-stone-600
                  focus:outline-none focus:border-parchment-500
                  transition-colors
                "
              />
            </div>

            {error && (
              <p className="font-jost text-xs text-red-400 bg-red-950/40 border border-red-900/50 rounded-sm px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="
                w-full bg-parchment-600 text-stone-50
                py-2.5 px-6 rounded-sm mt-2
                font-jost text-xs tracking-widest uppercase font-semibold
                hover:bg-parchment-500 disabled:opacity-50 disabled:cursor-not-allowed
                transition-colors duration-200
              "
            >
              {loading ? 'Signing in…' : 'Sign In'}
            </button>
          </form>
        </div>

        <p className="text-center font-jost text-xs text-stone-600 mt-4">
          Access is restricted to authorised personnel only.
        </p>
      </div>
    </div>
  );
}
