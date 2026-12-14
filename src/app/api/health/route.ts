import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { isDatabaseConfigured } from '@/lib/env';

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { ok: false, database: 'unconfigured', message: 'MONGODB_URI is not set.' },
      { status: 503 }
    );
  }

  try {
    await connectDB();
    return NextResponse.json({ ok: true, database: 'connected' });
  } catch (err) {
    console.error('Healthcheck DB failure:', err);
    return NextResponse.json(
      { ok: false, database: 'error', message: 'Unable to reach MongoDB.' },
      { status: 503 }
    );
  }
}
