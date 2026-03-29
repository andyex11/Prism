import { NextResponse } from 'next/server';
import { getLivePrices } from '@/lib/kalshi';

export async function GET() {
  try {
    const prices = await getLivePrices();
    return NextResponse.json(prices);
  } catch (error) {
    console.error('Kalshi prices error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch prices' },
      { status: 500 }
    );
  }
}
