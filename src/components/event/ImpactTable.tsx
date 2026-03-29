'use client';

import { AssetImpact } from '@/types';
import { formatPercent, cn } from '@/lib/utils';

interface Props {
  impacts: AssetImpact[];
  scenario: 'yes' | 'no';
}

export default function ImpactTable({ impacts, scenario }: Props) {
  const sorted = [...impacts].sort((a, b) => b.magnitudeEstimate - a.magnitudeEstimate);

  return (
    <div className="overflow-hidden">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border">
            <th className="text-left text-[9px] uppercase tracking-wider text-text-muted font-medium px-3 py-2">Ticker</th>
            <th className="text-left text-[9px] uppercase tracking-wider text-text-muted font-medium px-3 py-2">Asset</th>
            <th className="text-left text-[9px] uppercase tracking-wider text-text-muted font-medium px-3 py-2">Sector</th>
            <th className="text-right text-[9px] uppercase tracking-wider text-text-muted font-medium px-3 py-2">Impact</th>
            <th className="text-center text-[9px] uppercase tracking-wider text-text-muted font-medium px-3 py-2">Conf.</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((impact) => {
            const dir = scenario === 'no'
              ? (impact.direction === 'positive' ? 'negative' : 'positive')
              : impact.direction;
            return (
              <tr key={impact.ticker} className="border-b border-border/30 hover:bg-surface-2/50 transition-colors">
                <td className="px-3 py-1.5">
                  <span className="number text-[11px] font-semibold text-text-primary">{impact.ticker}</span>
                </td>
                <td className="px-3 py-1.5">
                  <span className="text-[10px] text-text-tertiary truncate block max-w-[180px]">{impact.assetName}</span>
                </td>
                <td className="px-3 py-1.5">
                  <span className="text-[10px] text-text-muted">{impact.sector}</span>
                </td>
                <td className="px-3 py-1.5 text-right">
                  <span className={cn('number text-[11px] font-semibold', dir === 'positive' ? 'text-positive' : 'text-negative')}>
                    {dir === 'positive' ? '+' : '-'}{formatPercent(impact.magnitudeEstimate, false)}
                  </span>
                </td>
                <td className="px-3 py-1.5 text-center">
                  <span className={cn('text-[9px] font-medium',
                    impact.confidence === 'high' ? 'text-positive' :
                    impact.confidence === 'medium' ? 'text-warning' : 'text-text-muted'
                  )}>
                    {impact.confidence === 'high' ? 'H' : impact.confidence === 'medium' ? 'M' : 'L'}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
