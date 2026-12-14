import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import nodemailer from 'nodemailer';
import { z } from 'zod';
import { connectDB, DatabaseNotConfiguredError } from '@/lib/db';
import { AdminUser } from '@/models/AdminUser';
import { hashResetToken } from '@/lib/auth';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import { getSiteUrl } from '@/lib/env';
import { logAdminActivity } from '@/lib/activity';

const forgotSchema = z.object({
  email: z.string().trim().email('Valid admin email is required.'),
});

export async function POST(request: NextRequest) {
  try {
    const ip = getClientIp(request.headers);
    const rate = checkRateLimit(`forgot-pw:${ip}`, 5, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: `Too many recovery requests. Try again in ${rate.retryAfterSeconds}s.` },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = forgotSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Please provide a valid email address.' }, { status: 400 });
    }

    const email = parsed.data.email.toLowerCase();
    await connectDB();

    const admin = await AdminUser.findOne({ email });
    const smtpConfigured = Boolean(
      process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS
    );

    if (admin && smtpConfigured) {
      const rawToken = crypto.randomBytes(32).toString('hex');
      admin.passwordResetTokenHash = hashResetToken(rawToken);
      admin.passwordResetExpires = new Date(Date.now() + 30 * 60 * 1000); // 30 minutes
      await admin.save();

      const resetUrl = `${getSiteUrl()}/admin/reset-password?email=${encodeURIComponent(
        admin.email
      )}&token=${rawToken}`;

      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: Number(process.env.SMTP_PORT || 587) === 465,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

      await transporter.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: admin.email,
        subject: 'Anuvex Technologies — Admin Password Reset',
        text: `Reset your admin password using this link (valid for 30 minutes): ${resetUrl}`,
        html: `<p>A password reset was requested for your Anuvex Technologies admin panel.</p>
               <p><a href="${resetUrl}">Click here to reset your password</a> (valid for 30 minutes).</p>
               <p>If you did not request this, you can safely ignore this email.</p>`,
      });

      await logAdminActivity({
        action: 'ADMIN_RESET_EMAIL_SENT',
        actorEmail: admin.email,
        targetType: 'Auth',
        details: 'Password reset link emailed via SMTP.',
        ipAddress: ip,
      });
    }

    return NextResponse.json({
      smtpConfigured,
      message: smtpConfigured
        ? 'If that admin email exists, a time-limited password reset link has been sent.'
        : 'SMTP email delivery is not configured. Use your server ADMIN_RECOVERY_KEY on the Reset Password page, or run "npm run reset-admin" in the server environment.',
    });
  } catch (err) {
    if (err instanceof DatabaseNotConfiguredError) {
      return NextResponse.json({ error: 'Database is not configured.' }, { status: 503 });
    }
    console.error('Forgot password error:', err);
    return NextResponse.json({ error: 'Unable to process recovery request.' }, { status: 500 });
  }
}
