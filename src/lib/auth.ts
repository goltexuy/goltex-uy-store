// ./src/lib/auth.ts
import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { User, UserRole } from '@prisma/client';
import { prisma } from './prisma';

const SESSION_COOKIE_NAME = 'goltex_session';
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7;

function getAuthSecret(): string {
  const secret = process.env.AUTH_SECRET || process.env.ENCRYPTION_KEY;
  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('AUTH_SECRET o ENCRYPTION_KEY debe estar configurado en producción.');
    }
    return 'goltex-dev-fallback-secret-change-in-env';
  }
  return secret;
}

function getEncryptionPepper(): string {
  return process.env.ENCRYPTION_KEY || process.env.AUTH_SECRET || '';
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function setSessionCookie(res: NextResponse, token: string): void {
  res.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

export function getGoogleOAuthConfig() {
  const clientId = process.env.AUTH_GOOGLE_ID || '';
  const clientSecret = process.env.AUTH_GOOGLE_SECRET || '';
  return {
    enabled: Boolean(clientId && clientSecret),
    clientId,
    clientSecret,
  };
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto
    .scryptSync(`${password}:${getEncryptionPepper()}`, salt, 64)
    .toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const expected = Buffer.from(keyHex, 'hex');
  const actual = crypto.scryptSync(`${password}:${getEncryptionPepper()}`, salt, 64);
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

export interface AuthUserDto {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  phone: string;
  documentId?: string;
  department: string;
  locality: string;
  streetAddress: string;
  postalCode: string;
  createdAt: string;
}

export function toAuthUserDto(user: User): AuthUserDto {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role === 'ADMIN' ? 'admin' : 'user',
    phone: user.phone,
    documentId: user.documentId ?? undefined,
    department: user.department,
    locality: user.locality,
    streetAddress: user.streetAddress,
    postalCode: user.postalCode,
    createdAt: user.createdAt.toLocaleDateString('es-UY'),
  };
}

export function signSessionToken(user: AuthUserDto): string {
  const payload = Buffer.from(
    JSON.stringify({
      sub: user.id,
      email: user.email,
      role: user.role,
      exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
    })
  ).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getAuthSecret())
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string): { sub: string; email: string; role: string } | null {
  if (!token || !token.includes('.')) return null;
  const [payload, sig] = token.split('.');
  if (!payload || !sig) return null;
  const expectedSig = crypto
    .createHmac('sha256', getAuthSecret())
    .update(payload)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      sub: string;
      email: string;
      role: string;
      exp: number;
    };
    if (!parsed.sub || Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function getSessionUserId(): Promise<string | null> {
  try {
    const cookieStore = await cookies();
    const raw = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!raw) return null;
    const parsed = verifySessionToken(raw);
    return parsed?.sub ?? null;
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<User | null> {
  const userId = await getSessionUserId();
  if (!userId) return null;
  try {
    return await prisma.user.findUnique({ where: { id: userId } });
  } catch {
    return null;
  }
}

export async function requireAdminUser(): Promise<NextResponse | null> {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { ok: false, message: 'Sesión no iniciada. Ingresá como administrador.' },
      { status: 401 }
    );
  }
  if (user.role !== UserRole.ADMIN) {
    return NextResponse.json(
      { ok: false, message: 'Acceso denegado. Se requieren permisos de administrador.' },
      { status: 403 }
    );
  }
  return null;
}

export { SESSION_COOKIE_NAME };
