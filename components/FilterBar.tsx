// components/FilterBar.tsx
// ─────────────────────────────────────────────────────────────
// Search and filter controls for the inventory catalog
// ─────────────────────────────────────────────────────────────

'use client';

type Props = {
  onSearchChange: (query: string) => void;
  onFilterChange: (filter: string) => void;
  itemCount: number;
};

export default function FilterBar({ onSearchChange, onFilterChange, itemCount }: Props) {
  const filters = [
    { id: 'all', label: 'All Items' },
    { id: 'bronze', label: 'Bronze' },
    { id: 'ceramic', label: 'Ceramic' },
    { id: 'silver', label: 'Silver' },
    { id: 'jade', label: 'Jade' },
    { id: 'textile', label: 'Textile' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-5 mb-8 animate-fade-in">
      <div className="bg-white border border-bronze/20 rounded-xl p-4 sm:p-6 shadow-premium">
        {/* Search Bar */}
        <div className="mb-4 sm:mb-6">
          <div className="relative">
            <input
              type="text"
              placeholder="Search artifacts..."
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full px-4 sm:px-5 py-3 pl-10 sm:pl-12 bg-parchment/30 border border-bronze/20 rounded-lg text-obsidian placeholder-obsidian/40 focus:outline-none focus:ring-2 focus:ring-bronze/50 focus:border-bronze transition-all font-jost text-sm sm:text-base"
            />
            <svg
              className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-bronze/50"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap gap-2 sm:gap-3">
          {filters.map((filter) => (
            <button
              key={filter.id}
              onClick={() => onFilterChange(filter.id)}
              className={`
                px-3 sm:px-4 py-2 rounded-full text-xs font-jost font-semibold tracking-wider uppercase
                transition-all duration-300 border
                ${
                  filter.id === 'all'
                    ? 'bg-bronze text-white border-bronze shadow-md'
                    : 'bg-transparent text-obsidian/70 border-bronze/30 hover:bg-bronze/10 hover:border-bronze/50'
                }
              `}
            >
              {filter.label}
            </button>
          ))}
        </div>

        {/* Results Count */}
        <div className="mt-3 sm:mt-4 pt-3 sm:pt-4 border-t border-bronze/10">
          <p className="text-xs text-obsidian/50 font-jost tracking-wider uppercase">
            Showing {itemCount} {itemCount === 1 ? 'artifact' : 'artifacts'}
          </p>
        </div>
      </div>
    </div>
  );
}
