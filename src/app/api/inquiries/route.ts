import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { connectDB, DatabaseNotConfiguredError } from '@/lib/db';
import { Inquiry } from '@/models/Inquiry';
import { inquiryFormSchema } from '@/lib/validations';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { createSubmissionFingerprint, generateInquiryId } from '@/lib/utils';

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request.headers);
    const rate = checkRateLimit(`inquiry:${ip}`, 8, 10 * 60 * 1000); // 8 submissions per 10 min per IP
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many requests. Please wait ${rate.retryAfterSeconds} seconds before submitting again.`,
        },
        {
          status: 429,
          headers: { 'Retry-After': String(rate.retryAfterSeconds) },
        }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
    }

    // Spam honeypot check
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      return NextResponse.json({ error: 'Submission rejected by spam filter.' }, { status: 400 });
    }

    // Basic bot timing check (forms submitted faster than 1.2s after mount)
    if (
      typeof body.formRenderedAt === 'number' &&
      Date.now() - body.formRenderedAt < 1200
    ) {
      return NextResponse.json(
        { error: 'Submission was too fast. Please review your details and try again.' },
        { status: 400 }
      );
    }

    const parsed = inquiryFormSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        {
          error: firstIssue?.message || 'Validation failed. Please check your form inputs.',
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;
    await connectDB();

    const fingerprint = createSubmissionFingerprint(data.email, data.service, data.description);
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);

    const duplicate = await Inquiry.findOne({
      submissionFingerprint: fingerprint,
      createdAt: { $gte: fiveMinutesAgo },
    })
      .select('inquiryId')
      .lean();

    if (duplicate) {
      return NextResponse.json(
        {
          error: `A similar inquiry (${duplicate.inquiryId}) was already received recently. We will get back to you shortly.`,
        },
        { status: 409 }
      );
    }

    const ipHash = crypto.createHash('sha256').update(ip).digest('hex').slice(0, 16);
    const inquiryId = generateInquiryId();

    const created = await Inquiry.create({
      inquiryId,
      name: data.name,
      email: data.email.toLowerCase(),
      phone: data.phone || undefined,
      service: data.service,
      budgetRange: data.budgetRange,
      description: data.description,
      deadline: data.deadline || undefined,
      source: data.source || 'contact',
      status: 'New',
      submissionFingerprint: fingerprint,
      ipHash,
    });

    return NextResponse.json(
      {
        message: 'Your inquiry has been received. We will respond within 1 business day.',
        inquiryId: created.inquiryId,
        createdAt: created.createdAt,
      },
      { status: 201 }
    );
  } catch (err) {
    if (err instanceof DatabaseNotConfiguredError) {
      return NextResponse.json(
        {
          error:
            'The inquiry database is not yet configured. Please contact us directly via email.',
        },
        { status: 503 }
      );
    }
    console.error('Inquiry submission error:', err);
    return NextResponse.json(
      { error: 'Unable to submit your inquiry right now. Please try again shortly.' },
      { status: 500 }
    );
  }
}
