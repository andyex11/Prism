import { TradeRecommendation } from '@/types';

export const seedTrades: Record<string, TradeRecommendation> = {
  'fed-rate-cut-june': {
    eventId: 'fed-rate-cut-june',
    legs: [
      { instrument: 'prediction_market', ticker: 'FED-RATE-CUT-JUN26', action: 'buy', quantity: 100, price: 0.62, exchange: 'Kalshi', rationale: 'Direct exposure to rate cut probability at 62c. Market implies 62% chance; if our thesis is correct, these contracts pay $1.00.' },
      { instrument: 'etf', ticker: 'TLT', action: 'buy', quantity: 50, price: 92.40, exchange: 'NYSE', rationale: 'Long 20+ year treasuries. Most direct liquid expression of rate cut thesis. Duration ~17 years gives ~8% upside on 50bp move.' },
      { instrument: 'etf', ticker: 'KBE', action: 'short', quantity: 30, price: 48.20, exchange: 'NYSE', rationale: 'Short bank ETF as hedge and additional alpha. Banks underperform in falling rate environment due to NIM compression.' },
      { instrument: 'call_option', ticker: 'VNQ 95C Jul26', action: 'buy', quantity: 10, price: 3.20, exchange: 'CBOE', rationale: 'REIT call options for leveraged upside. Real estate benefits from lower rates. Defined risk, asymmetric payoff.' },
    ],
    capitalRequired: 8940,
    scenarioAnalysis: {
      eventHappens: { pnl: 2680, returnPct: 0.30 },
      eventDoesntHappen: { pnl: -1450, returnPct: -0.162 },
      expectedValue: 1127,
    },
    riskMetrics: { maxLoss: 2100, probabilityOfProfit: 0.62 },
  },
  'china-tariffs-60': {
    eventId: 'china-tariffs-60',
    legs: [
      { instrument: 'prediction_market', ticker: 'CHINA-TARIFF-60', action: 'buy', quantity: 80, price: 0.38, exchange: 'Kalshi', rationale: 'Prediction market contract at 38c. Payout of $1 if tariffs enacted. Positive expected value if true probability is >38%.' },
      { instrument: 'stock', ticker: 'X', action: 'buy', quantity: 40, price: 42.80, exchange: 'NYSE', rationale: 'US Steel is the highest-beta domestic beneficiary of China tariffs. Direct protection from Chinese steel dumping.' },
      { instrument: 'etf', ticker: 'EEM', action: 'short', quantity: 50, price: 41.60, exchange: 'NYSE', rationale: 'Short emerging markets as hedge. China is 30% of EEM. Trade war creates broad EM contagion.' },
      { instrument: 'put_option', ticker: 'WMT 80P Sep26', action: 'buy', quantity: 15, price: 2.45, exchange: 'CBOE', rationale: 'Walmart puts for defined-risk short on importers. High China sourcing exposure (~26%). Puts limit downside to premium paid.' },
    ],
    capitalRequired: 5782,
    scenarioAnalysis: {
      eventHappens: { pnl: 3420, returnPct: 0.591 },
      eventDoesntHappen: { pnl: -980, returnPct: -0.169 },
      expectedValue: 694,
    },
    riskMetrics: { maxLoss: 1600, probabilityOfProfit: 0.38 },
  },
  'russia-ukraine-ceasefire': {
    eventId: 'russia-ukraine-ceasefire',
    legs: [
      { instrument: 'prediction_market', ticker: 'RU-UA-CEASEFIRE', action: 'buy', quantity: 120, price: 0.22, exchange: 'Polymarket', rationale: 'Ceasefire contract at 22c offers strong asymmetry. $1 payout if ceasefire achieved. Low cost of entry.' },
      { instrument: 'etf', ticker: 'EWG', action: 'buy', quantity: 80, price: 29.40, exchange: 'NYSE', rationale: 'German equities are the biggest beneficiary of peace in Europe. Industrial sector recovery from energy crisis.' },
      { instrument: 'etf', ticker: 'LMT', action: 'short', quantity: 10, price: 468.50, exchange: 'NYSE', rationale: 'Short Lockheed as peace trade. Defense premium would unwind. Pair trade against long Europe.' },
      { instrument: 'etf', ticker: 'WEAT', action: 'short', quantity: 100, price: 5.85, exchange: 'NYSE', rationale: 'Short wheat on Black Sea corridor reopening. Ukraine grain exports would flood market.' },
    ],
    capitalRequired: 7626,
    scenarioAnalysis: {
      eventHappens: { pnl: 5840, returnPct: 0.766 },
      eventDoesntHappen: { pnl: -890, returnPct: -0.117 },
      expectedValue: 590,
    },
    riskMetrics: { maxLoss: 1500, probabilityOfProfit: 0.22 },
  },
  'us-debt-ceiling': {
    eventId: 'us-debt-ceiling',
    legs: [
      { instrument: 'prediction_market', ticker: 'US-DEBT-CEILING-CRISIS', action: 'buy', quantity: 90, price: 0.28, exchange: 'Kalshi', rationale: 'Debt ceiling crisis contract at 28c. Strong payout if US hits technical default or downgrade.' },
      { instrument: 'etf', ticker: 'GLD', action: 'buy', quantity: 25, price: 214.30, exchange: 'NYSE', rationale: 'Gold as ultimate safe haven when US treasuries themselves become risky. Flight from dollar-denominated assets.' },
      { instrument: 'etf', ticker: 'KRE', action: 'short', quantity: 45, price: 52.40, exchange: 'NYSE', rationale: 'Regional banks hold large treasury portfolios. Mark-to-market losses and credit market freeze hurt most.' },
      { instrument: 'call_option', ticker: 'VIX 25C Aug26', action: 'buy', quantity: 20, price: 4.80, exchange: 'CBOE', rationale: 'VIX calls for vol spike exposure. Debt ceiling crises cause massive VIX spikes. Cheap insurance with huge upside.' },
    ],
    capitalRequired: 8231,
    scenarioAnalysis: {
      eventHappens: { pnl: 4920, returnPct: 0.598 },
      eventDoesntHappen: { pnl: -1340, returnPct: -0.163 },
      expectedValue: 413,
    },
    riskMetrics: { maxLoss: 2000, probabilityOfProfit: 0.28 },
  },
  'ai-regulation-eo': {
    eventId: 'ai-regulation-eo',
    legs: [
      { instrument: 'prediction_market', ticker: 'AI-REG-EO-2026', action: 'buy', quantity: 70, price: 0.45, exchange: 'Kalshi', rationale: 'AI regulation contract at 45c. Near coin-flip pricing but thesis suggests regulation is more likely than market implies.' },
      { instrument: 'stock', ticker: 'PLTR', action: 'buy', quantity: 60, price: 78.40, exchange: 'NYSE', rationale: 'Palantir benefits from AI compliance/oversight demand. Government contractor moat deepens with regulation.' },
      { instrument: 'etf', ticker: 'SMH', action: 'short', quantity: 20, price: 245.60, exchange: 'NYSE', rationale: 'Short semiconductors as compute restrictions reduce demand for AI training chips. NVDA/AMD most exposed.' },
      { instrument: 'stock', ticker: 'ACN', action: 'buy', quantity: 15, price: 342.10, exchange: 'NYSE', rationale: 'Accenture wins from compliance consulting surge. Every enterprise needs help navigating new AI rules.' },
    ],
    capitalRequired: 11735,
    scenarioAnalysis: {
      eventHappens: { pnl: 3150, returnPct: 0.268 },
      eventDoesntHappen: { pnl: -1680, returnPct: -0.143 },
      expectedValue: 495,
    },
    riskMetrics: { maxLoss: 2400, probabilityOfProfit: 0.45 },
  },
  'oil-above-120': {
    eventId: 'oil-above-120',
    legs: [
      { instrument: 'prediction_market', ticker: 'OIL-ABOVE-120', action: 'buy', quantity: 150, price: 0.15, exchange: 'Polymarket', rationale: 'Oil $120+ contract at just 15c. Extreme asymmetry — pays $1 if triggered. Low probability but massive payoff.' },
      { instrument: 'etf', ticker: 'XOP', action: 'buy', quantity: 60, price: 134.20, exchange: 'NYSE', rationale: 'E&P ETF has highest operating leverage to oil price. Small producers see 3-5x earnings growth above $100.' },
      { instrument: 'etf', ticker: 'JETS', action: 'short', quantity: 80, price: 19.40, exchange: 'NYSE', rationale: 'Short airlines as fuel costs devastate margins. Fuel is 25-35% of operating costs. No hedge protection at this level.' },
      { instrument: 'call_option', ticker: 'XLE 100C Dec26', action: 'buy', quantity: 25, price: 5.60, exchange: 'CBOE', rationale: 'Energy sector call options for leveraged upside. Defined risk with huge payoff if oil spikes.' },
    ],
    capitalRequired: 9742,
    scenarioAnalysis: {
      eventHappens: { pnl: 8340, returnPct: 0.856 },
      eventDoesntHappen: { pnl: -720, returnPct: -0.074 },
      expectedValue: 638,
    },
    riskMetrics: { maxLoss: 1200, probabilityOfProfit: 0.15 },
  },
};
