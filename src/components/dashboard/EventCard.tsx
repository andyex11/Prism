'use client';

import Link from 'next/link';
import { MacroEvent } from '@/types';
import { formatProbability, formatPercent, getCategoryLabel, getCategoryColor, daysUntil, cn } from '@/lib/utils';

export default function EventCard({ event }: { event: MacroEvent }) {
  const topImpact = event.impacts.reduce((best, imp) =>
    Math.abs(imp.magnitudeEstimate) > Math.abs(best.magnitudeEstimate) ? imp : best
  , event.impacts[0]);

  const resolution = daysUntil(event.resolutionDate);
  const displayProb = event.kalshiTicker ? event.kalshiProbability! : event.currentProbability;

  return (
    <Link href={`/event/${event.id}`} className="block group">
      <div className="bg-surface rounded-lg overflow-hidden transition-all hover:ring-1 hover:ring-border">
        {/* Image header */}
        {event.imageUrl && (
          <div className="relative h-36 overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={event.imageUrl}
              alt=""
              className="w-full h-full object-cover opacity-70 group-hover:opacity-80 transition-opacity scale-105 group-hover:scale-100 transition-transform duration-500"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/50 to-transparent" />
            <div className="absolute bottom-2 left-3">
              <span className={cn('text-[11px] uppercase tracking-wide font-medium', getCategoryColor(event.category))}>
                {getCategoryLabel(event.category)}
              </span>
            </div>
            <div className="absolute top-2.5 right-3">
              <div className="text-lg font-semibold number text-text-primary leading-none drop-shadow-lg">
                {formatProbability(displayProb)}
              </div>
              {event.kalshiTicker && (
                <div className="text-[10px] text-positive mt-0.5 font-medium text-right">Kalshi</div>
              )}
            </div>
          </div>
        )}

        <div className="p-4 pt-2">
          {/* Title — category shown in image overlay above, skip if image exists */}
          {!event.imageUrl && (
            <span className={cn('text-[11px] uppercase tracking-wide font-medium', getCategoryColor(event.category))}>
              {getCategoryLabel(event.category)}
            </span>
          )}
          <h3 className="text-[13px] font-medium text-text-primary leading-snug">{event.name}</h3>

          {/* No image fallback: show prob inline */}
          {!event.imageUrl && (
            <div className="flex items-center justify-between mt-2">
              <div className="text-lg font-semibold number text-text-primary leading-none">
                {formatProbability(displayProb)}
              </div>
              {event.kalshiTicker && (
                <div className="text-[10px] text-positive font-medium">Kalshi</div>
              )}
            </div>
          )}

          <div className="flex items-center justify-between mt-3 mb-1">
            <div className="flex items-center gap-2">
              <span className="number text-xs font-medium text-text-secondary">{topImpact.ticker}</span>
              <span className={cn('number text-xs font-semibold', topImpact.direction === 'positive' ? 'text-positive' : 'text-negative')}>
                {topImpact.direction === 'positive' ? '+' : '-'}{formatPercent(topImpact.magnitudeEstimate, false)}
              </span>
            </div>
            <span className="text-[11px] text-text-muted">{topImpact.assetName}</span>
          </div>

          <div className="flex items-center justify-between text-[11px] text-text-muted">
            <span>{event.impacts.length} assets</span>
            {resolution && <span>{resolution}</span>}
          </div>
        </div>
      </div>
    </Link>
  );
}
