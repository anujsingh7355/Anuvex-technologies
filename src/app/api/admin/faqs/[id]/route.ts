import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth';
import { faqSchema } from '@/lib/validations';
import { logAdminActivity } from '@/lib/activity';
import { getClientIp } from '@/lib/rate-limit';
import { deleteFaqRepo, updateFaqRepo } from '@/lib/repo';

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    const parsed = faqSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Validation failed.' },
        { status: 400 }
      );
    }

    const updated = await updateFaqRepo(id, parsed.data);
    if (!updated) {
      return NextResponse.json({ error: 'FAQ not found.' }, { status: 404 });
    }

    await logAdminActivity({
      action: 'FAQ_UPDATED',
      actorEmail: auth.session.email,
      targetType: 'Faq',
      targetId: id,
      details: `Updated FAQ: "${updated.question.slice(0, 60)}".`,
      ipAddress: getClientIp(request.headers),
    });

    return NextResponse.json({ faq: updated, message: 'FAQ updated successfully.' });
  } catch (err) {
    if (err instanceof Error && err.message === 'INVALID_ID') {
      return NextResponse.json({ error: 'Invalid FAQ ID.' }, { status: 400 });
    }
    console.error('Admin FAQ PATCH error:', err);
    return NextResponse.json({ error: 'Failed to update FAQ.' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const { id } = await context.params;
    const deleted = await deleteFaqRepo(id);
    if (!deleted) {
      return NextResponse.json({ error: 'FAQ not found.' }, { status: 404 });
    }

    await logAdminActivity({
      action: 'FAQ_DELETED',
      actorEmail: auth.session.email,
      targetType: 'Faq',
      targetId: id,
      details: `Deleted FAQ: "${deleted.question.slice(0, 60)}".`,
      ipAddress: getClientIp(request.headers),
    });

    return NextResponse.json({ message: 'FAQ deleted successfully.' });
  } catch (err) {
    if (err instanceof Error && err.message === 'INVALID_ID') {
      return NextResponse.json({ error: 'Invalid FAQ ID.' }, { status: 400 });
    }
    console.error('Admin FAQ DELETE error:', err);
    return NextResponse.json({ error: 'Failed to delete FAQ.' }, { status: 500 });
  }
}
