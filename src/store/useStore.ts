import { create } from 'zustand';
import { MacroEvent, PortfolioPosition, TradeRecommendation } from '@/types';
import { seedEvents } from '@/data/seed-events';
import { seedTrades } from '@/data/seed-trades';

interface AppState {
  events: MacroEvent[];
  activeEventId: string | null;
  positions: PortfolioPosition[];
  categoryFilter: string | null;
  searchQuery: string;
  livePricesLoaded: boolean;

  setActiveEvent: (id: string | null) => void;
  setCategoryFilter: (category: string | null) => void;
  setSearchQuery: (query: string) => void;
  addPosition: (eventId: string, trade: TradeRecommendation) => void;
  removePosition: (eventId: string) => void;
  fetchLivePrices: () => Promise<void>;

  getActiveEvent: () => MacroEvent | undefined;
  getActiveTrade: () => TradeRecommendation | undefined;
  getFilteredEvents: () => MacroEvent[];
}

export const useStore = create<AppState>((set, get) => ({
  events: seedEvents,
  activeEventId: null,
  positions: [],
  categoryFilter: null,
  searchQuery: '',
  livePricesLoaded: false,

  setActiveEvent: (id) => set({ activeEventId: id }),
  setCategoryFilter: (category) => set({ categoryFilter: category }),
  setSearchQuery: (query) => set({ searchQuery: query }),

  addPosition: (eventId, trade) => set((state) => ({
    positions: [...state.positions.filter(p => p.eventId !== eventId), {
      eventId,
      trade,
      entryDate: new Date().toISOString(),
      currentPnl: 0,
    }],
  })),

  removePosition: (eventId) => set((state) => ({
    positions: state.positions.filter(p => p.eventId !== eventId),
  })),

  fetchLivePrices: async () => {
    try {
      const res = await fetch('/api/kalshi/prices');
      if (!res.ok) return;
      const prices = await res.json();
      set((state) => ({
        livePricesLoaded: true,
        events: state.events.map((event) => {
          const live = prices[event.id];
          if (!live) return event;
          return {
            ...event,
            kalshiProbability: live.probability,
            kalshiTicker: live.ticker,
            kalshiLabel: live.label,
            kalshiVolume: live.volume,
          };
        }),
      }));
    } catch (err) {
      console.error('Failed to fetch live prices:', err);
    }
  },

  getActiveEvent: () => {
    const { events, activeEventId } = get();
    return events.find(e => e.id === activeEventId);
  },

  getActiveTrade: () => {
    const { activeEventId } = get();
    return activeEventId ? seedTrades[activeEventId] : undefined;
  },

  getFilteredEvents: () => {
    const { events, categoryFilter, searchQuery } = get();
    return events.filter(e => {
      if (categoryFilter && e.category !== categoryFilter) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return e.name.toLowerCase().includes(q) || e.description.toLowerCase().includes(q);
      }
      return true;
    });
  },
}));
