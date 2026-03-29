import { NextRequest, NextResponse } from 'next/server';
import { getEvents } from '@/lib/kalshi';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const limit = parseInt(searchParams.get('limit') ?? '20');
    const cursor = searchParams.get('cursor') ?? undefined;
    const status = searchParams.get('status') ?? 'open';

    const data = await getEvents({
      status,
      limit,
      cursor,
      with_nested_markets: true,
    });

    return NextResponse.json(data);
  } catch (error) {
    console.error('Kalshi events error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch events' },
      { status: 500 }
    );
  }
}
