export function formatCurrency(value: number): string {
  const abs = Math.abs(value);
  const formatted = abs >= 1000
    ? abs.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : abs.toFixed(2);
  return `${value < 0 ? '-' : ''}$${formatted}`;
}

export function formatPercent(value: number, showSign = true): string {
  const pct = (value * 100).toFixed(1);
  if (showSign && value > 0) return `+${pct}%`;
  return `${pct}%`;
}

export function formatProbability(value: number): string {
  return `${(value * 100).toFixed(0)}%`;
}

export function cn(...classes: (string | undefined | false | null)[]): string {
  return classes.filter(Boolean).join(' ');
}

export function getCategoryLabel(category: string): string {
  const labels: Record<string, string> = {
    monetary_policy: 'Monetary Policy',
    geopolitics: 'Geopolitics',
    elections: 'Elections',
    trade_policy: 'Trade Policy',
    commodities: 'Commodities',
    regulation: 'Regulation',
  };
  return labels[category] || category;
}

export function getCategoryColor(category: string): string {
  const colors: Record<string, string> = {
    monetary_policy: 'text-blue-300/70',
    geopolitics: 'text-orange-300/70',
    elections: 'text-purple-300/70',
    trade_policy: 'text-amber-300/70',
    commodities: 'text-teal-300/70',
    regulation: 'text-indigo-300/70',
  };
  return colors[category] || 'text-text-tertiary';
}

export function getDirectionColor(direction: 'positive' | 'negative'): string {
  return direction === 'positive' ? 'text-positive' : 'text-negative';
}

export function getDirectionBg(direction: 'positive' | 'negative'): string {
  return direction === 'positive' ? 'bg-positive/10' : 'bg-negative/10';
}

export function daysUntil(dateStr: string | null): string | null {
  if (!dateStr) return null;
  const target = new Date(dateStr);
  const now = new Date();
  const diff = Math.ceil((target.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  if (diff < 0) return 'Expired';
  if (diff === 0) return 'Today';
  if (diff === 1) return '1 day';
  return `${diff}d`;
}

export function getInstrumentLabel(instrument: string): string {
  const labels: Record<string, string> = {
    prediction_market: 'PRED',
    stock: 'STOCK',
    etf: 'ETF',
    call_option: 'CALL',
    put_option: 'PUT',
    perp_future: 'PERP',
  };
  return labels[instrument] || instrument.toUpperCase();
}

export function getActionColor(action: string): string {
  return action === 'buy' ? 'text-positive' : 'text-negative';
}
