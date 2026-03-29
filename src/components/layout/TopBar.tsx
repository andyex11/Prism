'use client';

import { useStore } from '@/store/useStore';
import { cn, getCategoryLabel } from '@/lib/utils';
import { EventCategory } from '@/types';

const categories: (EventCategory | null)[] = [
  null, 'monetary_policy', 'geopolitics', 'trade_policy', 'commodities', 'regulation',
];

export default function TopBar() {
  const searchQuery = useStore((s) => s.searchQuery);
  const setSearchQuery = useStore((s) => s.setSearchQuery);
  const categoryFilter = useStore((s) => s.categoryFilter);
  const setCategoryFilter = useStore((s) => s.setCategoryFilter);
  const livePricesLoaded = useStore((s) => s.livePricesLoaded);

  return (
    <div className="h-12 border-b border-border bg-surface flex items-center px-4 gap-4 shrink-0">
      {/* Search */}
      <div className="relative w-72">
        <svg className="absolute left-2.5 top-1/2 -translate-y-1/2 text-text-muted" width="14" height="14" viewBox="0 0 14 14" fill="none">
          <circle cx="6" cy="6" r="4.5" stroke="currentColor" strokeWidth="1.5"/>
          <path d="M9.5 9.5L13 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
        </svg>
        <input
          type="text"
          placeholder="Search events..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full h-8 pl-8 pr-3 bg-background border border-border rounded-md text-xs text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent/50 transition-colors"
        />
      </div>

      {/* Category Filters */}
      <div className="flex items-center gap-1">
        {categories.map((cat) => (
          <button
            key={cat ?? 'all'}
            onClick={() => setCategoryFilter(cat)}
            className={cn(
              'px-2.5 py-1 rounded text-[11px] font-medium transition-colors',
              categoryFilter === cat
                ? 'bg-accent/15 text-accent'
                : 'text-text-tertiary hover:text-text-secondary hover:bg-surface-2'
            )}
          >
            {cat ? getCategoryLabel(cat) : 'All'}
          </button>
        ))}
      </div>

      {/* Right side */}
      <div className="ml-auto flex items-center gap-3">
        {livePricesLoaded && (
          <div className="flex items-center gap-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-positive" />
            <span className="text-[11px] text-text-tertiary">Live</span>
          </div>
        )}
      </div>
    </div>
  );
}
