import { NextRequest, NextResponse } from 'next/server';
import { analyzeImpact, constructTrade } from '@/lib/claude';

export async function POST(req: NextRequest) {
  try {
    const { thesis, probability = 0.5, capital = 10000 } = await req.json();

    if (!thesis || typeof thesis !== 'string') {
      return NextResponse.json({ error: 'Missing thesis' }, { status: 400 });
    }

    if (!process.env.ANTHROPIC_API_KEY) {
      return NextResponse.json({ error: 'ANTHROPIC_API_KEY not configured' }, { status: 500 });
    }

    // Step 1: Analyze impacts
    const impacts = await analyzeImpact(thesis);

    // Step 2: Construct trade
    const trade = await constructTrade(thesis, impacts, probability, capital);

    return NextResponse.json({ impacts, trade });
  } catch (error) {
    console.error('Claude API error:', error);
    return NextResponse.json(
      { error: 'Failed to analyze thesis. Check API key and try again.' },
      { status: 500 }
    );
  }
}
