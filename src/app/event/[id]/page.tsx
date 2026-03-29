'use client';

import { use, useState } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import EventInfo from '@/components/event/EventInfo';
import ImpactMap from '@/components/event/ImpactMap';
import ImpactTable from '@/components/event/ImpactTable';
import TradeConstructor from '@/components/event/TradeConstructor';
import { seedTrades } from '@/data/seed-trades';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { useStore } from '@/store/useStore';

export default function EventDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [scenario, setScenario] = useState<'yes' | 'no'>('yes');

  const events = useStore((s) => s.events);
  const event = events.find(e => e.id === id);
  const trade = seedTrades[id];

  if (!event) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <div className="text-text-muted text-sm mb-2">Event not found</div>
            <Link href="/" className="text-xs text-accent hover:text-accent/80">Back to dashboard</Link>
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout showTopBar={false}>
      {/* Thin header bar */}
      <div className="h-10 border-b border-border bg-surface flex items-center px-4 gap-4 shrink-0">
        <Link href="/" className="text-text-muted hover:text-text-secondary transition-colors">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M10 12L6 8L10 4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </Link>
        <span className="text-xs text-text-secondary">{event.name}</span>

        {/* Scenario toggle */}
        <div className="ml-auto flex items-center bg-background rounded border border-border">
          <button
            onClick={() => setScenario('yes')}
            className={cn(
              'px-3 py-1 text-[10px] font-medium transition-colors rounded-l',
              scenario === 'yes' ? 'bg-positive/10 text-positive' : 'text-text-muted hover:text-text-tertiary'
            )}
          >
            If YES
          </button>
          <button
            onClick={() => setScenario('no')}
            className={cn(
              'px-3 py-1 text-[10px] font-medium transition-colors rounded-r border-l border-border',
              scenario === 'no' ? 'bg-negative/10 text-negative' : 'text-text-muted hover:text-text-tertiary'
            )}
          >
            If NO
          </button>
        </div>
      </div>

      {/* Three-panel layout */}
      <div className="flex h-[calc(100vh-40px)] overflow-hidden">
        {/* Left — Event Info */}
        <div className="w-[280px] shrink-0 border-r border-border overflow-y-auto p-4">
          <EventInfo event={event} />
        </div>

        {/* Center — Impact Map + Table */}
        <div className="flex-1 min-w-0 p-4 flex flex-col gap-3 overflow-y-auto">
          <div className="flex-1 min-h-[350px] bg-background border border-border rounded-lg overflow-hidden relative">
            <div className="absolute top-3 left-3 z-10">
              <span className="text-[10px] uppercase tracking-wider text-text-muted font-medium">Impact Map</span>
              <span className={cn('ml-2 text-[10px] font-medium', scenario === 'yes' ? 'text-positive' : 'text-negative')}>
                {scenario === 'yes' ? 'Event Occurs' : 'Event Does Not Occur'}
              </span>
            </div>
            {/* Legend */}
            <div className="absolute bottom-3 left-3 z-10 flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-full bg-positive/20 border border-positive/50" />
                <span className="text-[10px] text-text-muted">Positive</span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded-full bg-negative/20 border border-negative/50" />
                <span className="text-[10px] text-text-muted">Negative</span>
              </div>
              <div className="flex items-center gap-3 ml-2">
                <div className="flex items-center gap-1">
                  <div className="w-4 h-0 border-t-2 border-text-muted" />
                  <span className="text-[10px] text-text-muted">High</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-4 h-0 border-t-2 border-dashed border-text-muted" />
                  <span className="text-[10px] text-text-muted">Med</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-4 h-0 border-t-2 border-dotted border-text-muted" />
                  <span className="text-[10px] text-text-muted">Low</span>
                </div>
              </div>
            </div>
            <ImpactMap impacts={event.impacts} scenario={scenario} />
          </div>

          {/* Impact Table */}
          <div className="bg-background border border-border rounded-lg overflow-hidden">
            <div className="px-3 py-2 border-b border-border">
              <span className="text-[10px] uppercase tracking-wider text-text-muted font-medium">Asset Impacts</span>
            </div>
            <ImpactTable impacts={event.impacts} scenario={scenario} />
          </div>
        </div>

        {/* Right — Trade Constructor */}
        <div className="w-[320px] shrink-0 border-l border-border overflow-y-auto p-4">
          {trade ? (
            <TradeConstructor trade={trade} event={event} />
          ) : (
            <div className="text-xs text-text-muted text-center py-8">No trade recommendation available</div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}
