'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn, formatCurrency, formatProbability } from '@/lib/utils';
import { useStore } from '@/store/useStore';

const navItems = [
  { href: '/', label: 'Dashboard', icon: 'grid' },
  { href: '/portfolio', label: 'Portfolio', icon: 'layers' },
  { href: '/build', label: 'Trade Builder', icon: 'zap' },
];

const icons: Record<string, React.ReactNode> = {
  grid: <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="1" y="1" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5"/><rect x="9" y="1" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5"/><rect x="1" y="9" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5"/><rect x="9" y="9" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5"/></svg>,
  layers: <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 1L15 5L8 9L1 5L8 1Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/><path d="M1 8L8 12L15 8" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/><path d="M1 11L8 15L15 11" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/></svg>,
  zap: <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M9 1L2 9H8L7 15L14 7H8L9 1Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/></svg>,
};

export default function Sidebar() {
  const pathname = usePathname();
  const events = useStore((s) => s.events);
  const positions = useStore((s) => s.positions);

  const totalEV = positions.reduce((sum, p) => sum + p.trade.scenarioAnalysis.expectedValue, 0);
  const totalCapital = positions.reduce((sum, p) => sum + p.trade.capitalRequired, 0);

  return (
    <aside className="w-60 h-full bg-surface border-r border-border flex flex-col shrink-0">
      {/* Logo */}
      <div className="px-4 py-4 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md bg-accent flex items-center justify-center">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M7 1L13 4V10L7 13L1 10V4L7 1Z" fill="white" fillOpacity="0.9"/>
            </svg>
          </div>
          <div>
            <div className="text-sm font-semibold text-text-primary tracking-tight">Impact Trade</div>
            <div className="text-[10px] text-text-tertiary uppercase tracking-widest">Engine</div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="px-2 py-3 space-y-0.5">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition-colors',
                isActive
                  ? 'bg-accent/10 text-accent'
                  : 'text-text-secondary hover:text-text-primary hover:bg-surface-2'
              )}
            >
              {icons[item.icon]}
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Active Events */}
      <div className="px-3 pt-4 pb-2">
        <div className="text-[10px] uppercase tracking-wider text-text-tertiary font-medium mb-2">Active Events</div>
      </div>
      <div className="flex-1 overflow-y-auto px-2 space-y-0.5">
        {events.slice(0, 6).map((event) => (
          <Link
            key={event.id}
            href={`/event/${event.id}`}
            className={cn(
              'block px-3 py-2 rounded-md transition-colors hover:bg-surface-2 group',
              pathname === `/event/${event.id}` && 'bg-surface-2'
            )}
          >
            <div className="text-xs text-text-secondary group-hover:text-text-primary truncate">{event.name}</div>
            <div className="flex items-center gap-2 mt-1">
              <span className="number text-[11px] text-accent font-medium">{formatProbability(event.currentProbability)}</span>
              <span className="text-[10px] text-text-muted">{event.impacts.length} assets</span>
            </div>
          </Link>
        ))}
      </div>

      {/* Mini Portfolio */}
      <div className="border-t border-border px-4 py-3">
        <div className="text-[10px] uppercase tracking-wider text-text-tertiary font-medium mb-2">Portfolio</div>
        <div className="space-y-1.5">
          <div className="flex justify-between">
            <span className="text-xs text-text-tertiary">Positions</span>
            <span className="number text-xs text-text-primary">{positions.length}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-xs text-text-tertiary">Capital</span>
            <span className="number text-xs text-text-primary">{formatCurrency(totalCapital)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-xs text-text-tertiary">Exp. Value</span>
            <span className={cn('number text-xs', totalEV >= 0 ? 'text-positive' : 'text-negative')}>
              {totalEV > 0 ? '+' : ''}{formatCurrency(totalEV)}
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
}
