import { NextRequest, NextResponse } from 'next/server';
import { getShortClips } from '@/lib/youtube/service';
import { toErrorResponse } from '@/lib/youtube/api-response';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const q = searchParams.get('q') ?? 'shorts';
  const pageToken = searchParams.get('pageToken') ?? undefined;

  try {
    const result = await getShortClips(q, pageToken);
    return NextResponse.json(result);
  } catch (err) {
    return toErrorResponse(err);
  }
}
