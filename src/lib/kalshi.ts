import crypto from 'crypto';

const BASE_URL = 'https://api.elections.kalshi.com/trade-api/v2';

function signRequest(privateKeyPem: string, timestamp: number, method: string, path: string): string {
  const message = `${timestamp}\n${method}\n${path}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(message);
  signer.end();
  return signer.sign({ key: privateKeyPem, padding: crypto.constants.RSA_PKCS1_PSS_PADDING, saltLength: crypto.constants.RSA_PSS_SALTLEN_DIGEST }, 'base64');
}

async function kalshiFetch(path: string): Promise<unknown> {
  const apiKey = process.env.KALSHI_API_KEY;
  const privateKey = process.env.KALSHI_PRIVATE_KEY;

  if (!apiKey || !privateKey) {
    throw new Error('KALSHI_API_KEY or KALSHI_PRIVATE_KEY not set');
  }

  const timestamp = Date.now();
  const method = 'GET';
  const signature = signRequest(privateKey, timestamp, method, path);

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      'KALSHI-ACCESS-KEY': apiKey,
      'KALSHI-ACCESS-SIGNATURE': signature,
      'KALSHI-ACCESS-TIMESTAMP': timestamp.toString(),
      'Content-Type': 'application/json',
    },
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Kalshi API ${res.status}: ${text}`);
  }

  return res.json();
}

export interface KalshiEvent {
  event_ticker: string;
  title: string;
  category: string;
  sub_title?: string;
  markets: KalshiMarket[];
}

export interface KalshiMarket {
  ticker: string;
  title: string;
  yes_ask_dollars: string;
  yes_bid_dollars: string;
  no_ask_dollars: string;
  no_bid_dollars: string;
  last_price_dollars: string;
  volume_fp: string;
  open_interest_fp: string;
  status: string;
  close_time: string;
  result?: string;
  previous_price_dollars?: string;
}

// Mapping from our seed event IDs to Kalshi market tickers
export const KALSHI_MARKET_MAP: Record<string, { ticker: string; label: string }> = {
  'fed-rate-cut-june': { ticker: 'KXFEDDECISION-26JUN-C25', label: 'Fed cuts 25bps June 2026' },
  'china-tariffs-60': { ticker: 'KXTARIFFREVENUE-26DEC31-T200', label: 'Tariff revenue >$200B' },
  'russia-ukraine-ceasefire': { ticker: 'KXPUTINZELENSKYYLOCATION-28-TUR', label: 'Putin-Zelenskyy meet in Turkey' },
  'us-debt-ceiling': { ticker: 'KXRECSSNBER-26', label: 'Recession in 2026' },
  'ai-regulation-eo': { ticker: 'KXUSTAKEOVER-30', label: 'Gov controls AI company' },
  'oil-above-120': { ticker: 'KXOILRIGS-26-410', label: 'US oil rigs >410 end of 2026' },
};

export async function getMarketPrice(ticker: string): Promise<{ probability: number; volume: number } | null> {
  try {
    const data = await kalshiFetch(`/markets/${ticker}`) as { market: KalshiMarket };
    const m = data.market;
    const lastPrice = parseFloat(m.last_price_dollars || '0');
    const volume = parseFloat(m.volume_fp || '0');
    if (lastPrice === 0 && volume === 0) {
      // No trading activity, try mid of bid/ask
      const bid = parseFloat(m.yes_bid_dollars || '0');
      const ask = parseFloat(m.yes_ask_dollars || '0');
      if (bid > 0 || ask > 0) {
        return { probability: (bid + ask) / 2, volume };
      }
      return null;
    }
    return { probability: lastPrice, volume };
  } catch {
    return null;
  }
}

