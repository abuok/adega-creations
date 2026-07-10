// components/SkeletonCard.tsx
// ─────────────────────────────────────────────────────────────
// Skeleton loading state for inventory cards
// ─────────────────────────────────────────────────────────────

export default function SkeletonCard() {
  return (
    <div className="break-inside-avoid mb-6 bg-white border border-bronze/20 rounded-xl overflow-hidden shadow-premium">
      {/* Image skeleton */}
      <div className="w-full h-72 bg-gradient-to-br from-parchment via-bronze/10 to-patina/5 animate-pulse" />
      
      {/* Details skeleton */}
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1 pr-3">
            <div className="h-6 bg-bronze/20 rounded mb-2 w-3/4 animate-pulse" />
            <div className="h-4 bg-bronze/10 rounded w-1/2 animate-pulse" />
          </div>
          <div className="w-2.5 h-2.5 rounded-full bg-patina/30 animate-pulse" />
        </div>
        
        <div className="space-y-2 mb-6">
          <div className="h-3 bg-bronze/10 rounded w-full animate-pulse" />
          <div className="h-3 bg-bronze/10 rounded w-5/6 animate-pulse" />
          <div className="h-3 bg-bronze/10 rounded w-4/6 animate-pulse" />
          <div className="h-3 bg-bronze/10 rounded w-3/4 animate-pulse" />
        </div>
        
        <div className="h-10 bg-bronze/20 rounded-lg animate-pulse" />
      </div>
    </div>
  );
}
