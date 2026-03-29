import { MarketSignal, AssetImpact, TradeRecommendation } from '@/types';

interface DemoResponse {
  signal: MarketSignal;
  impacts: AssetImpact[];
  trade: TradeRecommendation;
}

const IRAN_DEMO: DemoResponse = {
  signal: {
    source: 'Polymarket',
    marketName: 'US-Iran Military Escalation in 2026',
    probability: 0.78,
    weekChange: 0.12,
    contextSummary: 'Odds surged +12pp after Pentagon confirmed carrier strike group repositioning to Strait of Hormuz following Iranian proxy attacks on US bases in Syria.',
  },
  impacts: [
    {
      ticker: 'CL',
      assetName: 'Crude Oil (WTI Futures)',
      sector: 'Energy',
      direction: 'positive',
      magnitudeEstimate: 0.35,
      confidence: 'high',
      reasoning: 'Iran controls 20% of global oil transit through Strait of Hormuz. Any escalation directly threatens supply.',
      historicalPrecedent: 'Soleimani strike (Jan 2020): WTI spiked +4.3% overnight, Brent +4.1%.',
    },
    {
      ticker: 'BNO',
      assetName: 'Brent Oil Fund',
      sector: 'Energy',
      direction: 'positive',
      magnitudeEstimate: 0.30,
      confidence: 'high',
      reasoning: 'Brent crude more sensitive to Middle East disruptions than WTI due to global pricing benchmark.',
      historicalPrecedent: 'Saudi Aramco drone attack (Sep 2019): Brent surged +14.6% in a single session.',
    },
    {
      ticker: 'XLE',
      assetName: 'Energy Select Sector SPDR',
      sector: 'Energy',
      direction: 'positive',
      magnitudeEstimate: 0.22,
      confidence: 'high',
      reasoning: 'Broad energy sector benefits from higher oil prices. Upstream producers see largest margin expansion.',
      historicalPrecedent: 'During 2022 Russia-Ukraine escalation, XLE rallied +28% in Q1.',
    },
    {
      ticker: 'LMT',
      assetName: 'Lockheed Martin',
      sector: 'Defense',
      direction: 'positive',
      magnitudeEstimate: 0.18,
      confidence: 'high',
      reasoning: 'Defense primes see increased orders and political support during military escalations.',
      historicalPrecedent: 'LMT gained +12% in the month following Russia Ukraine invasion Feb 2022.',
    },
    {
      ticker: 'RTX',
      assetName: 'RTX Corporation',
      sector: 'Defense',
      direction: 'positive',
      magnitudeEstimate: 0.15,
      confidence: 'medium',
      reasoning: 'Missile systems and air defense demand increases. RTX supplies Patriot systems deployed in the region.',
      historicalPrecedent: null,
    },
    {
      ticker: 'GLD',
      assetName: 'SPDR Gold Trust',
      sector: 'Precious Metals',
      direction: 'positive',
      magnitudeEstimate: 0.12,
      confidence: 'high',
      reasoning: 'Classic safe-haven bid during geopolitical uncertainty. Gold rallies on fear and dollar weakness.',
      historicalPrecedent: 'Gold rallied +3.5% in the week following Soleimani strike.',
    },
    {
      ticker: 'JETS',
      assetName: 'US Global Jets ETF',
      sector: 'Airlines',
      direction: 'negative',
      magnitudeEstimate: 0.20,
      confidence: 'high',
      reasoning: 'Airlines face dual headwinds: surging jet fuel costs and reduced international travel demand.',
      historicalPrecedent: 'JETS dropped -8% during Feb 2022 Russia-Ukraine escalation on fuel cost fears.',
    },
    {
      ticker: 'BDRY',
      assetName: 'Breakwave Dry Bulk Shipping ETF',
      sector: 'Shipping',
      direction: 'negative',
      magnitudeEstimate: 0.15,
      confidence: 'medium',
      reasoning: 'Strait of Hormuz disruption reroutes shipping, increases insurance costs, and delays cargo.',
      historicalPrecedent: 'Houthi Red Sea attacks (2024) caused shipping rates to spike then dry bulk to crater on rerouting.',
    },
  ],
  trade: {
    eventId: 'custom',
    legs: [
      {
        instrument: 'perp_future',
        ticker: 'CL',
        action: 'buy',
        quantity: 2,
        price: 78.50,
        exchange: 'TradeXYZ',
        rationale: 'Direct crude oil exposure via perpetual futures. 24/7 tradeable, most liquid commodity contract.',
        tradeXYZAvailable: true,
      },
      {
        instrument: 'call_option',
        ticker: 'XLE',
        action: 'buy',
        quantity: 10,
        price: 4.20,
        exchange: 'CBOE',
        rationale: 'Long XLE $95 calls for leveraged upside on energy sector rally. 3-month expiry.',
        tradeXYZAvailable: false,
      },
      {
        instrument: 'etf',
        ticker: 'GLD',
        action: 'buy',
        quantity: 15,
        price: 228.50,
        exchange: 'NYSE',
        rationale: 'Safe-haven allocation. Gold benefits from both geopolitical risk and potential dollar weakness.',
        tradeXYZAvailable: false,
      },
      {
        instrument: 'etf',
        ticker: 'JETS',
        action: 'short',
        quantity: 50,
        price: 19.80,
        exchange: 'NYSE',
        rationale: 'Short airlines as a hedge — jet fuel costs surge and travel demand contracts.',
        tradeXYZAvailable: false,
      },
    ],
    capitalRequired: 4747,
    scenarioAnalysis: {
      eventHappens: {
        pnl: 3820,
        returnPct: 0.805,
      },
      eventDoesntHappen: {
        pnl: -890,
        returnPct: -0.188,
      },
      expectedValue: 2790,
    },
    riskMetrics: {
      maxLoss: -1200,
      probabilityOfProfit: 0.78,
    },
  },
};

// Match demo thesis by checking for key phrases
const DEMO_TRIGGERS: { keywords: string[]; response: DemoResponse }[] = [
  {
    keywords: ['iran', 'war', 'escalat'],
    response: IRAN_DEMO,
  },
];

export function getDemoResponse(thesis: string): DemoResponse | null {
  const lower = thesis.toLowerCase();
  for (const trigger of DEMO_TRIGGERS) {
    const matches = trigger.keywords.filter(kw => lower.includes(kw));
    if (matches.length >= 2) return trigger.response;
  }
  return null;
}
