import { NextRequest, NextResponse } from 'next/server';
import { getMediaAssetByIdRepo } from '@/lib/repo';

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const asset = await getMediaAssetByIdRepo(id);
    if (!asset) {
      return NextResponse.json({ error: 'Media asset not found.' }, { status: 404 });
    }

    return new NextResponse(new Uint8Array(asset.data), {
      status: 200,
      headers: {
        'Content-Type': asset.mimeType,
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (err) {
    if (err instanceof Error && err.message === 'INVALID_ID') {
      return NextResponse.json({ error: 'Invalid media ID.' }, { status: 400 });
    }
    console.error('Media fetch error:', err);
    return NextResponse.json({ error: 'Unable to load media.' }, { status: 500 });
  }
}
