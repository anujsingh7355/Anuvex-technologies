import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { getDatabaseBackend } from '@/lib/env';
import { ensurePgSchema, getPgPool } from '@/lib/pg';

export const dynamic = 'force-dynamic';

export async function GET() {
  const backend = getDatabaseBackend();
  if (!backend) {
    return NextResponse.json(
      {
        ok: false,
        database: 'unconfigured',
        message: 'Set MONGODB_URI or DATABASE_URL to connect your database.',
      },
      { status: 503 }
    );
  }

  try {
    if (backend === 'mongodb') {
      await connectDB();
      return NextResponse.json({ ok: true, database: 'connected', provider: 'mongodb' });
    }

    await ensurePgSchema();
    await getPgPool().query('SELECT 1');
    return NextResponse.json({ ok: true, database: 'connected', provider: 'postgresql' });
  } catch (err) {
    console.error('Healthcheck DB failure:', err);
    const rawReason = err instanceof Error ? err.message : 'Unable to reach database.';
    const safeReason = rawReason.replace(/(mongodb(\+srv)?|postgres(ql)?):\/\/[^@\s]+@/gi, '$1://***@');
    return NextResponse.json(
      { ok: false, database: 'error', provider: backend, message: safeReason },
      { status: 503 }
    );
  }
}
