import { NextRequest, NextResponse } from 'next/server';
import { DatabaseNotConfiguredError } from '@/lib/db';
import { adminLoginSchema } from '@/lib/validations';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import {
  ensureInitialAdmin,
  setAdminSessionCookie,
  signAdminToken,
  verifyPassword,
} from '@/lib/auth';
import { logAdminActivity } from '@/lib/activity';
import { isAuthSecretConfigured } from '@/lib/env';
import { findAdminByEmailRepo, updateAdminUserRepo } from '@/lib/repo';

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000;

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request.headers);
    const rate = checkRateLimit(`admin-login:${ip}`, 10, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        {
          error: `Too many login attempts. Please wait ${rate.retryAfterSeconds} seconds before trying again.`,
        },
        { status: 429, headers: { 'Retry-After': String(rate.retryAfterSeconds) } }
      );
    }

    if (process.env.NODE_ENV === 'production' && !isAuthSecretConfigured()) {
      return NextResponse.json(
        { error: 'Server authentication secret (AUTH_SECRET) is not configured.' },
        { status: 503 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = adminLoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid credentials format.' },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const password = parsed.data.password;

    await ensureInitialAdmin();

    const admin = await findAdminByEmailRepo(email);
    if (!admin) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    if (admin.lockUntil && admin.lockUntil.getTime() > Date.now()) {
      const minutesLeft = Math.ceil((admin.lockUntil.getTime() - Date.now()) / 60000);
      return NextResponse.json(
        {
          error: `Account temporarily locked due to repeated failed attempts. Try again in ${minutesLeft} minute(s).`,
        },
        { status: 423 }
      );
    }

    const passwordValid = await verifyPassword(password, admin.passwordHash);
    if (!passwordValid) {
      const nextAttempts = (admin.failedLoginAttempts || 0) + 1;
      await updateAdminUserRepo(admin._id, {
        failedLoginAttempts: nextAttempts,
        lockUntil:
          nextAttempts >= MAX_FAILED_ATTEMPTS ? new Date(Date.now() + LOCK_DURATION_MS) : null,
      });

      await logAdminActivity({
        action: 'ADMIN_LOGIN_FAILED',
        actorEmail: email,
        targetType: 'Auth',
        details: `Failed login attempt (${nextAttempts}/${MAX_FAILED_ATTEMPTS}).`,
        ipAddress: ip,
      });

      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    await updateAdminUserRepo(admin._id, {
      failedLoginAttempts: 0,
      lockUntil: null,
      lastLoginAt: new Date(),
    });

    const token = await signAdminToken({
      sub: admin._id,
      email: admin.email,
      name: admin.name,
      role: admin.role,
    });

    await logAdminActivity({
      action: 'ADMIN_LOGIN_SUCCESS',
      actorEmail: admin.email,
      targetType: 'Auth',
      details: 'Administrator signed in successfully.',
      ipAddress: ip,
    });

    const response = NextResponse.json({
      message: 'Logged in successfully.',
      admin: {
        email: admin.email,
        name: admin.name,
        role: admin.role,
      },
    });

    setAdminSessionCookie(response, token);
    return response;
  } catch (err) {
    if (err instanceof DatabaseNotConfiguredError) {
      return NextResponse.json(
        { error: 'Database is not configured. Set MONGODB_URI or DATABASE_URL to enable admin login.' },
        { status: 503 }
      );
    }
    console.error('Admin login error:', err);
    return NextResponse.json(
      { error: 'Unable to sign in right now. Please check server configuration.' },
      { status: 500 }
    );
  }
}
