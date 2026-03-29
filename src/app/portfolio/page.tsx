'use client';

import MainLayout from '@/components/layout/MainLayout';
import { useStore } from '@/store/useStore';
import { seedEvents } from '@/data/seed-events';
import { formatCurrency, formatPercent, cn, getInstrumentLabel } from '@/lib/utils';

const CORRELATIONS: Record<string, Record<string, number>> = {
  'fed-rate-cut-june': { 'us-debt-ceiling': 0.35, 'china-tariffs-60': -0.15, 'russia-ukraine-ceasefire': 0.10, 'oil-above-120': -0.20, 'ai-regulation-eo': 0.05 },
  'china-tariffs-60': { 'fed-rate-cut-june': -0.15, 'us-debt-ceiling': 0.25, 'russia-ukraine-ceasefire': -0.10, 'oil-above-120': 0.30, 'ai-regulation-eo': 0.20 },
  'russia-ukraine-ceasefire': { 'fed-rate-cut-june': 0.10, 'china-tariffs-60': -0.10, 'us-debt-ceiling': 0.05, 'oil-above-120': -0.45, 'ai-regulation-eo': 0.00 },
  'us-debt-ceiling': { 'fed-rate-cut-june': 0.35, 'china-tariffs-60': 0.25, 'russia-ukraine-ceasefire': 0.05, 'oil-above-120': 0.15, 'ai-regulation-eo': 0.10 },
  'ai-regulation-eo': { 'fed-rate-cut-june': 0.05, 'china-tariffs-60': 0.20, 'russia-ukraine-ceasefire': 0.00, 'us-debt-ceiling': 0.10, 'oil-above-120': 0.05 },
  'oil-above-120': { 'fed-rate-cut-june': -0.20, 'china-tariffs-60': 0.30, 'russia-ukraine-ceasefire': -0.45, 'us-debt-ceiling': 0.15, 'ai-regulation-eo': 0.05 },
};

