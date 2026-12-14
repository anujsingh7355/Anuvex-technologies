import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth';
import { faqSchema } from '@/lib/validations';
import { logAdminActivity } from '@/lib/activity';
import { getClientIp } from '@/lib/rate-limit';
import { createFaqRepo, listFaqsRepo } from '@/lib/repo';

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const faqs = await listFaqsRepo(false);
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

    const created = await createFaqRepo(parsed.data);

    await logAdminActivity({
      action: 'FAQ_CREATED',
      actorEmail: auth.session.email,
      targetType: 'Faq',
      targetId: created._id,
      details: `Created FAQ: "${created.question.slice(0, 60)}".`,
      ipAddress: getClientIp(request.headers),
    });

    return NextResponse.json({ faq: created, message: 'FAQ created successfully.' }, { status: 201 });
  } catch (err) {
    console.error('Admin FAQs POST error:', err);
    return NextResponse.json({ error: 'Failed to create FAQ.' }, { status: 500 });
  }
}
