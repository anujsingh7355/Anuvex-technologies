import { NextRequest, NextResponse } from 'next/server';
import { requireAdminApi } from '@/lib/auth';
import { Inquiry, INQUIRY_STATUSES } from '@/models/Inquiry';

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const search = request.nextUrl.searchParams.get('search')?.trim() || '';
    const status = request.nextUrl.searchParams.get('status')?.trim() || '';
    const service = request.nextUrl.searchParams.get('service')?.trim() || '';
    const page = Math.max(1, Number(request.nextUrl.searchParams.get('page') || 1));
    const limit = Math.min(100, Math.max(1, Number(request.nextUrl.searchParams.get('limit') || 25)));

    const query: Record<string, unknown> = {};

    if (status && status !== 'All' && (INQUIRY_STATUSES as readonly string[]).includes(status)) {
      query.status = status;
    }

    if (service && service !== 'All') {
      query.service = service;
    }

    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'i');
      query.$or = [{ name: regex }, { email: regex }, { inquiryId: regex }];
    }

    const [inquiries, total, distinctServices] = await Promise.all([
      Inquiry.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Inquiry.countDocuments(query),
      Inquiry.distinct('service'),
    ]);

    return NextResponse.json({
      inquiries,
      total,
      page,
      totalPages: Math.max(1, Math.ceil(total / limit)),
      services: distinctServices.filter(Boolean).sort(),
    });
  } catch (err) {
    console.error('Admin inquiries GET error:', err);
    return NextResponse.json({ error: 'Failed to fetch inquiries.' }, { status: 500 });
  }
}
