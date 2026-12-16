// ./src/lib/rateLimit.ts
import { NextResponse } from 'next/server';

interface Bucket {
  count: number;
  resetAt: number;
}

const buckets = new Map<string, Bucket>();
const MAX_BUCKETS = 5000;

export function getClientIp(req: Request): string {
  const forwarded = req.headers.get('x-forwarded-for');
  if (forwarded) {
    const first = forwarded.split(',')[0]?.trim();
    if (first) return first;
  }
  return req.headers.get('x-real-ip')?.trim() || 'unknown';
}

/**
 * Sliding-window in-memory rate limiter for Next.js API routes.
 * Returns a 429 NextResponse if limit is exceeded, or null if allowed.
 */
export function checkRateLimit(
  req: Request,
  routeKey: string,
  limit: number,
  windowMs: number
): NextResponse | null {
  const now = Date.now();
  if (buckets.size > MAX_BUCKETS) {
    for (const [k, v] of buckets.entries()) {
      if (v.resetAt <= now) buckets.delete(k);
    }
  }

  const key = `${routeKey}:${getClientIp(req)}`;
  const existing = buckets.get(key);

  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return null;
  }

  if (existing.count >= limit) {
    const retryAfterSec = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
    return NextResponse.json(
      {
        ok: false,
        message: 'Demasiados intentos en poco tiempo. Esperá unos segundos y volvé a probar.',
      },
      {
        status: 429,
        headers: { 'Retry-After': String(retryAfterSec) },
      }
    );
  }

  existing.count += 1;
  return null;
}

/**
 * Defense-in-depth Origin check for state-changing requests (POST/PATCH/DELETE).
 */
export function verifySameOrigin(req: Request): NextResponse | null {
  const origin = req.headers.get('origin');
  if (!origin) return null; // Non-browser clients or same-origin without Origin header

  const host = req.headers.get('x-forwarded-host') || req.headers.get('host');
  if (!host) return null;

  try {
    const parsedOrigin = new URL(origin);
    if (parsedOrigin.host !== host) {
      return NextResponse.json(
        { ok: false, message: 'Solicitud rechazada por validación de origen.' },
        { status: 403 }
      );
    }
  } catch {
    return NextResponse.json(
      { ok: false, message: 'Encabezado Origin inválido.' },
      { status: 403 }
    );
  }

  return null;
}

/**
 * Validates binary magic bytes for uploaded images (JPEG, PNG, WEBP, AVIF).
 */
export function hasValidImageMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 12) return false;

  if (mimeType === 'image/jpeg' || mimeType === 'image/jpg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }

  if (mimeType === 'image/png') {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47 &&
      buffer[4] === 0x0d &&
      buffer[5] === 0x0a &&
      buffer[6] === 0x1a &&
      buffer[7] === 0x0a
    );
  }

  if (mimeType === 'image/webp') {
    return (
      buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    );
  }

  if (mimeType === 'image/avif') {
    const box = buffer.subarray(4, 12).toString('ascii');
    return box.startsWith('ftypavif') || box.startsWith('ftypavis') || box.startsWith('ftypmif1');
  }

  return false;
}
