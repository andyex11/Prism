import { NextRequest, NextResponse } from 'next/server';
import { analyzeImpact, constructTrade } from '@/lib/claude';
import { getDemoResponse } from '@/data/demo-responses';

export async function POST(req: NextRequest) {
  try {
    const { thesis, probability = 0.5, capital = 10000 } = await req.json();

    if (!thesis || typeof thesis !== 'string') {
      return NextResponse.json({ error: 'Missing thesis' }, { status: 400 });
    }

    // Demo path: instant hardcoded response for known theses
    const demo = getDemoResponse(thesis);
    if (demo) {
      return NextResponse.json(demo);
    }

    // Live path: call Claude API for unknown theses
    if (!process.env.ANTHROPIC_API_KEY) {
      return NextResponse.json({ error: 'ANTHROPIC_API_KEY not configured' }, { status: 500 });
    }

    const { signal, impacts } = await analyzeImpact(thesis);
    const effectiveProbability = signal?.probability ?? probability;
    const trade = await constructTrade(thesis, impacts, effectiveProbability, capital);

    return NextResponse.json({ signal, impacts, trade });
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('Claude API error:', message, error);
    return NextResponse.json(
      { error: `Analysis failed: ${message}` },
      { status: 500 }
    );
  }
}
