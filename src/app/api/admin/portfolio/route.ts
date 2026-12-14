import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth';
import { portfolioProjectSchema } from '@/lib/validations';
import { logAdminActivity } from '@/lib/activity';
import { getClientIp } from '@/lib/rate-limit';
import { createProjectRepo, listProjectsRepo } from '@/lib/repo';

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const projects = await listProjectsRepo();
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

    const created = await createProjectRepo(parsed.data);

    await logAdminActivity({
      action: 'PORTFOLIO_CREATED',
      actorEmail: auth.session.email,
      targetType: 'Portfolio',
      targetId: created._id,
      details: `Created portfolio project "${created.title}".`,
      ipAddress: getClientIp(request.headers),
    });

    return NextResponse.json(
      { project: created, message: 'Project created successfully.' },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof Error && err.message === 'SLUG_CONFLICT') {
      return NextResponse.json(
        { error: 'A project with this slug already exists.' },
        { status: 409 }
      );
    }
    console.error('Admin portfolio POST error:', err);
    return NextResponse.json({ error: 'Failed to create project.' }, { status: 500 });
  }
}
