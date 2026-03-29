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

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-sm font-semibold text-text-primary">Recommended Trade</h3>
        <p className="text-[10px] text-text-tertiary mt-0.5">AI-constructed multi-leg position</p>
      </div>

      {/* Trade Legs */}
      <div className="space-y-2">
        {trade.legs.map((leg, i) => (
          <div key={i} className="bg-background border border-border rounded-lg p-3">
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-2">
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-surface-2 text-text-muted font-medium uppercase">
                  {getInstrumentLabel(leg.instrument)}
                </span>
                <span className="number text-xs font-semibold text-text-primary">{leg.ticker}</span>
              </div>
              <span className={cn('text-[10px] font-semibold uppercase', leg.action === 'buy' ? 'text-positive' : 'text-negative')}>
                {leg.action}
              </span>
            </div>
            <div className="flex items-center justify-between text-[10px]">
              <span className="text-text-tertiary">
                {leg.quantity} × <span className="number">{formatCurrency(leg.price)}</span>
              </span>
              <span className="text-text-muted">{leg.exchange}</span>
            </div>
            <p className="text-[10px] text-text-tertiary mt-1.5 leading-relaxed">{leg.rationale}</p>
          </div>
        ))}
      </div>

      {/* Scenario Analysis */}
      <div className="bg-background border border-border rounded-lg p-3">
        <div className="text-[10px] uppercase tracking-wider text-text-muted font-medium mb-2">Scenario Analysis</div>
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
              <span className="number text-[10px] text-text-muted ml-1.5">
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
              <span className="number text-[10px] text-text-muted ml-1.5">
                ({formatPercent(trade.scenarioAnalysis.eventDoesntHappen.returnPct)})
              </span>
            </div>
          </div>
          <div className="border-t border-border pt-2 flex items-center justify-between">
            <span className="text-xs text-text-primary font-medium">Expected Value</span>
            <span className={cn('number text-xs font-bold', trade.scenarioAnalysis.expectedValue >= 0 ? 'text-positive' : 'text-negative')}>
              {trade.scenarioAnalysis.expectedValue > 0 ? '+' : ''}{formatCurrency(trade.scenarioAnalysis.expectedValue)}
            </span>
          </div>
        </div>
      </div>

      {/* Risk Metrics */}
      <div className="bg-background border border-border rounded-lg p-3">
        <div className="text-[10px] uppercase tracking-wider text-text-muted font-medium mb-2">Risk</div>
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

      {/* Action Button */}
      <button
        onClick={() => addPosition(event.id, trade)}
        disabled={isInPortfolio}
        className={cn(
          'w-full py-2.5 rounded-lg text-xs font-semibold transition-all',
          isInPortfolio
            ? 'bg-surface-2 text-text-muted cursor-not-allowed'
            : 'bg-accent hover:bg-accent-dim text-white'
        )}
      >
        {isInPortfolio ? 'Added to Portfolio' : 'Add to Portfolio'}
      </button>
    </div>
  );
}
