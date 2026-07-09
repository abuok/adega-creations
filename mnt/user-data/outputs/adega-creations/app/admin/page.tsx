// app/admin/page.tsx
// Simple redirect from /admin → /admin/upload

import { redirect } from 'next/navigation';

export default function AdminIndexPage() {
  redirect('/admin/upload');
}
