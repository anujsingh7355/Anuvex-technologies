import bcrypt from 'bcryptjs';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import crypto from 'crypto';
import {
  getConfiguredAdminEmail,
  getInitialAdminPassword,
} from './env';
import {
  ADMIN_COOKIE_NAME,
  AdminSessionPayload,
  SESSION_DURATION_SECONDS,
  signAdminToken,
  verifyAdminToken,
} from './session-token';
import {
  AdminUserRecord,
  countAdminUsersRepo,
  createAdminUserRepo,
  findAdminByEmailRepo,
  findAdminByIdRepo,
} from './repo';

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

export async function ensureInitialAdmin(): Promise<AdminUserRecord | null> {
  const existingCount = await countAdminUsersRepo();
  if (existingCount > 0) {
    return findAdminByEmailRepo(getConfiguredAdminEmail());
  }

  const initialPassword = getInitialAdminPassword();
  if (!initialPassword) {
    return null;
  }

  const email = getConfiguredAdminEmail();
  const passwordHash = await hashPassword(initialPassword);

  return createAdminUserRepo({
    email,
    name: 'Anuj Singh',
    role: 'super_admin',
    passwordHash,
  });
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
    const admin = await findAdminByIdRepo(session.sub);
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
        sub: admin._id,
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
