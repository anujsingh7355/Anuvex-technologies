import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth';
import { serviceSchema } from '@/lib/validations';
import { logAdminActivity } from '@/lib/activity';
import { getClientIp } from '@/lib/rate-limit';
import { deleteServiceRepo, updateServiceRepo } from '@/lib/repo';

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    const parsed = serviceSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Validation failed.' },
        { status: 400 }
      );
    }

    const updated = await updateServiceRepo(id, parsed.data);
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
    if (err instanceof Error && err.message === 'INVALID_ID') {
      return NextResponse.json({ error: 'Invalid service ID.' }, { status: 400 });
    }
    if (err instanceof Error && err.message === 'SLUG_CONFLICT') {
      return NextResponse.json({ error: 'Slug already in use by another service.' }, { status: 409 });
    }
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
    const deleted = await deleteServiceRepo(id);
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
    if (err instanceof Error && err.message === 'INVALID_ID') {
      return NextResponse.json({ error: 'Invalid service ID.' }, { status: 400 });
    }
    console.error('Admin service DELETE error:', err);
    return NextResponse.json({ error: 'Failed to delete service.' }, { status: 500 });
  }
}
