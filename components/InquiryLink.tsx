"use client"
// components/InquiryLink.tsx
import Link from "next/link"
import { useRfqCart } from "@/context/RfqCartContext"

export default function InquiryLink() {
  const { items } = useRfqCart()
  const count = items.length

  return (
    <Link
      href="/inquire"
      className="inline-flex items-center gap-2 rounded-full bg-agedgold/90 px-5 py-2.5 text-sm font-medium text-obsidian hover:bg-terracotta transition-all duration-300 shadow-lg hover:shadow-xl backdrop-blur-sm"
    >
      <span className="tracking-wider">Inquiry</span>
      {count > 0 && (
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-royalpurple text-white text-xs font-semibold shadow-md">
          {count}
        </span>
      )}
    </Link>
  )
}