// components/CartButton.tsx
// ─────────────────────────────────────────────────────────────
// Sticky floating button that shows the cart count and links
// to the /inquire page. Appears once at least 1 item is added.
// ─────────────────────────────────────────────────────────────

'use client';

import Link from 'next/link';
import { useRfqCart } from '@/context/RfqCartContext';

export default function CartButton() {
  const { itemCount } = useRfqCart();

  // Don't render until there's something in the cart
  if (itemCount === 0) return null;

  return (
    <Link
      href="/inquire"
      className="
        fixed bottom-8 right-8 z-50
        flex items-center gap-3
        bg-terracotta-gradient text-parchment
        px-6 py-4 rounded-full
        shadow-xl
        text-sm font-jost font-semibold tracking-wide
        hover:shadow-2xl hover:scale-105
        transition-all duration-300
        animate-fade-in
      "
      aria-label={`View inquiry — ${itemCount} item${itemCount > 1 ? 's' : ''} selected`}
    >
      {/* Elegant briefcase icon */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="w-5 h-5 shrink-0"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2
             M9 5a2 2 0 002 2h2a2 2 0 002-2
             M9 5a2 2 0 012-2h2a2 2 0 012 2"
        />
      </svg>
      <span className="tracking-wider">Request Quote</span>
      {/* Badge */}
      <span className="
        bg-lapis text-white
        rounded-full w-6 h-6 text-xs
        flex items-center justify-center font-bold shadow-md
      ">
        {itemCount}
      </span>
    </Link>
  );
}
