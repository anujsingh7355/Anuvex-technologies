import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';
import { MediaAsset } from '@/models/MediaAsset';

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid media ID.' }, { status: 400 });
    }

    await connectDB();
    const asset = await MediaAsset.findById(id).lean();
    if (!asset) {
      return NextResponse.json({ error: 'Media asset not found.' }, { status: 404 });
    }

    const buffer = Buffer.isBuffer(asset.data)
      ? asset.data
      : Buffer.from((asset.data as { buffer: Uint8Array }).buffer);

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        'Content-Type': asset.mimeType,
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch (err) {
    console.error('Media fetch error:', err);
    return NextResponse.json({ error: 'Unable to load media.' }, { status: 500 });
  }
}
