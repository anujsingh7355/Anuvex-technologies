import { NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth';
import { getAdminOverviewRepo } from '@/lib/repo';

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const overview = await getAdminOverviewRepo();
    return NextResponse.json(overview);
  } catch (err) {
    console.error('Admin overview error:', err);
    return NextResponse.json({ error: 'Failed to load dashboard overview.' }, { status: 500 });
  }
}
