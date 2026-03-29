export type EventCategory = 'monetary_policy' | 'geopolitics' | 'elections' | 'trade_policy' | 'commodities' | 'regulation';

export interface MacroEvent {
  id: string;
  name: string;
  description: string;
  category: EventCategory;
  resolutionDate: string | null;
  currentProbability: number;
  kalshiProbability: number | null;
  probabilityHistory: { timestamp: number; probability: number }[];
  impacts: AssetImpact[];
  relatedEventIds: string[];
  catalysts: string[];
  imageUrl?: string;
  kalshiTicker?: string;
  kalshiLabel?: string;
  kalshiVolume?: number;
}

export interface AssetImpact {
  ticker: string;
  assetName: string;
  sector: string;
  direction: 'positive' | 'negative';
  magnitudeEstimate: number;
  confidence: 'high' | 'medium' | 'low';
  reasoning: string;
  historicalPrecedent: string | null;
}

export interface MarketSignal {
  source: string;
  marketName: string;
  probability: number;
  weekChange: number;
  contextSummary: string;
}

export interface TradeLeg {
  instrument: 'prediction_market' | 'stock' | 'etf' | 'call_option' | 'put_option' | 'perp_future';
  ticker: string;
  action: 'buy' | 'sell' | 'short';
  quantity: number;
  price: number;
  exchange: string;
  rationale: string;
  tradeXYZAvailable?: boolean;
}

export interface TradeRecommendation {
  eventId: string;
  legs: TradeLeg[];
  capitalRequired: number;
  scenarioAnalysis: {
    eventHappens: { pnl: number; returnPct: number };
    eventDoesntHappen: { pnl: number; returnPct: number };
    expectedValue: number;
  };
  riskMetrics: {
    maxLoss: number;
    probabilityOfProfit: number;
  };
}

export interface PortfolioPosition {
  eventId: string;
  trade: TradeRecommendation;
  entryDate: string;
  currentPnl: number;
}
