import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { isDatabaseConfigured } from '@/lib/env';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!isDatabaseConfigured()) {
    const raw = process.env.MONGODB_URI?.trim() || '';
    const scheme = raw.includes('://') ? raw.split('://')[0] : raw ? 'no-scheme' : 'empty';
    return NextResponse.json(
      {
        ok: false,
        database: 'unconfigured',
        scheme,
        message:
          'MONGODB_URI is missing or does not start with mongodb:// or mongodb+srv://.',
      },
      { status: 503 }
    );
  }

  try {
    await connectDB();
    return NextResponse.json({ ok: true, database: 'connected' });
  } catch (err) {
    console.error('Healthcheck DB failure:', err);
    const rawReason = err instanceof Error ? err.message : 'Unable to reach MongoDB.';
    const safeReason = rawReason.replace(/mongodb(\+srv)?:\/\/[^@\s]+@/gi, 'mongodb://***@');
    return NextResponse.json(
      { ok: false, database: 'error', message: safeReason },
      { status: 503 }
    );
  }
}
