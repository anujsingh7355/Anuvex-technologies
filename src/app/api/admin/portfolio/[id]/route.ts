import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { requireAdminApi } from '@/lib/auth';
import { PortfolioProject } from '@/models/PortfolioProject';
import { portfolioProjectSchema } from '@/lib/validations';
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
      return NextResponse.json({ error: 'Invalid project ID.' }, { status: 400 });
    }

    const body = await request.json().catch(() => null);
    const parsed = portfolioProjectSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Validation failed.' },
        { status: 400 }
      );
    }

    if (parsed.data.slug) {
      const conflict = await PortfolioProject.findOne({
        slug: parsed.data.slug,
        _id: { $ne: id },
      }).lean();
      if (conflict) {
        return NextResponse.json({ error: 'Slug is already in use by another project.' }, { status: 409 });
      }
    }

    const updated = await PortfolioProject.findByIdAndUpdate(id, parsed.data, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
    }

    await logAdminActivity({
      action: 'PORTFOLIO_UPDATED',
      actorEmail: auth.session.email,
      targetType: 'Portfolio',
      targetId: updated._id.toString(),
      details: `Updated portfolio project "${updated.title}".`,
      ipAddress: getClientIp(request.headers),
    });

    return NextResponse.json({ project: updated, message: 'Project updated successfully.' });
  } catch (err) {
    console.error('Admin portfolio PATCH error:', err);
    return NextResponse.json({ error: 'Failed to update project.' }, { status: 500 });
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
      return NextResponse.json({ error: 'Invalid project ID.' }, { status: 400 });
    }

    const deleted = await PortfolioProject.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ error: 'Project not found.' }, { status: 404 });
    }

    await logAdminActivity({
      action: 'PORTFOLIO_DELETED',
      actorEmail: auth.session.email,
      targetType: 'Portfolio',
      targetId: id,
      details: `Deleted portfolio project "${deleted.title}".`,
      ipAddress: getClientIp(request.headers),
    });

    return NextResponse.json({ message: 'Project deleted successfully.' });
  } catch (err) {
    console.error('Admin portfolio DELETE error:', err);
    return NextResponse.json({ error: 'Failed to delete project.' }, { status: 500 });
  }
}
