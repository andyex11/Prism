'use client';

import Link from 'next/link';
import { MacroEvent } from '@/types';
import { formatProbability, formatPercent, getCategoryLabel, getCategoryColor, daysUntil, cn } from '@/lib/utils';

export default function EventCard({ event }: { event: MacroEvent }) {
  const topImpact = event.impacts.reduce((best, imp) =>
    Math.abs(imp.magnitudeEstimate) > Math.abs(best.magnitudeEstimate) ? imp : best
  , event.impacts[0]);

  const resolution = daysUntil(event.resolutionDate);

  return (
    <Link href={`/event/${event.id}`} className="block group">
      <div className="bg-surface border border-border rounded-lg p-4 transition-all hover:border-border-light hover:bg-surface-2 group-hover:shadow-[0_0_20px_rgba(59,130,246,0.03)]">
        {/* Header */}
        <div className="flex items-start justify-between gap-2 mb-3">
          <div className="flex-1 min-w-0">
            <span className={cn('text-[10px] uppercase tracking-wider font-medium', getCategoryColor(event.category))}>
              {getCategoryLabel(event.category)}
            </span>
            <h3 className="text-sm font-medium text-text-primary mt-0.5 leading-snug">{event.name}</h3>
          </div>
          <div className="shrink-0 bg-accent/10 border border-accent/20 rounded px-2 py-1">
            <span className="number text-sm font-semibold text-accent">{formatProbability(event.currentProbability)}</span>
          </div>
        </div>

        {/* Top Impact */}
        <div className="bg-background/50 rounded px-3 py-2 mb-3">
          <div className="text-[10px] text-text-muted uppercase tracking-wider mb-1">Top Impact</div>
          <div className="flex items-center justify-between">
            <span className="number text-xs font-medium text-text-primary">{topImpact.ticker}</span>
            <span className={cn('number text-xs font-semibold', topImpact.direction === 'positive' ? 'text-positive' : 'text-negative')}>
              {topImpact.direction === 'positive' ? '+' : '-'}{formatPercent(topImpact.magnitudeEstimate, false)}
            </span>
          </div>
          <div className="text-[10px] text-text-tertiary mt-0.5 truncate">{topImpact.assetName}</div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between text-[11px]">
          <div className="flex items-center gap-3">
            <span className="text-text-tertiary">
              <span className="text-text-secondary">{event.impacts.length}</span> assets
            </span>
            {event.kalshiProbability && event.polymarketProbability && Math.abs(event.kalshiProbability - event.polymarketProbability) > 0.05 && (
              <span className="text-warning">
                {formatPercent(Math.abs(event.kalshiProbability - event.polymarketProbability), false)} spread
              </span>
            )}
          </div>
          {resolution && (
            <span className="text-text-muted">{resolution}</span>
          )}
        </div>
      </div>
    </Link>
  );
}
