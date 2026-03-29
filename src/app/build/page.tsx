'use client';

import { useState } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import ImpactMap from '@/components/event/ImpactMap';
import TradeConstructor from '@/components/event/TradeConstructor';
import { AssetImpact, TradeRecommendation, MacroEvent } from '@/types';
import { cn } from '@/lib/utils';

export default function TradeBuilderPage() {
  const [thesis, setThesis] = useState('');
  const [probability, setProbability] = useState(50);
  const [capital, setCapital] = useState(10000);
  const [loading, setLoading] = useState(false);
  const [impacts, setImpacts] = useState<AssetImpact[] | null>(null);
  const [trade, setTrade] = useState<TradeRecommendation | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!thesis.trim()) return;
    setLoading(true);
    setError(null);
    setImpacts(null);
    setTrade(null);

    try {
      const res = await fetch('/api/claude/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ thesis, probability: probability / 100, capital }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Analysis failed');
        return;
      }

      setImpacts(data.impacts);
      setTrade(data.trade);
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const mockEvent: MacroEvent = {
    id: 'custom',
    name: thesis || 'Custom Thesis',
    description: thesis,
    category: 'geopolitics',
    resolutionDate: null,
    currentProbability: probability / 100,
    kalshiProbability: null,
    polymarketProbability: null,
    probabilityHistory: [],
    impacts: impacts || [],
    relatedEventIds: [],
    catalysts: [],
  };

  return (
    <MainLayout showTopBar={false}>
      <div className="h-[calc(100vh)] flex flex-col">
        {/* Input Section */}
        <div className="border-b border-border bg-surface p-6">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-base font-semibold text-text-primary mb-1">Trade Builder</h1>
            <p className="text-xs text-text-tertiary mb-4">Express a macro thesis and get an AI-constructed trade recommendation</p>

            <div className="space-y-3">
              <textarea
                value={thesis}
                onChange={(e) => setThesis(e.target.value)}
                placeholder="I think oil goes above $100 if Iran conflict escalates..."
                className="w-full h-20 bg-background border border-border rounded-lg px-4 py-3 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent/50 transition-colors resize-none"
              />

              <div className="flex items-end gap-4">
                <div className="flex-1">
                  <label className="text-[10px] uppercase tracking-wider text-text-muted font-medium block mb-1">
                    Estimated Probability
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min="5"
                      max="95"
                      value={probability}
                      onChange={(e) => setProbability(Number(e.target.value))}
                      className="flex-1 h-1 bg-border rounded-full appearance-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-accent [&::-webkit-slider-thumb]:cursor-pointer"
                    />
                    <span className="number text-xs text-accent font-medium w-8">{probability}%</span>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] uppercase tracking-wider text-text-muted font-medium block mb-1">
                    Capital
                  </label>
                  <input
                    type="number"
                    value={capital}
                    onChange={(e) => setCapital(Number(e.target.value))}
                    className="w-28 h-8 bg-background border border-border rounded px-3 text-xs number text-text-primary focus:outline-none focus:border-accent/50"
                  />
                </div>

                <button
                  onClick={handleAnalyze}
                  disabled={loading || !thesis.trim()}
                  className={cn(
                    'h-8 px-6 rounded-lg text-xs font-semibold transition-all',
                    loading || !thesis.trim()
                      ? 'bg-surface-2 text-text-muted cursor-not-allowed'
                      : 'bg-accent hover:bg-accent-dim text-white'
                  )}
                >
                  {loading ? 'Analyzing...' : 'Analyze'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="flex-1 overflow-hidden">
          {loading && (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="w-8 h-8 border-2 border-accent/30 border-t-accent rounded-full animate-spin mx-auto mb-3" />
                <div className="text-xs text-text-tertiary">Analyzing macro impacts and constructing trade...</div>
              </div>
            </div>
          )}

          {error && (
            <div className="flex items-center justify-center h-full">
              <div className="bg-negative/5 border border-negative/20 rounded-lg px-4 py-3 max-w-md">
                <div className="text-xs text-negative">{error}</div>
              </div>
            </div>
          )}

          {!loading && !error && impacts && trade && (
            <div className="flex h-full">
              {/* Impact Map */}
              <div className="flex-1 p-4">
                <div className="h-full bg-background border border-border rounded-lg overflow-hidden relative">
                  <div className="absolute top-3 left-3 z-10">
                    <span className="text-[10px] uppercase tracking-wider text-text-muted font-medium">Impact Map</span>
                  </div>
                  <ImpactMap impacts={impacts} scenario="yes" />
                </div>
              </div>

              {/* Trade */}
              <div className="w-[320px] shrink-0 border-l border-border overflow-y-auto p-4">
                <TradeConstructor trade={trade} event={mockEvent} />
              </div>
            </div>
          )}

          {!loading && !error && !impacts && (
            <div className="flex items-center justify-center h-full">
              <div className="text-center max-w-sm">
                <div className="text-text-muted text-3xl mb-3 opacity-30">
                  <svg width="48" height="48" viewBox="0 0 48 48" fill="none" className="mx-auto">
                    <path d="M24 4L44 14V34L24 44L4 34V14L24 4Z" stroke="currentColor" strokeWidth="2"/>
                    <path d="M24 4V44" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4"/>
                    <path d="M4 14L44 34" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4"/>
                    <path d="M44 14L4 34" stroke="currentColor" strokeWidth="1" strokeDasharray="4 4"/>
                  </svg>
                </div>
                <p className="text-xs text-text-muted">Enter a macro thesis above to generate an impact analysis and trade recommendation</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
}
