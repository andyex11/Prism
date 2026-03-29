'use client';

import { MacroEvent } from '@/types';
import { formatProbability, daysUntil, cn } from '@/lib/utils';
import ProbabilitySparkline from '@/components/charts/ProbabilitySparkline';
import Link from 'next/link';
import { seedEvents } from '@/data/seed-events';

export default function EventInfo({ event }: { event: MacroEvent }) {
  const resolution = daysUntil(event.resolutionDate);
  const probDiff = event.kalshiProbability && event.polymarketProbability
    ? Math.abs(event.kalshiProbability - event.polymarketProbability)
    : 0;

  const relatedEvents = event.relatedEventIds
    .map(id => seedEvents.find(e => e.id === id))
    .filter(Boolean);

  return (
    <div className="space-y-4">
      {/* Event Header */}
      <div>
        <h1 className="text-base font-semibold text-text-primary leading-snug">{event.name}</h1>
        <p className="text-xs text-text-tertiary mt-1 leading-relaxed">{event.description}</p>
      </div>

      {/* Probability Sources */}
      <div className="bg-background rounded-lg border border-border p-3">
        <div className="text-[10px] uppercase tracking-wider text-text-muted font-medium mb-2">Probability</div>

        <div className="flex items-center gap-3 mb-3">
          <div className="flex-1">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] text-text-tertiary">Kalshi</span>
              <span className="number text-xs font-medium text-text-primary">
                {event.kalshiProbability ? formatProbability(event.kalshiProbability) : '—'}
              </span>
            </div>
            <div className="w-full bg-border rounded-full h-1">
              <div
                className="bg-accent rounded-full h-1 transition-all"
                style={{ width: `${(event.kalshiProbability ?? 0) * 100}%` }}
              />
            </div>
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] text-text-tertiary">Polymarket</span>
              <span className="number text-xs font-medium text-text-primary">
                {event.polymarketProbability ? formatProbability(event.polymarketProbability) : '—'}
              </span>
            </div>
            <div className="w-full bg-border rounded-full h-1">
              <div
                className="bg-blue-400 rounded-full h-1 transition-all"
                style={{ width: `${(event.polymarketProbability ?? 0) * 100}%` }}
              />
            </div>
          </div>
        </div>

        {probDiff > 0.05 && (
          <div className="bg-warning/5 border border-warning/20 rounded px-2 py-1">
            <span className="text-[10px] text-warning">
              {formatProbability(probDiff)} spread — potential arb opportunity
            </span>
          </div>
        )}
      </div>

      {/* Sparkline */}
      <div className="bg-background rounded-lg border border-border p-3">
        <div className="text-[10px] uppercase tracking-wider text-text-muted font-medium mb-2">60-Day Probability</div>
        <ProbabilitySparkline data={event.probabilityHistory} height={80} />
      </div>

      {/* Key Dates */}
      <div className="bg-background rounded-lg border border-border p-3">
        <div className="text-[10px] uppercase tracking-wider text-text-muted font-medium mb-2">Details</div>
        <div className="space-y-2">
          {resolution && (
            <div className="flex justify-between">
              <span className="text-xs text-text-tertiary">Resolution</span>
              <span className="text-xs text-text-secondary">{resolution}</span>
            </div>
          )}
          <div>
            <div className="text-[10px] text-text-tertiary mb-1">Catalysts</div>
            <div className="flex flex-wrap gap-1">
              {event.catalysts.map((c) => (
                <span key={c} className="text-[10px] px-1.5 py-0.5 bg-surface-2 rounded text-text-tertiary">{c}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Related Events */}
      {relatedEvents.length > 0 && (
        <div>
          <div className="text-[10px] uppercase tracking-wider text-text-muted font-medium mb-2">Related</div>
          {relatedEvents.map((re) => re && (
            <Link
              key={re.id}
              href={`/event/${re.id}`}
              className="block text-xs text-accent hover:text-accent/80 transition-colors"
            >
              {re.name} — {formatProbability(re.currentProbability)}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
