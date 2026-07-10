// components/CatalogClient.tsx
// ─────────────────────────────────────────────────────────────
// Client-side catalog with search and filter functionality
// ─────────────────────────────────────────────────────────────

'use client';

import { useState, useMemo } from 'react';
import InventoryCard from './InventoryCard';
import FilterBar from './FilterBar';
import type { InventoryItem } from '@/lib/supabase';

type Props = {
  items: InventoryItem[];
};

export default function CatalogClient({ items }: Props) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState('all');

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      // Search filter
      const matchesSearch = 
        searchQuery === '' ||
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase()));

      // Category filter
      const matchesFilter = 
        activeFilter === 'all' ||
        item.title.toLowerCase().includes(activeFilter.toLowerCase());

      return matchesSearch && matchesFilter;
    });
  }, [items, searchQuery, activeFilter]);

  return (
    <>
      <FilterBar
        onSearchChange={setSearchQuery}
        onFilterChange={setActiveFilter}
        itemCount={filteredItems.length}
      />

      {filteredItems.length === 0 ? (
        <div className="text-center py-24 animate-fade-in">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-parchment flex items-center justify-center">
            <svg className="w-10 h-10 text-bronze/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <p className="font-cormorant text-3xl text-obsidian/40 mb-2">
            No Artifacts Found
          </p>
          <p className="font-jost text-base text-obsidian/50">
            Try adjusting your search or filter criteria
          </p>
        </div>
      ) : (
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-6">
          {filteredItems.map((item, index) => (
            <div key={item.id} className="animate-fade-in" style={{ animationDelay: `${index * 100}ms` }}>
              <InventoryCard item={item} />
            </div>
          ))}
        </div>
      )}
    </>
  );
}
