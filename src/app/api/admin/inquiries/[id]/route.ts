import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth';
import { inquiryUpdateSchema } from '@/lib/validations';
import { logAdminActivity } from '@/lib/activity';
import { getClientIp } from '@/lib/rate-limit';
import { deleteInquiryRepo, getInquiryByIdRepo, updateInquiryRepo } from '@/lib/repo';

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const { id } = await context.params;
    const inquiry = await getInquiryByIdRepo(id);
    if (!inquiry) {
      return NextResponse.json({ error: 'Inquiry not found.' }, { status: 404 });
    }
    return NextResponse.json({ inquiry });
  } catch (err) {
    if (err instanceof Error && err.message === 'INVALID_ID') {
      return NextResponse.json({ error: 'Invalid inquiry ID.' }, { status: 400 });
    }
    return NextResponse.json({ error: 'Failed to fetch inquiry.' }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    const parsed = inquiryUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid inquiry update.' },
        { status: 400 }
      );
    }

    const result = await updateInquiryRepo(id, {
      status: parsed.data.status,
      note: parsed.data.noteText
        ? { text: parsed.data.noteText, author: auth.session.email }
        : undefined,
    });

    if (!result) {
      return NextResponse.json({ error: 'Inquiry not found.' }, { status: 404 });
    }

    if (result.changes.length > 0) {
      await logAdminActivity({
        action: 'INQUIRY_UPDATED',
        actorEmail: auth.session.email,
        targetType: 'Inquiry',
        targetId: result.inquiry.inquiryId,
        details: `Updated inquiry ${result.inquiry.inquiryId}: ${result.changes.join(', ')}.`,
        ipAddress: getClientIp(request.headers),
      });
    }

    return NextResponse.json({ inquiry: result.inquiry, message: 'Inquiry updated successfully.' });
  } catch (err) {
    if (err instanceof Error && err.message === 'INVALID_ID') {
      return NextResponse.json({ error: 'Invalid inquiry ID.' }, { status: 400 });
    }
    console.error('Admin inquiry PATCH error:', err);
    return NextResponse.json({ error: 'Failed to update inquiry.' }, { status: 500 });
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
    const deleted = await deleteInquiryRepo(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Inquiry not found.' }, { status: 404 });
    }

    await logAdminActivity({
      action: 'INQUIRY_DELETED',
      actorEmail: auth.session.email,
      targetType: 'Inquiry',
      targetId: deleted.inquiryId,
      details: `Deleted inquiry ${deleted.inquiryId} (${deleted.email}).`,
      ipAddress: getClientIp(request.headers),
    });

    return NextResponse.json({ message: 'Inquiry deleted successfully.' });
  } catch (err) {
    if (err instanceof Error && err.message === 'INVALID_ID') {
      return NextResponse.json({ error: 'Invalid inquiry ID.' }, { status: 400 });
    }
    console.error('Admin inquiry DELETE error:', err);
    return NextResponse.json({ error: 'Failed to delete inquiry.' }, { status: 500 });
  }
}
