import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { connectDB } from './db';
import {
  getConfiguredAdminEmail,
  getInitialAdminPassword,
} from './env';
import { AdminUser, IAdminUser } from '@/models/AdminUser';
import {
  ADMIN_COOKIE_NAME,
  AdminSessionPayload,
  SESSION_DURATION_SECONDS,
  signAdminToken,
  verifyAdminToken,
} from './session-token';

export { ADMIN_COOKIE_NAME, signAdminToken, verifyAdminToken };
export type { AdminSessionPayload };

export async function hashPassword(plainPassword: string): Promise<string> {
  return bcrypt.hash(plainPassword, 12);
}

export async function verifyPassword(plainPassword: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plainPassword, hash);
}

export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyAdminToken(token);
}

export function setAdminSessionCookie(response: NextResponse, token: string): void {
  response.cookies.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_DURATION_SECONDS,
  });
}

export function clearAdminSessionCookie(response: NextResponse): void {
  response.cookies.set(ADMIN_COOKIE_NAME, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });
}

/**
 * Ensures the initial admin account exists if zero admin users exist in MongoDB
 * and ADMIN_INITIAL_PASSWORD is configured in server environment variables.
 * Never hardcodes plaintext credentials.
 */
export async function ensureInitialAdmin(): Promise<IAdminUser | null> {
  await connectDB();
  const existingCount = await AdminUser.countDocuments();
  if (existingCount > 0) {
    return AdminUser.findOne({ email: getConfiguredAdminEmail() });
  }

  const initialPassword = getInitialAdminPassword();
  if (!initialPassword) {
    return null;
  }

  const email = getConfiguredAdminEmail();
  const passwordHash = await hashPassword(initialPassword);

  const created = await AdminUser.create({
    email,
    name: 'Anuj Singh',
    role: 'super_admin',
    passwordHash,
  });

  return created;
}

export async function requireAdminApi(): Promise<
  | { authorized: true; session: AdminSessionPayload }
  | { authorized: false; response: NextResponse }
> {
  const session = await getAdminSession();
  if (!session) {
    return {
      authorized: false,
      response: NextResponse.json(
        { error: 'Authentication required. Please log in as administrator.' },
        { status: 401 }
      ),
    };
  }

  try {
    await connectDB();
    const admin = await AdminUser.findById(session.sub).select('email role name');
    if (!admin) {
      return {
        authorized: false,
        response: NextResponse.json(
          { error: 'Admin account no longer exists or session is invalid.' },
          { status: 401 }
        ),
      };
    }
    return {
      authorized: true,
      session: {
        sub: admin._id.toString(),
        email: admin.email,
        name: admin.name,
        role: admin.role,
      },
    };
  } catch (err) {
    console.error('Admin auth verification failed:', err);
    return {
      authorized: false,
      response: NextResponse.json(
        { error: 'Service unavailable while verifying admin session.' },
        { status: 503 }
      ),
    };
  }
}

export function hashResetToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}
