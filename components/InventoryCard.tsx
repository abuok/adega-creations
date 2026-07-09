// components/InventoryCard.tsx
// ─────────────────────────────────────────────────────────────
// Single item card for the public gallery.
// Handles its own cart toggle state via useRfqCart.
// ─────────────────────────────────────────────────────────────

'use client';

import Image from 'next/image';
import { useRfqCart } from '@/context/RfqCartContext';
import type { InventoryItem } from '@/lib/supabase';

type Props = {
  item: InventoryItem;
};

export default function InventoryCard({ item }: Props) {
  const { addItem, removeItem, isInCart } = useRfqCart();
  const selected = isInCart(item.id);

  function handleToggle() {
    if (selected) {
      removeItem(item.id);
    } else {
      addItem({ id: item.id, title: item.title, image_url: item.image_url });
    }
  }

  return (
    <div
      className="
        break-inside-avoid mb-6
        bg-white border border-bronze/20
        rounded-lg overflow-hidden
        shadow-premium hover:shadow-premium-hover
        transition-all duration-500
        animate-fade-in group
      "
    >
      {/* Image */}
      <div className="relative w-full overflow-hidden bg-parchment">
        {item.image_url ? (
          <Image
            src={item.image_url}
            alt={item.title}
            width={600}
            height={400}
            className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        ) : (
          // Elegant placeholder when no image is uploaded
          <div className="w-full h-64 flex items-center justify-center bg-gradient-to-br from-parchment to-bronze/20">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-3 rounded-full border-2 border-bronze/30 flex items-center justify-center">
                <svg className="w-8 h-8 text-bronze/50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <span className="text-bronze/40 text-xs tracking-widest uppercase">
                Image Coming Soon
              </span>
            </div>
          </div>
        )}

        {/* "Selected" overlay badge */}
        {selected && (
          <div className="absolute inset-0 bg-obsidian/70 backdrop-blur-sm flex items-center justify-center transition-all duration-300">
            <div className="bg-agedgold text-obsidian px-6 py-3 rounded-full shadow-xl">
              <span className="text-sm font-jost font-semibold tracking-widest uppercase flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Selected
              </span>
            </div>
          </div>
        )}
        
        {/* Decorative corner accent */}
        <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-bl from-bronze/20 to-transparent" />
      </div>

      {/* Details */}
      <div className="p-5">
        <div className="flex items-start justify-between mb-3">
          <h2 className="
            font-cormorant text-2xl font-semibold
            text-obsidian leading-tight
            group-hover:text-agedgold transition-colors duration-300
          ">
            {item.title}
          </h2>
          <div className="w-2 h-2 rounded-full bg-patina/50 mt-2" />
        </div>

        {item.description && (
          <p className="
            font-jost text-sm text-obsidian/70
            leading-relaxed line-clamp-4 mb-5
            font-light
          ">
            {item.description}
          </p>
        )}

        {/* Add / Remove toggle button */}
        <button
          onClick={handleToggle}
          className={`
            w-full py-3 px-4 rounded-md
            text-xs font-jost font-semibold tracking-widest uppercase
            border transition-all duration-300
            ${
              selected
                ? 'bg-royalpurple text-white border-royalpurple hover:bg-royalpurple/90 shadow-lg'
                : 'bg-transparent text-obsidian border-bronze/40 hover:bg-bronze hover:text-obsidian hover:border-bronze shadow-md hover:shadow-lg'
            }
          `}
          aria-pressed={selected}
        >
          {selected ? 'Remove from Inquiry' : 'Add to Inquiry'}
        </button>
      </div>
    </div>
  );
}
