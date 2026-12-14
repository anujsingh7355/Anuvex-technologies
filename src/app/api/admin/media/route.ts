import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth';
import { MediaAsset } from '@/models/MediaAsset';
import { logAdminActivity } from '@/lib/activity';
import { getClientIp } from '@/lib/rate-limit';

const ALLOWED_MIME_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
]);
const MAX_FILE_SIZE = 1.5 * 1024 * 1024; // 1.5 MB

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const assets = await MediaAsset.find()
      .sort({ createdAt: -1 })
      .limit(30)
      .select('_id filename mimeType size createdAt')
      .lean();

    return NextResponse.json({
      assets: assets.map((a) => ({
        _id: a._id.toString(),
        filename: a.filename,
        mimeType: a.mimeType,
        size: a.size,
        url: `/api/media/${a._id.toString()}`,
        createdAt: a.createdAt,
      })),
    });
  } catch (err) {
    console.error('Media list error:', err);
    return NextResponse.json({ error: 'Failed to list uploaded media.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!(file instanceof File)) {
      return NextResponse.json({ error: 'No image file provided.' }, { status: 400 });
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: 'Unsupported file type. Please upload PNG, JPG, WEBP, or GIF.' },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: 'Image size must be under 1.5 MB.' },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const created = await MediaAsset.create({
      filename: file.name.slice(0, 120),
      mimeType: file.type,
      size: file.size,
      data: buffer,
      uploadedBy: auth.session.email,
    });

    const url = `/api/media/${created._id.toString()}`;

    await logAdminActivity({
      action: 'MEDIA_UPLOADED',
      actorEmail: auth.session.email,
      targetType: 'Media',
      targetId: created._id.toString(),
      details: `Uploaded image "${created.filename}" (${Math.round(created.size / 1024)} KB).`,
      ipAddress: getClientIp(request.headers),
    });

    return NextResponse.json(
      {
        asset: {
          _id: created._id.toString(),
          filename: created.filename,
          mimeType: created.mimeType,
          size: created.size,
          url,
        },
        message: 'Image uploaded successfully.',
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('Media upload error:', err);
    return NextResponse.json({ error: 'Failed to upload image.' }, { status: 500 });
  }
}
