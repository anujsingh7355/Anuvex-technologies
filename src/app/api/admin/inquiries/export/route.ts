import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { requireAdminApi } from '@/lib/auth';
import { Inquiry, INQUIRY_STATUSES } from '@/models/Inquiry';
import { logAdminActivity } from '@/lib/activity';
import { getClientIp } from '@/lib/rate-limit';

function escapeCsvCell(value: unknown): string {
  const str = String(value ?? '');
  // Guard against CSV formula injection in spreadsheet software
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function GET(request: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const idsParam = request.nextUrl.searchParams.get('ids')?.trim() || '';
    const status = request.nextUrl.searchParams.get('status')?.trim() || '';
    const service = request.nextUrl.searchParams.get('service')?.trim() || '';

    const query: Record<string, unknown> = {};

    if (idsParam) {
      const validIds = idsParam
        .split(',')
        .map((id) => id.trim())
        .filter((id) => mongoose.Types.ObjectId.isValid(id));
      if (validIds.length > 0) {
        query._id = { $in: validIds };
      }
    } else {
      if (status && status !== 'All' && (INQUIRY_STATUSES as readonly string[]).includes(status)) {
        query.status = status;
      }
      if (service && service !== 'All') {
        query.service = service;
      }
    }

    const inquiries = await Inquiry.find(query).sort({ createdAt: -1 }).lean();

    const headers = [
      'Inquiry ID',
      'Name',
      'Email',
      'Phone',
      'Service',
      'Budget Range',
      'Deadline',
      'Status',
      'Source',
      'Description',
      'Notes Count',
      'Submitted At',
    ];

    const rows = inquiries.map((item) =>
      [
        item.inquiryId,
        item.name,
        item.email,
        item.phone || '',
        item.service,
        item.budgetRange,
        item.deadline || '',
        item.status,
        item.source,
        item.description,
        item.internalNotes?.length || 0,
        new Date(item.createdAt).toISOString(),
      ]
        .map(escapeCsvCell)
        .join(',')
    );

    const csv = [headers.map(escapeCsvCell).join(','), ...rows].join('\r\n');

    await logAdminActivity({
      action: 'INQUIRIES_EXPORTED',
      actorEmail: auth.session.email,
      targetType: 'Inquiry',
      details: `Exported ${inquiries.length} inquiry record(s) to CSV.`,
      ipAddress: getClientIp(request.headers),
    });

    return new NextResponse(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="anuvex-inquiries-${new Date()
          .toISOString()
          .slice(0, 10)}.csv"`,
      },
    });
  } catch (err) {
    console.error('Inquiry export error:', err);
    return NextResponse.json({ error: 'Failed to export inquiries.' }, { status: 500 });
  }
}
