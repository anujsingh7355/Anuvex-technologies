import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth';
import { listInquiriesRepo } from '@/lib/repo';

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const search = request.nextUrl.searchParams.get('search')?.trim() || '';
    const status = request.nextUrl.searchParams.get('status')?.trim() || '';
    const service = request.nextUrl.searchParams.get('service')?.trim() || '';
    const page = Math.max(1, Number(request.nextUrl.searchParams.get('page') || 1));
    const limit = Math.min(100, Math.max(1, Number(request.nextUrl.searchParams.get('limit') || 25)));

    const result = await listInquiriesRepo({ search, status, service, page, limit });

    return NextResponse.json({
      inquiries: result.inquiries,
      total: result.total,
      page,
      totalPages: Math.max(1, Math.ceil(result.total / limit)),
      services: result.services,
    });
  } catch (err) {
    console.error('Admin inquiries GET error:', err);
    return NextResponse.json({ error: 'Failed to fetch inquiries.' }, { status: 500 });
  }
}
