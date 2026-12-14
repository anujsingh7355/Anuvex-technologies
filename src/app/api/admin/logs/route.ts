import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth';
import { AdminActivityLog } from '@/models/AdminActivityLog';

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const limit = Math.min(100, Math.max(10, Number(request.nextUrl.searchParams.get('limit') || 40)));
    const logs = await AdminActivityLog.find().sort({ createdAt: -1 }).limit(limit).lean();
    return NextResponse.json({ logs });
  } catch (err) {
    console.error('Admin logs GET error:', err);
    return NextResponse.json({ error: 'Failed to load activity logs.' }, { status: 500 });
  }
}
