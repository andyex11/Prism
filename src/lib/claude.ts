import Anthropic from '@anthropic-ai/sdk';
import { AssetImpact, MarketSignal, TradeRecommendation } from '@/types';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

function extractJSON(text: string): string {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenced) return fenced[1].trim();
  return text.trim();
}

const SYSTEM_PROMPT = `You are a quantitative macro strategist at a top-tier hedge fund. You analyze macro events and construct optimal trade recommendations.

When analyzing an event's impact, you must:
- Be specific: use real ticker symbols, specific percentages, dollar amounts
- Reference historical precedent when available (e.g., "When X happened in 2018, Y moved Z%")
- Acknowledge uncertainty in magnitude estimates with confidence levels
- Think in terms of expected value
- Consider correlation between assets

When constructing trades, you must:
- Use real, tradeable instruments (ETFs, stocks, options, prediction market contracts)
- Build multi-leg positions that maximize exposure to the event-impact pair
- Minimize exposure to unrelated market factors
- Present clear P&L scenarios for event happening vs not happening
- Calculate expected value using the probability estimate

Output ONLY valid JSON, no markdown formatting.`;

export async function analyzeImpact(thesis: string): Promise<{ signal: MarketSignal; impacts: AssetImpact[]; searchKeywords: string[] }> {
  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 3000,
    system: SYSTEM_PROMPT,
    messages: [{
      role: 'user',
      content: `Analyze the following macro thesis. Return a JSON object with three keys: "signal", "impacts", and "searchKeywords".

Thesis: "${thesis}"

The "searchKeywords" is an array of 3-5 single-word keywords to search a prediction market catalog for a relevant contract (e.g. ["iran", "war", "military", "oil", "escalation"]).

The "signal" object is your AI estimate of the probability for this thesis:
- source: "AI Estimate"
- marketName: string (what a prediction market for this would be called)
- probability: number (your estimated probability as decimal 0-1, be calibrated)
- weekChange: number (your estimate of recent momentum as decimal, e.g. 0.05 means +5pp)
- contextSummary: string (one sentence explaining why, referencing current geopolitics)

The "impacts" array contains 6-8 asset impacts, each with:
- ticker: string (real ticker symbol)
- assetName: string (full name)
- sector: string
- direction: "positive" | "negative"
- magnitudeEstimate: number (decimal, e.g., 0.12 for 12%)
- confidence: "high" | "medium" | "low"
- reasoning: string (1-2 sentences)
- historicalPrecedent: string | null

Order impacts by magnitude. Output only the JSON object, nothing else.`,
    }],
  });

  const text = response.content[0].type === 'text' ? response.content[0].text : '';
  return JSON.parse(extractJSON(text));
}

export async function constructTrade(
  thesis: string,
  impacts: AssetImpact[],
  probability: number,
  capital: number,
): Promise<TradeRecommendation> {
  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 2000,
    system: SYSTEM_PROMPT,
    messages: [{
      role: 'user',
      content: `Given this macro thesis and its asset impacts, construct an optimal multi-leg trade.

Thesis: "${thesis}"
Estimated probability: ${(probability * 100).toFixed(0)}%
Capital budget: $${capital.toLocaleString()}

Asset impacts:
${JSON.stringify(impacts, null, 2)}

Return a JSON object with:
- eventId: "custom"
- legs: array of { instrument: "prediction_market"|"stock"|"etf"|"call_option"|"put_option"|"perp_future", ticker: string, action: "buy"|"sell"|"short", quantity: number, price: number, exchange: string, rationale: string, tradeXYZAvailable: boolean }
  - Set tradeXYZAvailable to true for commodities (crude oil, gold, natural gas), perp futures, and any 24/7 tradeable instrument. These are instruments available on TradeXYZ's 24/7 exchange.
- capitalRequired: number
- scenarioAnalysis: { eventHappens: { pnl: number, returnPct: number }, eventDoesntHappen: { pnl: number, returnPct: number }, expectedValue: number }
- riskMetrics: { maxLoss: number, probabilityOfProfit: number }

Use 3-5 legs. Include at least one commodity or perp future leg with tradeXYZAvailable: true. Make the trade realistic with current approximate market prices. Output only the JSON object, nothing else.`,
    }],
  });

  const text = response.content[0].type === 'text' ? response.content[0].text : '';
  return JSON.parse(extractJSON(text));
}
