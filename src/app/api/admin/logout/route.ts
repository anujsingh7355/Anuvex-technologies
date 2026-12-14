import { NextRequest, NextResponse } from 'next/server';
import { clearAdminSessionCookie, getAdminSession } from '@/lib/auth';
import { logAdminActivity } from '@/lib/activity';
import { getClientIp } from '@/lib/rate-limit';

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (session) {
    await logAdminActivity({
      action: 'ADMIN_LOGOUT',
      actorEmail: session.email,
      targetType: 'Auth',
      details: 'Administrator signed out.',
      ipAddress: getClientIp(request.headers),
    });
  }

  const response = NextResponse.json({ message: 'Logged out successfully.' });
  clearAdminSessionCookie(response);
  return response;
}
