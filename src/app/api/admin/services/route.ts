import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth';
import { Service } from '@/models/Service';
import { serviceSchema } from '@/lib/validations';
import { ensureDefaultContentSeeded } from '@/lib/data';
import { logAdminActivity } from '@/lib/activity';
import { getClientIp } from '@/lib/rate-limit';

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    await ensureDefaultContentSeeded();
    const services = await Service.find().sort({ displayOrder: 1, createdAt: 1 }).lean();
    return NextResponse.json({ services });
  } catch (err) {
    console.error('Admin services GET error:', err);
    return NextResponse.json({ error: 'Failed to load services.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const body = await request.json().catch(() => null);
    const parsed = serviceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Validation failed.' },
        { status: 400 }
      );
    }

    const existing = await Service.findOne({ slug: parsed.data.slug }).lean();
    if (existing) {
      return NextResponse.json({ error: 'A service with this slug already exists.' }, { status: 409 });
    }

    const created = await Service.create(parsed.data);

    await logAdminActivity({
      action: 'SERVICE_CREATED',
      actorEmail: auth.session.email,
      targetType: 'Service',
      targetId: created._id.toString(),
      details: `Created service "${created.title}".`,
      ipAddress: getClientIp(request.headers),
    });

    return NextResponse.json({ service: created, message: 'Service created successfully.' }, { status: 201 });
  } catch (err) {
    console.error('Admin services POST error:', err);
    return NextResponse.json({ error: 'Failed to create service.' }, { status: 500 });
  }
}
