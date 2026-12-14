import { NextRequest, NextResponse } from 'next/server';
import { hashPassword, requireAdminApi, verifyPassword } from '@/lib/auth';
import { adminChangePasswordSchema } from '@/lib/validations';
import { logAdminActivity } from '@/lib/activity';
import { getClientIp } from '@/lib/rate-limit';
import { findAdminByIdRepo, updateAdminUserRepo } from '@/lib/repo';

export async function POST(request: NextRequest) {
  const auth = await requireAdminApi();
  if (!auth.authorized) return auth.response;

  try {
    const body = await request.json().catch(() => null);
    const parsed = adminChangePasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Validation failed.' },
        { status: 400 }
      );
    }

    const admin = await findAdminByIdRepo(auth.session.sub);
    if (!admin) {
      return NextResponse.json({ error: 'Admin account not found.' }, { status: 404 });
    }

    const matches = await verifyPassword(parsed.data.currentPassword, admin.passwordHash);
    if (!matches) {
      return NextResponse.json({ error: 'Current password is incorrect.' }, { status: 400 });
    }

    const nextHash = await hashPassword(parsed.data.newPassword);
    await updateAdminUserRepo(admin._id, { passwordHash: nextHash });

    await logAdminActivity({
      action: 'ADMIN_PASSWORD_CHANGED',
      actorEmail: admin.email,
      targetType: 'Auth',
      details: 'Administrator updated account password.',
      ipAddress: getClientIp(request.headers),
    });

    return NextResponse.json({ message: 'Password updated successfully.' });
  } catch (err) {
    console.error('Password change error:', err);
    return NextResponse.json({ error: 'Failed to update password.' }, { status: 500 });
  }
}
