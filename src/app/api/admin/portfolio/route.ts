import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth';
import { PortfolioProject } from '@/models/PortfolioProject';
import { portfolioProjectSchema } from '@/lib/validations';
import { ensureDefaultContentSeeded } from '@/lib/data';
import { logAdminActivity } from '@/lib/activity';
import { getClientIp } from '@/lib/rate-limit';

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    await ensureDefaultContentSeeded();
    const projects = await PortfolioProject.find()
      .sort({ displayOrder: 1, createdAt: -1 })
      .lean();
    return NextResponse.json({ projects });
  } catch (err) {
    console.error('Admin portfolio GET error:', err);
    return NextResponse.json({ error: 'Failed to fetch portfolio projects.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const body = await request.json().catch(() => null);
    const parsed = portfolioProjectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Validation failed.' },
        { status: 400 }
      );
    }

    const existing = await PortfolioProject.findOne({ slug: parsed.data.slug }).lean();
    if (existing) {
      return NextResponse.json(
        { error: 'A project with this slug already exists.' },
        { status: 409 }
      );
    }

    const created = await PortfolioProject.create(parsed.data);

    await logAdminActivity({
      action: 'PORTFOLIO_CREATED',
      actorEmail: auth.session.email,
      targetType: 'Portfolio',
      targetId: created._id.toString(),
      details: `Created portfolio project "${created.title}".`,
      ipAddress: getClientIp(request.headers),
    });

    return NextResponse.json({ project: created, message: 'Project created successfully.' }, { status: 201 });
  } catch (err) {
    console.error('Admin portfolio POST error:', err);
    return NextResponse.json({ error: 'Failed to create project.' }, { status: 500 });
  }
}
