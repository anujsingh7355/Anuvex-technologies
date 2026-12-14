import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { connectDB, DatabaseNotConfiguredError } from '@/lib/db';
import { AdminUser } from '@/models/AdminUser';
import { adminResetPasswordSchema } from '@/lib/validations';
import { hashPassword, hashResetToken } from '@/lib/auth';
import { getAdminRecoveryKey } from '@/lib/env';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { logAdminActivity } from '@/lib/activity';

function timingSafeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request.headers);
    const rate = checkRateLimit(`reset-pw:${ip}`, 8, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: `Too many reset attempts. Try again in ${rate.retryAfterSeconds}s.` },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = adminResetPasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Validation failed.' },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const submittedToken = parsed.data.token;

    await connectDB();
    const admin = await AdminUser.findOne({ email });
    if (!admin) {
      return NextResponse.json({ error: 'Invalid email or recovery token.' }, { status: 400 });
    }

    let tokenValid = false;

    // 1) Check time-limited SMTP email reset token
    if (
      admin.passwordResetTokenHash &&
      admin.passwordResetExpires &&
      admin.passwordResetExpires.getTime() > Date.now()
    ) {
      const candidateHash = hashResetToken(submittedToken);
      if (timingSafeEqualString(candidateHash, admin.passwordResetTokenHash)) {
        tokenValid = true;
      }
    }

    // 2) Alternatively verify server-side ADMIN_RECOVERY_KEY
    if (!tokenValid) {
      const envRecoveryKey = getAdminRecoveryKey();
      if (envRecoveryKey && timingSafeEqualString(submittedToken, envRecoveryKey)) {
        tokenValid = true;
      }
    }

    if (!tokenValid) {
      return NextResponse.json(
        { error: 'Recovery token or key is invalid or expired.' },
        { status: 400 }
      );
    }

    admin.passwordHash = await hashPassword(parsed.data.newPassword);
    admin.failedLoginAttempts = 0;
    admin.lockUntil = null;
    admin.passwordResetTokenHash = null;
    admin.passwordResetExpires = null;
    await admin.save();

    await logAdminActivity({
      action: 'ADMIN_PASSWORD_RESET',
      actorEmail: admin.email,
      targetType: 'Auth',
      details: 'Admin password was reset via recovery workflow.',
      ipAddress: ip,
    });

    return NextResponse.json({
      message: 'Password has been reset successfully. You can now log in.',
    });
  } catch (err) {
    if (err instanceof DatabaseNotConfiguredError) {
      return NextResponse.json({ error: 'Database is not configured.' }, { status: 503 });
    }
    console.error('Reset password error:', err);
    return NextResponse.json({ error: 'Failed to reset password.' }, { status: 500 });
  }
}
