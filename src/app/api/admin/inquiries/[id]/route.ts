import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { requireAdminApi } from '@/lib/auth';
import { Inquiry } from '@/models/Inquiry';
import { inquiryUpdateSchema } from '@/lib/validations';
import { logAdminActivity } from '@/lib/activity';
import { getClientIp } from '@/lib/rate-limit';

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  const { id } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: 'Invalid inquiry ID.' }, { status: 400 });
  }

  const inquiry = await Inquiry.findById(id).lean();
  if (!inquiry) {
    return NextResponse.json({ error: 'Inquiry not found.' }, { status: 404 });
  }

  return NextResponse.json({ inquiry });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid inquiry ID.' }, { status: 400 });
    }

    const body = await request.json().catch(() => null);
    const parsed = inquiryUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid inquiry update.' },
        { status: 400 }
      );
    }

    const inquiry = await Inquiry.findById(id);
    if (!inquiry) {
      return NextResponse.json({ error: 'Inquiry not found.' }, { status: 404 });
    }

    const changes: string[] = [];

    if (parsed.data.status && parsed.data.status !== inquiry.status) {
      const oldStatus = inquiry.status;
      inquiry.status = parsed.data.status;
      changes.push(`status ${oldStatus} -> ${parsed.data.status}`);
    }

    if (parsed.data.noteText) {
      inquiry.internalNotes.push({
        text: parsed.data.noteText,
        author: auth.session.email,
        createdAt: new Date(),
      });
      changes.push('added internal note');
    }

    await inquiry.save();

    if (changes.length > 0) {
      await logAdminActivity({
        action: 'INQUIRY_UPDATED',
        actorEmail: auth.session.email,
        targetType: 'Inquiry',
        targetId: inquiry.inquiryId,
        details: `Updated inquiry ${inquiry.inquiryId}: ${changes.join(', ')}.`,
        ipAddress: getClientIp(request.headers),
      });
    }

    return NextResponse.json({ inquiry, message: 'Inquiry updated successfully.' });
  } catch (err) {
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
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid inquiry ID.' }, { status: 400 });
    }

    const deleted = await Inquiry.findByIdAndDelete(id);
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
    console.error('Admin inquiry DELETE error:', err);
    return NextResponse.json({ error: 'Failed to delete inquiry.' }, { status: 500 });
  }
}
