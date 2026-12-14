import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { requireAdminApi } from '@/lib/auth';
import { Service } from '@/models/Service';
import { serviceSchema } from '@/lib/validations';
import { logAdminActivity } from '@/lib/activity';
import { getClientIp } from '@/lib/rate-limit';

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid service ID.' }, { status: 400 });
    }

    const body = await request.json().catch(() => null);
    const parsed = serviceSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Validation failed.' },
        { status: 400 }
      );
    }

    if (parsed.data.slug) {
      const conflict = await Service.findOne({ slug: parsed.data.slug, _id: { $ne: id } }).lean();
      if (conflict) {
        return NextResponse.json({ error: 'Slug already in use by another service.' }, { status: 409 });
      }
    }

    const updated = await Service.findByIdAndUpdate(id, parsed.data, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return NextResponse.json({ error: 'Service not found.' }, { status: 404 });
    }

    await logAdminActivity({
      action: 'SERVICE_UPDATED',
      actorEmail: auth.session.email,
      targetType: 'Service',
      targetId: id,
      details: `Updated service "${updated.title}".`,
      ipAddress: getClientIp(request.headers),
    });

    return NextResponse.json({ service: updated, message: 'Service updated successfully.' });
  } catch (err) {
    console.error('Admin service PATCH error:', err);
    return NextResponse.json({ error: 'Failed to update service.' }, { status: 500 });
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
      return NextResponse.json({ error: 'Invalid service ID.' }, { status: 400 });
    }

    const deleted = await Service.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Service not found.' }, { status: 404 });
    }

    await logAdminActivity({
      action: 'SERVICE_DELETED',
      actorEmail: auth.session.email,
      targetType: 'Service',
      targetId: id,
      details: `Deleted service "${deleted.title}".`,
      ipAddress: getClientIp(request.headers),
    });

    return NextResponse.json({ message: 'Service deleted successfully.' });
  } catch (err) {
    console.error('Admin service DELETE error:', err);
    return NextResponse.json({ error: 'Failed to delete service.' }, { status: 500 });
  }
}
