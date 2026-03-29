'use client';

import { useState, useEffect, useRef } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import ImpactMap from '@/components/event/ImpactMap';
import TradeConstructor from '@/components/event/TradeConstructor';
import SignalPanel from '@/components/event/SignalPanel';
import { AssetImpact, TradeRecommendation, MacroEvent, MarketSignal } from '@/types';
import { cn } from '@/lib/utils';

export default function TradeBuilderPage() {
  const [thesis, setThesis] = useState('');
  const [loading, setLoading] = useState(false);
  const [signal, setSignal] = useState<MarketSignal | null>(null);
  const [impacts, setImpacts] = useState<AssetImpact[] | null>(null);
  const [trade, setTrade] = useState<TradeRecommendation | null>(null);
  const [error, setError] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Staggered reveal states
  const [showSignal, setShowSignal] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [showTrade, setShowTrade] = useState(false);

  useEffect(() => {
    if (signal && impacts && trade) {
      setShowSignal(true);
      const t1 = setTimeout(() => setShowMap(true), 600);
      const t2 = setTimeout(() => setShowTrade(true), 1200);
      return () => { clearTimeout(t1); clearTimeout(t2); };
    }
  }, [signal, impacts, trade]);

  const handleAnalyze = async () => {
    if (!thesis.trim() || loading) return;
    setLoading(true);
    setError(null);
    setSignal(null);
    setImpacts(null);
    setTrade(null);
    setShowSignal(false);
    setShowMap(false);
    setShowTrade(false);

    try {
      const t0 = Date.now();
      const res = await fetch('/api/claude/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ thesis, probability: 0.5, capital: 10000 }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Analysis failed');
        return;
      }

      // Ensure loading skeleton shows for at least 2.5s so it feels like real analysis
      const elapsed = Date.now() - t0;
      const minDelay = 2500;
      if (elapsed < minDelay) {
        await new Promise(r => setTimeout(r, minDelay - elapsed));
      }

      setSignal(data.signal);
      setImpacts(data.impacts);
      setTrade(data.trade);
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const autoResize = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = Math.min(el.scrollHeight, 120) + 'px';
  };

  const mockEvent: MacroEvent = {
    id: 'custom',
    name: thesis || 'Custom Thesis',
    description: thesis,
    category: 'geopolitics',
    resolutionDate: null,
    currentProbability: signal?.probability ?? 0.5,
    kalshiProbability: null,
    probabilityHistory: [],
    impacts: impacts || [],
    relatedEventIds: [],
    catalysts: [],
  };

  const hasResults = !loading && !error && signal && impacts && trade;
  const isEmpty = !loading && !error && !impacts;

  return (
    <MainLayout showTopBar={false}>
      <div className="h-[calc(100vh)] flex flex-col">
        {/* Results Area */}
        <div className="flex-1 overflow-y-auto min-h-0">
          {/* Loading skeleton */}
          {loading && (
            <div className="flex flex-col p-6 gap-4 h-full">
              <div className="rounded-xl border border-border bg-surface p-4 loading-pulse">
                <div className="flex items-center gap-6">
                  <div className="w-16 h-8 rounded-lg bg-surface-2 animate-pulse" />
                  <div className="flex-1 space-y-2">
                    <div className="w-48 h-4 rounded bg-surface-2 animate-pulse" />
                    <div className="w-72 h-3 rounded bg-surface-2 animate-pulse" />
                  </div>
                  <div className="w-20 h-8 rounded-lg bg-surface-2 animate-pulse" />
                </div>
              </div>

              <div className="flex flex-1 min-h-0 gap-4">
                <div className="flex-1 rounded-xl border border-border bg-surface loading-pulse min-h-[300px]" />
                <div className="w-[360px] shrink-0 rounded-xl border border-border bg-surface p-4 loading-pulse">
                  <div className="space-y-3">
                    <div className="w-32 h-4 rounded bg-surface-2 animate-pulse" />
                    <div className="w-full h-20 rounded-lg bg-surface-2 animate-pulse" />
                    <div className="w-full h-20 rounded-lg bg-surface-2 animate-pulse" />
                    <div className="w-full h-20 rounded-lg bg-surface-2 animate-pulse" />
                  </div>
                </div>
              </div>

              <div className="text-center py-1">
                <span className="text-xs text-text-tertiary">Analyzing macro thesis and constructing trade...</span>
              </div>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="flex-1 flex items-center justify-center h-full">
              <div className="bg-negative/5 border border-negative/20 rounded-xl px-6 py-4 max-w-md text-center">
                <div className="text-xs text-negative mb-3">{error}</div>
                <button
                  onClick={handleAnalyze}
                  disabled={!thesis.trim()}
                  className="text-xs text-accent hover:text-accent-dim transition-colors font-medium"
                >
                  Try again
                </button>
              </div>
            </div>
          )}

          {/* Results */}
          {hasResults && (
            <div className="flex flex-col h-full min-h-0">
              {/* Signal Panel */}
              <div className={cn(
                'px-6 pt-6 pb-2 transition-all duration-700 ease-out',
                showSignal ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-3'
              )}>
                <SignalPanel signal={signal} />
              </div>

              {/* Impact Map + Trade */}
              <div className="flex flex-1 min-h-0 px-6 pb-4 gap-4">
                {/* Impact Map */}
                <div className={cn(
                  'flex-1 transition-all duration-700 ease-out',
                  showMap ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
                )}>
                  <div className="h-full min-h-[400px] bg-surface border border-border rounded-xl overflow-hidden relative">
                    <div className="absolute top-3 left-4 z-10">
                      <span className="text-[10px] uppercase tracking-wider text-text-muted font-medium">Affected Assets</span>
                    </div>
                    <ImpactMap impacts={impacts} scenario="yes" />
                  </div>
                </div>

                {/* Trade */}
                <div className={cn(
                  'w-[360px] shrink-0 transition-all duration-700 ease-out',
                  showTrade ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-6'
                )}>
                  <div className="bg-surface border border-border rounded-xl p-4 h-full overflow-y-auto">
                    <TradeConstructor trade={trade} event={mockEvent} />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Empty state */}
          {isEmpty && (
            <div className="flex items-center justify-center h-full">
              <div className="text-center max-w-md px-6">
                <div className="mb-6 opacity-[0.12]">
                  <svg width="64" height="64" viewBox="0 0 48 48" fill="none" className="mx-auto text-text-muted">
                    <path d="M24 4L44 14V34L24 44L4 34V14L24 4Z" stroke="currentColor" strokeWidth="1.5"/>
                    <path d="M24 4V44" stroke="currentColor" strokeWidth="0.75" strokeDasharray="4 4"/>
                    <path d="M4 14L44 34" stroke="currentColor" strokeWidth="0.75" strokeDasharray="4 4"/>
                    <path d="M44 14L4 34" stroke="currentColor" strokeWidth="0.75" strokeDasharray="4 4"/>
                  </svg>
                </div>
                <h2 className="text-sm font-medium text-text-secondary mb-1.5">
                  Impact Trade Engine
                </h2>
                <p className="text-xs text-text-muted leading-relaxed">
                  Express a macro thesis to generate an impact analysis and trade recommendation
                </p>
                <div className="mt-4 flex items-center justify-center gap-2">
                  <button
                    onClick={() => {
                      setThesis('US-Iran War Escalates');
                      textareaRef.current?.focus();
                    }}
                    className="text-[11px] px-3 py-1.5 rounded-lg bg-surface-2 text-text-tertiary hover:text-text-secondary hover:bg-surface-2/80 transition-colors cursor-pointer"
                  >
                    Try: &ldquo;US-Iran War Escalates&rdquo;
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Chat Input Bar */}
        <div className="shrink-0">
          <div className="h-px bg-gradient-to-r from-transparent via-accent/30 to-transparent" />
          <div className="bg-surface/80 backdrop-blur-xl px-6 py-4">
            <div className="max-w-4xl mx-auto">
              <div className="flex items-end gap-3">
                <textarea
                  ref={textareaRef}
                  value={thesis}
                  onChange={(e) => {
                    setThesis(e.target.value);
                    autoResize();
                  }}
                  placeholder="Express a macro thesis..."
                  rows={1}
                  className="flex-1 bg-surface-2 border border-border rounded-xl px-4 py-3 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all resize-none leading-relaxed"
                  style={{ maxHeight: '120px' }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleAnalyze();
                    }
                  }}
                />
                <button
                  onClick={handleAnalyze}
                  disabled={loading || !thesis.trim()}
                  className={cn(
                    'h-11 w-11 rounded-xl flex items-center justify-center transition-all shrink-0',
                    loading || !thesis.trim()
                      ? 'bg-surface-2 text-text-muted cursor-not-allowed'
                      : 'bg-accent hover:bg-accent-dim text-white shadow-lg shadow-accent/20'
                  )}
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                      <path d="M3 8H13M9 4L13 8L9 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  )}
                </button>
              </div>
              <div className="mt-2 px-1">
                <span className="text-[10px] text-text-muted">
                  Press Enter to analyze
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