export async function getLivePrices(): Promise<Record<string, { probability: number; volume: number; ticker: string; label: string }>> {
  const results: Record<string, { probability: number; volume: number; ticker: string; label: string }> = {};
  const entries = Object.entries(KALSHI_MARKET_MAP);

  const promises = entries.map(async ([eventId, { ticker, label }]) => {
    const price = await getMarketPrice(ticker);
    if (price) {
      results[eventId] = { ...price, ticker, label };
    }
  });

  await Promise.all(promises);
  return results;
}

export async function getEvents(params?: { status?: string; limit?: number; cursor?: string; series_ticker?: string; with_nested_markets?: boolean }): Promise<{ events: KalshiEvent[]; cursor?: string }> {
  const searchParams = new URLSearchParams();
  if (params?.status) searchParams.set('status', params.status);
  if (params?.limit) searchParams.set('limit', params.limit.toString());
  if (params?.cursor) searchParams.set('cursor', params.cursor);
  if (params?.series_ticker) searchParams.set('series_ticker', params.series_ticker);
  if (params?.with_nested_markets) searchParams.set('with_nested_markets', 'true');
  const qs = searchParams.toString();
  const path = `/events${qs ? `?${qs}` : ''}`;
  return kalshiFetch(path) as Promise<{ events: KalshiEvent[]; cursor?: string }>;
}

export async function getEvent(eventTicker: string): Promise<{ event: KalshiEvent }> {
  return kalshiFetch(`/events/${eventTicker}`) as Promise<{ event: KalshiEvent }>;
}

export async function getMarkets(params?: { event_ticker?: string; status?: string; limit?: number; cursor?: string }): Promise<{ markets: KalshiMarket[]; cursor?: string }> {
  const searchParams = new URLSearchParams();
  if (params?.event_ticker) searchParams.set('event_ticker', params.event_ticker);
  if (params?.status) searchParams.set('status', params.status);
  if (params?.limit) searchParams.set('limit', params.limit.toString());
  if (params?.cursor) searchParams.set('cursor', params.cursor);
  const qs = searchParams.toString();
  const path = `/markets${qs ? `?${qs}` : ''}`;
  return kalshiFetch(path) as Promise<{ markets: KalshiMarket[]; cursor?: string }>;
}

export async function getMarket(ticker: string): Promise<{ market: KalshiMarket }> {
  return kalshiFetch(`/markets/${ticker}`) as Promise<{ market: KalshiMarket }>;
}

export async function searchEvents(query: string): Promise<{ events: KalshiEvent[] }> {
  const path = `/events?status=open&limit=20&with_nested_markets=true`;
  const data = await kalshiFetch(path) as { events: KalshiEvent[]; cursor?: string };
  const q = query.toLowerCase();
  const filtered = data.events.filter(e =>
    e.title.toLowerCase().includes(q) ||
    e.event_ticker.toLowerCase().includes(q)
  );
  return { events: filtered };
}

export async function searchEventsForThesis(keywords: string[]): Promise<KalshiEvent | null> {
  let cursor: string | undefined;
  const allEvents: KalshiEvent[] = [];

  for (let page = 0; page < 4; page++) {
    const params = new URLSearchParams({
      status: 'open',
      limit: '50',
      with_nested_markets: 'true',
    });
    if (cursor) params.set('cursor', cursor);

    const data = await kalshiFetch(`/events?${params}`) as { events: KalshiEvent[]; cursor?: string };
    allEvents.push(...data.events);
    cursor = data.cursor ?? undefined;
    if (!cursor) break;
  }

  const lowerKeywords = keywords.map(k => k.toLowerCase());
  let bestEvent: KalshiEvent | null = null;
  let bestScore = 0;

  for (const event of allEvents) {
    const text = `${event.title} ${event.sub_title ?? ''} ${event.event_ticker}`.toLowerCase();
    let score = 0;
    for (const kw of lowerKeywords) {
      if (text.includes(kw)) score++;
    }
    if (score > bestScore) {
      bestScore = score;
      bestEvent = event;
    }
  }

  // Require at least 2 keyword matches to avoid false positives
  return bestScore >= 2 ? bestEvent : null;
}
