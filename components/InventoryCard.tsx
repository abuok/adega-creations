// components/InventoryCard.tsx
// ─────────────────────────────────────────────────────────────
// Single item card for the public gallery.
// Handles its own cart toggle state via useRfqCart.
// ─────────────────────────────────────────────────────────────

'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useRfqCart } from '@/context/RfqCartContext';
import type { InventoryItem } from '@/lib/supabase';

type Props = {
  item: InventoryItem;
};

export default function InventoryCard({ item }: Props) {
  const { addItem, removeItem, isInCart } = useRfqCart();
  const selected = isInCart(item.id);
  const [quantity, setQuantity] = useState(1);

  // Disable if out of stock
  const isOutOfStock = item.stock_status === 'Out of Stock';
  const maxQuantity = item.stock_quantity || 99;

  function handleToggle() {
    if (selected) {
      removeItem(item.id);
    } else {
      addItem({ id: item.id, title: item.title, image_url: item.image_url, quantity });
    }
  }

  return (
    <div
      className="
        break-inside-avoid mb-6
        bg-white border border-bronze/20
        rounded-xl overflow-hidden
        shadow-premium hover:shadow-premium-hover
        transition-all duration-500
        animate-fade-in group
        hover:-translate-y-1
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
          // Elegant placeholder with pattern when no image is uploaded
          <div className="w-full h-72 flex items-center justify-center bg-gradient-to-br from-parchment via-bronze/10 to-patina/5 relative overflow-hidden">
            {/* Subtle pattern overlay */}
            <div className="absolute inset-0 opacity-5">
              <div className="w-full h-full" style={{
                backgroundImage: `radial-gradient(circle at 2px 2px, rgba(139, 107, 82, 0.5) 1px, transparent 0)`,
                backgroundSize: '24px 24px'
              }} />
            </div>
            <div className="text-center relative z-10">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full border-2 border-bronze/30 flex items-center justify-center bg-white/50 backdrop-blur-sm">
                <svg className="w-10 h-10 text-bronze/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <span className="text-bronze/50 text-xs tracking-widest uppercase font-jost">
                Image Coming Soon
              </span>
            </div>
          </div>
        )}

        {/* Stock status badge */}
        <div className="absolute top-3 left-3 z-10">
          <span className={`
            px-3 py-1 rounded-full text-[10px] font-jost font-semibold tracking-wider uppercase
            ${
              item.stock_status === 'In Stock'
                ? 'bg-patina/10 text-patina border border-patina/30'
                : item.stock_status === 'Limited'
                ? 'bg-terracotta/10 text-terracotta border border-terracotta/30'
                : 'bg-obsidian/10 text-obsidian/50 border border-obsidian/30'
            }
          `}>
            {item.stock_status}
          </span>
        </div>

        {/* "Selected" overlay badge */}
        {selected && (
          <div className="absolute inset-0 bg-obsidian/75 backdrop-blur-md flex items-center justify-center transition-all duration-300">
            <div className="bg-agedgold text-obsidian px-8 py-4 rounded-full shadow-2xl transform scale-110">
              <span className="text-sm font-jost font-semibold tracking-widest uppercase flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Selected
              </span>
            </div>
          </div>
        )}
        
        {/* Decorative corner accents */}
        <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-bl from-bronze/15 to-transparent" />
        <div className="absolute bottom-0 left-0 w-16 h-16 bg-gradient-to-tr from-patina/10 to-transparent" />
      </div>

      {/* Details */}
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <h2 className="
            font-cormorant text-2xl font-semibold
            text-obsidian leading-tight
            group-hover:text-agedgold transition-colors duration-300
            flex-1 pr-3
          ">
            {item.title}
          </h2>
          <div className="w-2.5 h-2.5 rounded-full bg-patina/60 mt-2 flex-shrink-0 animate-pulse" />
        </div>

        {item.description && (
          <p className="
            font-jost text-sm text-obsidian/70
            leading-relaxed line-clamp-4 mb-6
            font-light
          ">
            {item.description}
          </p>
        )}

        {/* Add / Remove toggle button with quantity */}
        <div className="space-y-3">
          {!selected && !isOutOfStock && (
            <div className="flex items-center gap-2">
              <label className="text-xs font-jost text-obsidian/60 tracking-wider uppercase">Quantity:</label>
              <div className="flex items-center border border-bronze/30 rounded-lg overflow-hidden">
                <button
                  type="button"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-3 py-2 bg-parchment hover:bg-bronze/10 transition-colors font-jost text-sm"
                >
                  −
                </button>
                <input
                  type="number"
                  min="1"
                  max={maxQuantity}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.min(maxQuantity, Math.max(1, parseInt(e.target.value) || 1)))}
                  className="w-16 text-center py-2 font-jost text-sm border-x border-bronze/30 focus:outline-none [-moz-appearance:_textfield] [&::-webkit-inner-spin-button]:hidden [&::-webkit-outer-spin-button]:hidden"
                />
                <button
                  type="button"
                  onClick={() => setQuantity(Math.min(maxQuantity, quantity + 1))}
                  className="px-3 py-2 bg-parchment hover:bg-bronze/10 transition-colors font-jost text-sm"
                >
                  +
                </button>
              </div>
            </div>
          )}
          
          <button
            onClick={handleToggle}
            disabled={isOutOfStock}
            className={`
              w-full py-3.5 px-4 rounded-lg
              text-xs font-jost font-semibold tracking-widest uppercase
              border transition-all duration-300
              ${
                isOutOfStock
                  ? 'bg-obsidian/10 text-obsidian/40 border-obsidian/20 cursor-not-allowed'
                  : selected
                  ? 'bg-royalpurple text-white border-royalpurple hover:bg-royalpurple/90 shadow-lg hover:shadow-xl'
                  : 'bg-transparent text-obsidian border-bronze/40 hover:bg-bronze hover:text-white hover:border-bronze shadow-md hover:shadow-lg'
              }
            `}
            aria-pressed={selected}
          >
            {isOutOfStock ? 'Out of Stock' : selected ? 'Remove from Inquiry' : 'Add to Inquiry'}
          </button>
        </div>
      </div>
    </div>
  );
}
