import Anthropic from '@anthropic-ai/sdk';
import { AssetImpact, TradeRecommendation } from '@/types';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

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

export async function analyzeImpact(thesis: string): Promise<AssetImpact[]> {
  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 2000,
    system: SYSTEM_PROMPT,
    messages: [{
      role: 'user',
      content: `Analyze the following macro thesis and return a JSON array of asset impacts.

Thesis: "${thesis}"

Return a JSON array where each element has:
- ticker: string (real ticker symbol)
- assetName: string (full name)
- sector: string
- direction: "positive" | "negative"
- magnitudeEstimate: number (decimal, e.g., 0.12 for 12%)
- confidence: "high" | "medium" | "low"
- reasoning: string (1-2 sentences)
- historicalPrecedent: string | null

Return 5-7 impacts, ordered by magnitude. Output only the JSON array, nothing else.`,
    }],
  });

  const text = response.content[0].type === 'text' ? response.content[0].text : '';
  return JSON.parse(text);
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
- legs: array of { instrument: "prediction_market"|"stock"|"etf"|"call_option"|"put_option"|"perp_future", ticker: string, action: "buy"|"sell"|"short", quantity: number, price: number, exchange: string, rationale: string }
- capitalRequired: number
- scenarioAnalysis: { eventHappens: { pnl: number, returnPct: number }, eventDoesntHappen: { pnl: number, returnPct: number }, expectedValue: number }
- riskMetrics: { maxLoss: number, probabilityOfProfit: number }

Use 3-4 legs. Make the trade realistic with current approximate market prices. Output only the JSON object, nothing else.`,
    }],
  });

  const text = response.content[0].type === 'text' ? response.content[0].text : '';
  return JSON.parse(text);
}
