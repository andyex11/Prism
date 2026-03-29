'use client';

import { TradeRecommendation, MacroEvent } from '@/types';
import { formatCurrency, formatPercent, getInstrumentLabel, cn } from '@/lib/utils';
import { useStore } from '@/store/useStore';

interface Props {
  trade: TradeRecommendation;
  event: MacroEvent;
}

export default function TradeConstructor({ trade, event }: Props) {
  const addPosition = useStore((s) => s.addPosition);
  const positions = useStore((s) => s.positions);
  const isInPortfolio = positions.some(p => p.eventId === event.id);

  const hasTradeXYZLeg = trade.legs.some(l => l.tradeXYZAvailable);

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-text-primary">Constructed Position</h3>
        <p className="text-xs text-text-tertiary mt-0.5">Multi-leg position sized to probability</p>
      </div>

      {/* Trade Legs */}
      <div className="space-y-1.5">
        {trade.legs.map((leg, i) => (
          <div
            key={i}
            className={cn(
              'rounded-lg p-3 transition-all',
              leg.tradeXYZAvailable
                ? 'bg-accent/5 border border-accent/30 ring-1 ring-accent/10'
                : 'bg-surface-2'
            )}
          >
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-2">
                <span className="text-[11px] px-1.5 py-0.5 rounded bg-background text-text-muted font-medium uppercase">
                  {getInstrumentLabel(leg.instrument)}
                </span>
                <span className="number text-xs font-semibold text-text-primary">{leg.ticker}</span>
                {leg.tradeXYZAvailable && (
                  <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-accent/15 text-accent font-semibold uppercase tracking-wider">
                    TradeXYZ 24/7
                  </span>
                )}
              </div>
              <span className={cn('text-[11px] font-semibold uppercase', leg.action === 'buy' ? 'text-positive' : 'text-negative')}>
                {leg.action}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-text-tertiary">
                {leg.quantity} × <span className="number">{formatCurrency(leg.price)}</span>
              </span>
              <span className="text-text-muted">{leg.exchange}</span>
            </div>
            <p className="text-[11px] text-text-tertiary mt-1.5 leading-relaxed">{leg.rationale}</p>
          </div>
        ))}
      </div>

      {/* Scenario Analysis */}
      <div>
        <div className="text-xs text-text-tertiary mb-2">Scenario Analysis</div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-positive" />
              <span className="text-xs text-text-secondary">Event happens</span>
            </div>
            <div className="text-right">
              <span className="number text-xs font-semibold text-positive">
                {trade.scenarioAnalysis.eventHappens.pnl > 0 ? '+' : ''}{formatCurrency(trade.scenarioAnalysis.eventHappens.pnl)}
              </span>
              <span className="number text-[11px] text-text-muted ml-1.5">
                ({formatPercent(trade.scenarioAnalysis.eventHappens.returnPct)})
              </span>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-negative" />
              <span className="text-xs text-text-secondary">Event doesn&apos;t happen</span>
            </div>
            <div className="text-right">
              <span className="number text-xs font-semibold text-negative">
                {formatCurrency(trade.scenarioAnalysis.eventDoesntHappen.pnl)}
              </span>
              <span className="number text-[11px] text-text-muted ml-1.5">
                ({formatPercent(trade.scenarioAnalysis.eventDoesntHappen.returnPct)})
              </span>
            </div>
          </div>
          <div className="border-t border-border/50 pt-2 flex items-center justify-between">
            <span className="text-xs text-text-primary font-medium">Expected Value</span>
            <span className={cn('number text-xs font-bold', trade.scenarioAnalysis.expectedValue >= 0 ? 'text-positive' : 'text-negative')}>
              {trade.scenarioAnalysis.expectedValue > 0 ? '+' : ''}{formatCurrency(trade.scenarioAnalysis.expectedValue)}
            </span>
          </div>
        </div>
      </div>

      {/* Risk Metrics */}
      <div>
        <div className="text-xs text-text-tertiary mb-2">Risk</div>
        <div className="space-y-1.5">
          <div className="flex justify-between">
            <span className="text-xs text-text-tertiary">Capital Required</span>
            <span className="number text-xs text-text-primary font-medium">{formatCurrency(trade.capitalRequired)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-xs text-text-tertiary">Max Loss</span>
            <span className="number text-xs text-negative">{formatCurrency(trade.riskMetrics.maxLoss)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-xs text-text-tertiary">P(Profit)</span>
            <span className="number text-xs text-text-primary">{formatPercent(trade.riskMetrics.probabilityOfProfit, false)}</span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="space-y-2">
        {hasTradeXYZLeg && (
          <button
            className="w-full py-3 rounded-lg text-sm font-bold bg-accent hover:bg-accent-dim text-white transition-all relative overflow-hidden group"
          >
            <span className="relative z-10 flex items-center justify-center gap-2">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M1 7h12M8 2l5 5-5 5" />
              </svg>
              Execute on TradeXYZ
            </span>
            <div className="absolute inset-0 bg-gradient-to-r from-accent/0 via-white/10 to-accent/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
          </button>
        )}
        <button
          onClick={() => addPosition(event.id, trade)}
          disabled={isInPortfolio}
          className={cn(
            'w-full py-2 rounded-lg text-xs font-semibold transition-all',
            isInPortfolio
              ? 'bg-surface-2 text-text-muted cursor-not-allowed'
              : hasTradeXYZLeg
                ? 'bg-surface-2 text-text-secondary hover:bg-surface-2/80'
                : 'bg-accent hover:bg-accent-dim text-white'
          )}
        >
          {isInPortfolio ? 'Added to Portfolio' : 'Add to Portfolio'}
        </button>
      </div>
    </div>
  );
}
