import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth';
import { Faq } from '@/models/Faq';
import { faqSchema } from '@/lib/validations';
import { ensureDefaultContentSeeded } from '@/lib/data';
import { logAdminActivity } from '@/lib/activity';
import { getClientIp } from '@/lib/rate-limit';

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    await ensureDefaultContentSeeded();
    const faqs = await Faq.find().sort({ displayOrder: 1, createdAt: 1 }).lean();
    return NextResponse.json({ faqs });
  } catch (err) {
    console.error('Admin FAQs GET error:', err);
    return NextResponse.json({ error: 'Failed to load FAQs.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const body = await request.json().catch(() => null);
    const parsed = faqSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Validation failed.' },
        { status: 400 }
      );
    }

    const created = await Faq.create(parsed.data);

    await logAdminActivity({
      action: 'FAQ_CREATED',
      actorEmail: auth.session.email,
      targetType: 'Faq',
      targetId: created._id.toString(),
      details: `Created FAQ: "${created.question.slice(0, 60)}".`,
      ipAddress: getClientIp(request.headers),
    });

    return NextResponse.json({ faq: created, message: 'FAQ created successfully.' }, { status: 201 });
  } catch (err) {
    console.error('Admin FAQs POST error:', err);
    return NextResponse.json({ error: 'Failed to create FAQ.' }, { status: 500 });
  }
}
