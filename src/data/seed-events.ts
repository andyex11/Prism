import { MacroEvent } from '@/types';

function generateProbHistory(current: number, points: number = 60, volatility: number = 0.03): { timestamp: number; probability: number }[] {
  const now = Date.now();
  const history: { timestamp: number; probability: number }[] = [];
  let p = current - (Math.random() - 0.5) * 0.2;
  for (let i = points; i >= 0; i--) {
    p = Math.max(0.05, Math.min(0.95, p + (Math.random() - 0.48) * volatility));
    history.push({ timestamp: now - i * 3600000, probability: p });
  }
  history[history.length - 1].probability = current;
  return history;
}

export const seedEvents: MacroEvent[] = [
  {
    id: 'fed-rate-cut-june',
    name: 'Fed Cuts Rates by June 2026',
    description: 'The Federal Reserve reduces the federal funds rate by at least 25 basis points at or before the June 2026 FOMC meeting.',
    category: 'monetary_policy',
    imageUrl: 'https://images.unsplash.com/photo-1633059050703-0f1b50828402?w=800&h=400&fit=crop',
    resolutionDate: '2026-06-18',
    currentProbability: 0.62,
    kalshiProbability: 0.64,
    probabilityHistory: generateProbHistory(0.62),
    catalysts: ['May CPI report', 'June FOMC meeting', 'Jobs report May 2'],
    relatedEventIds: ['us-debt-ceiling'],
    impacts: [
      { ticker: 'KBE', assetName: 'SPDR S&P Bank ETF', sector: 'Financials', direction: 'negative', magnitudeEstimate: 0.06, confidence: 'high', reasoning: 'Lower rates compress net interest margins for banks, reducing profitability. Regional banks with heavy loan exposure are most affected.', historicalPrecedent: 'KBE fell 5.2% in the 2 weeks following the Sep 2024 50bp cut.' },
      { ticker: 'TLT', assetName: 'iShares 20+ Year Treasury Bond ETF', sector: 'Fixed Income', direction: 'positive', magnitudeEstimate: 0.08, confidence: 'high', reasoning: 'Long-duration treasuries rally as yields fall. Direct mechanical relationship.', historicalPrecedent: 'TLT gained 7.1% in the month surrounding Sep 2024 rate cut.' },
      { ticker: 'VNQ', assetName: 'Vanguard Real Estate ETF', sector: 'Real Estate', direction: 'positive', magnitudeEstimate: 0.07, confidence: 'high', reasoning: 'REITs benefit from lower financing costs and increased property valuations via lower cap rates.', historicalPrecedent: 'VNQ rose 6.8% in Q4 2024 following the rate cut cycle initiation.' },
      { ticker: 'QQQ', assetName: 'Invesco QQQ Trust', sector: 'Technology', direction: 'positive', magnitudeEstimate: 0.05, confidence: 'medium', reasoning: 'Growth stocks benefit from lower discount rates on future earnings. Effect moderated by current elevated valuations.', historicalPrecedent: 'QQQ gained 4.3% in the 10 days after Sep 2024 cut.' },
      { ticker: 'UUP', assetName: 'Invesco DB US Dollar Index', sector: 'Currency', direction: 'negative', magnitudeEstimate: 0.04, confidence: 'medium', reasoning: 'Rate cuts reduce yield advantage of USD-denominated assets, weakening the dollar.', historicalPrecedent: 'DXY fell 2.1% in Sep-Oct 2024.' },
      { ticker: 'GLD', assetName: 'SPDR Gold Shares', sector: 'Commodities', direction: 'positive', magnitudeEstimate: 0.05, confidence: 'medium', reasoning: 'Gold benefits from lower real rates and weaker dollar. Reduced opportunity cost of holding non-yielding asset.', historicalPrecedent: 'Gold hit ATH above $2,685 in Oct 2024 post-cut.' },
    ],
  },
  {
    id: 'china-tariffs-60',
    name: 'Trump 60% Tariffs on China',
    description: 'The US imposes tariffs of 60% or more on Chinese imports, either broadly or on targeted categories representing >50% of Chinese import value.',
    category: 'trade_policy',
    imageUrl: 'https://images.unsplash.com/photo-1640529494825-4add7eed660e?w=800&h=400&fit=crop',
    resolutionDate: null,
    currentProbability: 0.38,
    kalshiProbability: 0.41,
    probabilityHistory: generateProbHistory(0.38, 60, 0.04),
    catalysts: ['G20 summit', 'Trade negotiations', 'Congressional action', 'Executive order'],
    relatedEventIds: ['us-debt-ceiling'],
    impacts: [
      { ticker: 'WMT', assetName: 'Walmart Inc', sector: 'Consumer Staples', direction: 'negative', magnitudeEstimate: 0.09, confidence: 'high', reasoning: 'Walmart sources ~26% of goods from China. Tariffs would squeeze margins or force price increases that reduce volume.', historicalPrecedent: 'WMT fell 4.7% in the week following 2018 tariff announcement.' },
      { ticker: 'TGT', assetName: 'Target Corp', sector: 'Consumer Discretionary', direction: 'negative', magnitudeEstimate: 0.11, confidence: 'high', reasoning: 'Target has higher China exposure in discretionary categories (home goods, apparel). More price-sensitive customer base than Walmart.', historicalPrecedent: 'TGT dropped 8.3% during 2018-2019 trade war escalation.' },
      { ticker: 'X', assetName: 'United States Steel', sector: 'Materials', direction: 'positive', magnitudeEstimate: 0.15, confidence: 'high', reasoning: 'Reduced Chinese steel competition directly benefits domestic producers. Tariffs act as price floor for US steel.', historicalPrecedent: 'X surged 18% in Q1 2018 when steel tariffs were announced.' },
      { ticker: 'SMH', assetName: 'VanEck Semiconductor ETF', sector: 'Technology', direction: 'negative', magnitudeEstimate: 0.08, confidence: 'medium', reasoning: 'Semiconductor supply chains deeply intertwined with China. Retaliation risk on US chip exports. Demand destruction from higher electronics prices.', historicalPrecedent: 'SOX index fell 12% during 2018 trade war peak.' },
      { ticker: 'EEM', assetName: 'iShares MSCI Emerging Markets ETF', sector: 'International', direction: 'negative', magnitudeEstimate: 0.10, confidence: 'high', reasoning: 'China is ~30% of EEM. Trade war dampens Chinese growth and creates spillover effects across EM supply chains.', historicalPrecedent: 'EEM fell 15% from Jan-Oct 2018 during trade war.' },
      { ticker: 'USMV', assetName: 'iShares MSCI USA Min Vol Factor ETF', sector: 'Defensive', direction: 'positive', magnitudeEstimate: 0.03, confidence: 'medium', reasoning: 'Flight to safety/quality in domestic low-volatility names. Defensive positioning benefits from trade uncertainty.', historicalPrecedent: null },
    ],
  },
  {
    id: 'russia-ukraine-ceasefire',
    name: 'Russia-Ukraine Ceasefire',
    description: 'A formal ceasefire agreement is reached between Russia and Ukraine, with both parties ceasing active combat operations.',
    category: 'geopolitics',
    imageUrl: 'https://images.unsplash.com/photo-1669472794759-a8ccc0c45b20?w=800&h=400&fit=crop',
    resolutionDate: null,
    currentProbability: 0.22,
    kalshiProbability: 0.24,
    probabilityHistory: generateProbHistory(0.22, 60, 0.02),
    catalysts: ['Diplomatic summit', 'US mediation efforts', 'Battlefield stalemate', 'European pressure'],
    relatedEventIds: ['oil-above-120'],
    impacts: [
      { ticker: 'EWG', assetName: 'iShares MSCI Germany ETF', sector: 'European Equities', direction: 'positive', magnitudeEstimate: 0.12, confidence: 'high', reasoning: 'German industry most affected by energy crisis. Ceasefire would normalize European energy markets and restore manufacturing competitiveness.', historicalPrecedent: 'DAX fell 25% from Feb-Sep 2022 post-invasion. Recovery potential is substantial.' },
      { ticker: 'TTM', assetName: 'Natural Gas (European)', sector: 'Energy', direction: 'negative', magnitudeEstimate: 0.25, confidence: 'high', reasoning: 'European gas prices would collapse on expectation of resumed Russian pipeline flows. TTF could fall 40-60%.', historicalPrecedent: 'TTF surged 300%+ in 2022 post-invasion.' },
      { ticker: 'LMT', assetName: 'Lockheed Martin', sector: 'Defense', direction: 'negative', magnitudeEstimate: 0.08, confidence: 'medium', reasoning: 'Reduced urgency for NATO defense spending. Perception of reduced threat reduces defense premium, though order backlogs provide floor.', historicalPrecedent: 'LMT gained 37% in 2022 on war premium.' },
      { ticker: 'WEAT', assetName: 'Teucrium Wheat Fund', sector: 'Agriculture', direction: 'negative', magnitudeEstimate: 0.18, confidence: 'high', reasoning: 'Ukraine is major wheat exporter. Ceasefire would reopen Black Sea grain corridors, flooding supply into market.', historicalPrecedent: 'Wheat futures spiked 60% in weeks after Feb 2022 invasion.' },
      { ticker: 'VGK', assetName: 'Vanguard FTSE Europe ETF', sector: 'European Equities', direction: 'positive', magnitudeEstimate: 0.09, confidence: 'high', reasoning: 'Broad European equity rally on geopolitical risk reduction and energy cost normalization.', historicalPrecedent: null },
      { ticker: 'RTX', assetName: 'RTX Corporation', sector: 'Defense', direction: 'negative', magnitudeEstimate: 0.06, confidence: 'medium', reasoning: 'Similar to LMT but more diversified revenue base provides some cushion.', historicalPrecedent: null },
    ],
  },
  {
    id: 'us-debt-ceiling',
    name: 'US Debt Ceiling Crisis / Downgrade',
    description: 'The US hits the debt ceiling with no resolution, leading to technical default risk or another credit rating downgrade by a major agency.',
    category: 'monetary_policy',
    imageUrl: 'https://images.unsplash.com/photo-1730888515663-5058024f2e60?w=800&h=400&fit=crop',
    resolutionDate: '2026-09-30',
    currentProbability: 0.28,
    kalshiProbability: 0.31,
    probabilityHistory: generateProbHistory(0.28, 60, 0.03),
    catalysts: ['X-date estimate', 'Congressional negotiations', 'Treasury extraordinary measures exhaustion'],
    relatedEventIds: ['fed-rate-cut-june'],
    impacts: [
      { ticker: 'SHY', assetName: 'iShares 1-3 Year Treasury Bond ETF', sector: 'Fixed Income', direction: 'negative', magnitudeEstimate: 0.03, confidence: 'high', reasoning: 'Short-duration treasuries most directly affected by default risk. Yields spike on bills near X-date.', historicalPrecedent: 'T-bill yields near X-date spiked 150bp in 2023 debt ceiling standoff.' },
      { ticker: 'GLD', assetName: 'SPDR Gold Shares', sector: 'Commodities', direction: 'positive', magnitudeEstimate: 0.08, confidence: 'high', reasoning: 'Gold is the ultimate safe haven when the "risk-free" asset itself becomes risky. Flight from dollar-denominated assets.', historicalPrecedent: 'Gold rose 7.4% during 2011 debt ceiling crisis and S&P downgrade.' },
      { ticker: 'VIX', assetName: 'CBOE Volatility Index', sector: 'Volatility', direction: 'positive', magnitudeEstimate: 0.45, confidence: 'high', reasoning: 'Massive uncertainty spike. VIX typically doubles during debt ceiling standoffs.', historicalPrecedent: 'VIX spiked from 17 to 48 during 2011 crisis.' },
      { ticker: 'KRE', assetName: 'SPDR S&P Regional Banking ETF', sector: 'Financials', direction: 'negative', magnitudeEstimate: 0.12, confidence: 'high', reasoning: 'Banks hold large treasury portfolios. Default risk causes mark-to-market losses. Credit markets freeze.', historicalPrecedent: 'KRE fell 9% during 2023 debt ceiling negotiations (compounded by SVB crisis).' },
      { ticker: 'UUP', assetName: 'Invesco DB US Dollar Index', sector: 'Currency', direction: 'negative', magnitudeEstimate: 0.06, confidence: 'medium', reasoning: 'Dollar reserve currency status questioned. Foreign holders diversify away from US assets.', historicalPrecedent: 'Dollar weakened 4% in weeks following 2011 S&P downgrade.' },
    ],
  },
  {
    id: 'ai-regulation-eo',
    name: 'AI Regulation Executive Order',
    description: 'A comprehensive executive order imposing significant new restrictions on AI development, including compute thresholds, licensing requirements, or model deployment restrictions.',
    category: 'regulation',
    imageUrl: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&h=400&fit=crop',
    resolutionDate: null,
    currentProbability: 0.45,
    kalshiProbability: 0.48,
    probabilityHistory: generateProbHistory(0.45, 60, 0.035),
    catalysts: ['Senate AI hearing', 'Major AI incident', 'International AI summit', 'Election cycle pressure'],
    relatedEventIds: [],
    impacts: [
      { ticker: 'NVDA', assetName: 'NVIDIA Corporation', sector: 'Semiconductors', direction: 'negative', magnitudeEstimate: 0.10, confidence: 'high', reasoning: 'Compute restrictions would directly reduce demand for AI training hardware. Export controls could limit international sales.', historicalPrecedent: 'NVDA dropped 6.8% on Biden Oct 2023 AI EO day, recovered within a week.' },
      { ticker: 'MSFT', assetName: 'Microsoft Corporation', sector: 'Technology', direction: 'negative', magnitudeEstimate: 0.05, confidence: 'medium', reasoning: 'Compliance costs and deployment restrictions slow Azure AI revenue growth. Copilot monetization could be impacted.', historicalPrecedent: null },
      { ticker: 'ACN', assetName: 'Accenture plc', sector: 'Consulting', direction: 'positive', magnitudeEstimate: 0.06, confidence: 'medium', reasoning: 'Compliance and implementation consulting demand surges. Accenture positioned to help enterprises navigate new requirements.', historicalPrecedent: 'ACN gained on GDPR implementation cycle in 2018.' },
      { ticker: 'GOOGL', assetName: 'Alphabet Inc', sector: 'Technology', direction: 'negative', magnitudeEstimate: 0.07, confidence: 'medium', reasoning: 'AI Search and Gemini deployment could face restrictions. Regulatory moat could paradoxically help vs smaller competitors long-term.', historicalPrecedent: null },
      { ticker: 'PLTR', assetName: 'Palantir Technologies', sector: 'Government Tech', direction: 'positive', magnitudeEstimate: 0.08, confidence: 'medium', reasoning: 'Government AI oversight requires platforms like Palantir. Regulatory compliance is a moat for established defense/intel contractors.', historicalPrecedent: null },
      { ticker: 'AMD', assetName: 'Advanced Micro Devices', sector: 'Semiconductors', direction: 'negative', magnitudeEstimate: 0.08, confidence: 'medium', reasoning: 'Similar to NVDA but with more diversified revenue. MI300X demand growth at risk from compute restrictions.', historicalPrecedent: null },
    ],
  },
  {
    id: 'oil-above-120',
    name: 'Oil Above $120/barrel',
    description: 'WTI crude oil trades above $120/barrel for at least 5 consecutive trading days.',
    category: 'commodities',
    imageUrl: 'https://images.unsplash.com/photo-1578356058390-f58c575337a2?w=800&h=400&fit=crop',
    resolutionDate: null,
    currentProbability: 0.15,
    kalshiProbability: 0.17,
    probabilityHistory: generateProbHistory(0.15, 60, 0.02),
    catalysts: ['Iran conflict escalation', 'OPEC+ production cuts', 'Hurricane season', 'Strategic reserve depletion'],
    relatedEventIds: ['russia-ukraine-ceasefire'],
    impacts: [
      { ticker: 'XLE', assetName: 'Energy Select Sector SPDR', sector: 'Energy', direction: 'positive', magnitudeEstimate: 0.18, confidence: 'high', reasoning: 'Direct beneficiary. Energy sector earnings highly correlated with oil price. E&P companies see massive margin expansion above $100.', historicalPrecedent: 'XLE gained 64% in 2022 when oil hit $130.' },
      { ticker: 'JETS', assetName: 'US Global Jets ETF', sector: 'Airlines', direction: 'negative', magnitudeEstimate: 0.15, confidence: 'high', reasoning: 'Fuel is 25-35% of airline operating costs. $120 oil would devastate margins for carriers without fuel hedges.', historicalPrecedent: 'JETS fell 22% in H1 2022 during oil spike.' },
      { ticker: 'XLY', assetName: 'Consumer Discretionary Select Sector SPDR', sector: 'Consumer Discretionary', direction: 'negative', magnitudeEstimate: 0.08, confidence: 'high', reasoning: 'High gas prices act as tax on consumers, reducing discretionary spending power. Auto, retail, restaurants all affected.', historicalPrecedent: 'XLY underperformed S&P by 8% during 2022 oil spike.' },
      { ticker: 'TSLA', assetName: 'Tesla Inc', sector: 'EV / Auto', direction: 'positive', magnitudeEstimate: 0.06, confidence: 'medium', reasoning: 'High gas prices improve EV economics and accelerate adoption. Tesla benefits from cost advantage vs ICE vehicles. But input costs also rise.', historicalPrecedent: 'TSLA had mixed reaction to 2022 oil spike — EV demand up but macro headwinds.' },
      { ticker: 'USO', assetName: 'United States Oil Fund', sector: 'Commodities', direction: 'positive', magnitudeEstimate: 0.20, confidence: 'high', reasoning: 'Direct oil price exposure. USO tracks WTI futures.', historicalPrecedent: null },
      { ticker: 'XOP', assetName: 'SPDR S&P Oil & Gas Exploration & Production ETF', sector: 'Energy', direction: 'positive', magnitudeEstimate: 0.22, confidence: 'high', reasoning: 'E&P companies have highest operating leverage to oil price. Smaller producers benefit most from price spikes.', historicalPrecedent: 'XOP gained 72% in 2022.' },
    ],
  },
];
