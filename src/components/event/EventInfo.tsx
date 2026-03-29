'use client';

import { MacroEvent } from '@/types';
import { formatProbability, daysUntil, cn } from '@/lib/utils';
import ProbabilitySparkline from '@/components/charts/ProbabilitySparkline';
import Link from 'next/link';
import { useStore } from '@/store/useStore';

export default function EventInfo({ event }: { event: MacroEvent }) {
  const resolution = daysUntil(event.resolutionDate);
  const allEvents = useStore((s) => s.events);
  const relatedEvents = event.relatedEventIds
    .map(id => allEvents.find(e => e.id === id))
    .filter(Boolean);

  const displayProb = event.kalshiTicker ? event.kalshiProbability! : event.currentProbability;

  return (
    <div className="space-y-5">
      {/* Event Header */}
      <div>
        <h1 className="text-base font-semibold text-text-primary leading-snug">{event.name}</h1>
        <p className="text-xs text-text-tertiary mt-1.5 leading-relaxed">{event.description}</p>
      </div>

      {/* Probability */}
      <div>
        <div className="flex items-baseline justify-between mb-2">
          <span className="text-xs text-text-tertiary">Probability</span>
          <div className="flex items-baseline gap-2">
            <span className="number text-xl font-semibold text-text-primary">
              {formatProbability(displayProb)}
            </span>
            {event.kalshiTicker && (
              <span className="text-[11px] text-positive font-medium">Kalshi</span>
            )}
          </div>
        </div>
        <div className="w-full bg-surface-2 rounded-full h-1">
          <div
            className="bg-accent rounded-full h-1 transition-all"
            style={{ width: `${displayProb * 100}%` }}
          />
        </div>
        {event.kalshiLabel && (
          <div className="text-[11px] text-text-muted mt-1.5">{event.kalshiLabel}</div>
        )}
        {event.kalshiVolume != null && event.kalshiVolume > 0 && (
          <div className="text-[11px] text-text-muted">Vol: {event.kalshiVolume.toLocaleString()} contracts</div>
        )}
      </div>

      {/* Sparkline */}
      <div>
        <div className="text-xs text-text-tertiary mb-2">60-Day Trend</div>
        <ProbabilitySparkline data={event.probabilityHistory} height={80} />
      </div>

      {/* Details */}
      <div className="space-y-3">
        {resolution && (
          <div className="flex justify-between">
            <span className="text-xs text-text-tertiary">Resolution</span>
            <span className="text-xs text-text-secondary">{resolution}</span>
          </div>
        )}
        <div>
          <div className="text-xs text-text-tertiary mb-1.5">Catalysts</div>
          <div className="flex flex-wrap gap-1.5">
            {event.catalysts.map((c) => (
              <span key={c} className="text-[11px] px-2 py-0.5 bg-surface-2 rounded text-text-secondary">{c}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Related Events */}
      {relatedEvents.length > 0 && (
        <div>
          <div className="text-xs text-text-tertiary mb-2">Related</div>
          <div className="space-y-1">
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
        </div>
      )}
    </div>
  );
}
