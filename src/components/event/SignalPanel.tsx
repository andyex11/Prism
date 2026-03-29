'use client';

import { MarketSignal } from '@/types';
import { cn } from '@/lib/utils';

interface Props {
  signal: MarketSignal;
}

export default function SignalPanel({ signal }: Props) {
  const isUp = signal.weekChange >= 0;
  const weekChangePct = Math.abs(signal.weekChange * 100).toFixed(0);
  const isLive = signal.source === 'Kalshi';

  return (
    <div className={cn(
      'rounded-lg p-4 flex items-center gap-6',
      isLive
        ? 'bg-positive/5 border border-positive/20'
        : 'bg-surface border border-border'
    )}>
      {/* Source badge */}
      <div className="shrink-0">
        <span className="text-[10px] uppercase tracking-wider text-text-muted font-medium block mb-1">
          Signal
        </span>
        <div className="flex items-center gap-1.5">
          {isLive && (
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-positive opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-positive" />
            </span>
          )}
          <span className={cn(
            'text-[11px] px-2 py-0.5 rounded font-medium',
            isLive ? 'bg-positive/15 text-positive' : 'bg-accent/10 text-accent'
          )}>
            {signal.source}
          </span>
        </div>
      </div>

      {/* Market name + context */}
      <div className="flex-1 min-w-0">
        <div className="text-sm font-semibold text-text-primary truncate">
          {signal.marketName}
        </div>
        <p className="text-[11px] text-text-tertiary mt-0.5 leading-relaxed line-clamp-1">
          {signal.contextSummary}
        </p>
      </div>

      {/* Probability + trend */}
      <div className="shrink-0 text-right">
        <div className="flex items-baseline gap-2 justify-end">
          <span className="number text-2xl font-bold text-accent">
            {(signal.probability * 100).toFixed(0)}%
          </span>
          <span className={cn(
            'number text-xs font-semibold flex items-center gap-0.5',
            isUp ? 'text-positive' : 'text-negative'
          )}>
            <svg
              width="10"
              height="10"
              viewBox="0 0 10 10"
              fill="currentColor"
              className={cn(!isUp && 'rotate-180')}
            >
              <path d="M5 1L9 6H1L5 1Z" />
            </svg>
            {weekChangePct}pp this week
          </span>
        </div>
        <span className="text-[10px] text-text-muted">implied probability</span>
      </div>
    </div>
  );
}