export default function PortfolioPage() {
  const positions = useStore((s) => s.positions);
  const removePosition = useStore((s) => s.removePosition);

  const totalCapital = positions.reduce((sum, p) => sum + p.trade.capitalRequired, 0);
  const totalEV = positions.reduce((sum, p) => sum + p.trade.scenarioAnalysis.expectedValue, 0);
  const totalMaxLoss = positions.reduce((sum, p) => sum + p.trade.riskMetrics.maxLoss, 0);

  // Generate exposure summary
  const exposureSummary = positions.map(p => {
    const event = seedEvents.find(e => e.id === p.eventId);
    if (!event) return null;
    const topImpact = event.impacts[0];
    const isLong = p.trade.legs.some(l => l.action === 'buy');
    return `${isLong ? 'Long' : 'Short'} ${event.name.toLowerCase()}`;
  }).filter(Boolean);

  const eventIds = seedEvents.map(e => e.id);

  return (
    <MainLayout showTopBar={false}>
      <div className="p-6 max-w-6xl mx-auto">
        <h1 className="text-base font-semibold text-text-primary mb-1">Portfolio</h1>
        <p className="text-xs text-text-tertiary mb-6">Aggregated event-impact exposures</p>

        {positions.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-text-muted text-sm mb-2">No positions yet</div>
            <p className="text-xs text-text-tertiary">Add trades from event pages to build your portfolio</p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-4 gap-4">
              <div className="bg-surface border border-border rounded-lg p-4">
                <div className="text-[10px] uppercase tracking-wider text-text-muted font-medium mb-1">Positions</div>
                <div className="number text-lg font-semibold text-text-primary">{positions.length}</div>
              </div>
              <div className="bg-surface border border-border rounded-lg p-4">
                <div className="text-[10px] uppercase tracking-wider text-text-muted font-medium mb-1">Capital Deployed</div>
                <div className="number text-lg font-semibold text-text-primary">{formatCurrency(totalCapital)}</div>
              </div>
              <div className="bg-surface border border-border rounded-lg p-4">
                <div className="text-[10px] uppercase tracking-wider text-text-muted font-medium mb-1">Expected Value</div>
                <div className={cn('number text-lg font-semibold', totalEV >= 0 ? 'text-positive' : 'text-negative')}>
                  {totalEV > 0 ? '+' : ''}{formatCurrency(totalEV)}
                </div>
              </div>
              <div className="bg-surface border border-border rounded-lg p-4">
                <div className="text-[10px] uppercase tracking-wider text-text-muted font-medium mb-1">Max Loss</div>
                <div className="number text-lg font-semibold text-negative">{formatCurrency(totalMaxLoss)}</div>
              </div>
            </div>

            {/* Exposure Summary */}
            {exposureSummary.length > 0 && (
              <div className="bg-surface border border-border rounded-lg p-4">
                <div className="text-[10px] uppercase tracking-wider text-text-muted font-medium mb-2">Net Exposure</div>
                <p className="text-sm text-text-secondary">
                  Your portfolio is {exposureSummary.join(', ')}.
                </p>
              </div>
            )}

            {/* Positions Table */}
            <div className="bg-surface border border-border rounded-lg overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left text-[10px] uppercase tracking-wider text-text-muted font-medium px-4 py-2.5">Event</th>
                    <th className="text-left text-[10px] uppercase tracking-wider text-text-muted font-medium px-4 py-2.5">Legs</th>
                    <th className="text-right text-[10px] uppercase tracking-wider text-text-muted font-medium px-4 py-2.5">Capital</th>
                    <th className="text-right text-[10px] uppercase tracking-wider text-text-muted font-medium px-4 py-2.5">If Yes</th>
                    <th className="text-right text-[10px] uppercase tracking-wider text-text-muted font-medium px-4 py-2.5">If No</th>
                    <th className="text-right text-[10px] uppercase tracking-wider text-text-muted font-medium px-4 py-2.5">EV</th>
                    <th className="text-right text-[10px] uppercase tracking-wider text-text-muted font-medium px-4 py-2.5"></th>
                  </tr>
                </thead>
                <tbody>
                  {positions.map((pos) => {
                    const event = seedEvents.find(e => e.id === pos.eventId);
                    return (
                      <tr key={pos.eventId} className="border-b border-border/50 hover:bg-surface-2 transition-colors">
                        <td className="px-4 py-3">
                          <div className="text-xs font-medium text-text-primary">{event?.name ?? pos.eventId}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-1 flex-wrap">
                            {pos.trade.legs.map((leg, i) => (
                              <span key={i} className="text-[9px] px-1.5 py-0.5 bg-background rounded text-text-muted">
                                {leg.action === 'buy' ? 'L' : 'S'} {leg.ticker}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <span className="number text-xs text-text-primary">{formatCurrency(pos.trade.capitalRequired)}</span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <span className="number text-xs text-positive">
                            {formatPercent(pos.trade.scenarioAnalysis.eventHappens.returnPct)}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <span className="number text-xs text-negative">
                            {formatPercent(pos.trade.scenarioAnalysis.eventDoesntHappen.returnPct)}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <span className={cn('number text-xs font-medium', pos.trade.scenarioAnalysis.expectedValue >= 0 ? 'text-positive' : 'text-negative')}>
                            {pos.trade.scenarioAnalysis.expectedValue > 0 ? '+' : ''}{formatCurrency(pos.trade.scenarioAnalysis.expectedValue)}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            onClick={() => removePosition(pos.eventId)}
                            className="text-text-muted hover:text-negative transition-colors"
                          >
                            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                              <path d="M4 4L10 10M10 4L4 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                            </svg>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Correlation Matrix */}
            <div className="bg-surface border border-border rounded-lg p-4">
              <div className="text-[10px] uppercase tracking-wider text-text-muted font-medium mb-3">Event Correlation Matrix</div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr>
                      <th className="text-left text-[9px] text-text-muted px-2 py-1.5 w-32"></th>
                      {eventIds.map(id => {
                        const ev = seedEvents.find(e => e.id === id);
                        return (
                          <th key={id} className="text-center text-[9px] text-text-muted px-1 py-1.5 w-16">
                            <div className="truncate w-16" title={ev?.name}>{ev?.name.split(' ').slice(0, 2).join(' ')}</div>
                          </th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody>
                    {eventIds.map(rowId => {
                      const rowEvent = seedEvents.find(e => e.id === rowId);
                      return (
                        <tr key={rowId}>
                          <td className="text-[9px] text-text-muted px-2 py-1 truncate max-w-[128px]" title={rowEvent?.name}>
                            {rowEvent?.name.split(' ').slice(0, 3).join(' ')}
                          </td>
                          {eventIds.map(colId => {
                            if (rowId === colId) {
                              return <td key={colId} className="text-center px-1 py-1"><span className="number text-[9px] text-text-muted">1.00</span></td>;
                            }
                            const corr = CORRELATIONS[rowId]?.[colId] ?? 0;
                            const intensity = Math.abs(corr);
                            const color = corr > 0 ? `rgba(34,197,94,${intensity})` : corr < 0 ? `rgba(239,68,68,${intensity})` : 'transparent';
                            return (
                              <td key={colId} className="text-center px-1 py-1">
                                <span
                                  className="number text-[9px] inline-block w-10 py-0.5 rounded"
                                  style={{ backgroundColor: color, color: intensity > 0.3 ? 'white' : '#6B7280' }}
                                >
                                  {corr.toFixed(2)}
                                </span>
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
}
