import crypto from 'crypto';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export const ADMIN_SESSION_COOKIE = 'rhk_admin_session';
export const ADMIN_SESSION_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days

/**
 * Resolves the admin PIN strictly on the server.
 * Prefers ADMIN_PIN (server-only). Supports NEXT_PUBLIC_ADMIN_PIN on the server
 * solely as a migration bridge if the deployment environment variable has not
 * been renamed yet. Never falls back to a hardcoded default like "0000".
 */
export function getServerAdminPin(): string | null {
  const pin = process.env.ADMIN_PIN || process.env.NEXT_PUBLIC_ADMIN_PIN;
  return pin && pin.trim().length > 0 ? pin.trim() : null;
}

function getSessionSecret(): string | null {
  if (process.env.ADMIN_SESSION_SECRET?.trim()) {
    return process.env.ADMIN_SESSION_SECRET.trim();
  }
  const pin = getServerAdminPin();
  if (!pin) return null;
  const serverSalt =
    process.env.RAZORPAY_KEY_SECRET ||
    process.env.KV_REDIS_URL ||
    process.env.BLOB_READ_WRITE_TOKEN ||
    'rhk-server-session';
  return crypto.createHash('sha256').update(`rhk-admin:${pin}:${serverSalt}`).digest('hex');
}

function constantTimeEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

/**
 * Verifies a candidate PIN against the server-side configured PIN in constant time.
 */
export function verifyAdminPin(candidatePin: string): boolean {
  const expectedPin = getServerAdminPin();
  if (!expectedPin || typeof candidatePin !== 'string') {
    return false;
  }
  return constantTimeEqual(candidatePin.trim(), expectedPin);
}

/**
 * Creates a signed, expiring session token for the admin cookie.
 */
export function createAdminSessionToken(): string | null {
  const secret = getSessionSecret();
  if (!secret) return null;

  const now = Date.now();
  const payload = {
    role: 'admin',
    iat: now,
    exp: now + ADMIN_SESSION_TTL_SECONDS * 1000,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', secret)
    .update(payloadB64)
    .digest('base64url');

  return `${payloadB64}.${signature}`;
}

/**
 * Verifies a signed admin session token's HMAC signature and expiration.
 */
export function verifyAdminSessionToken(token: string | undefined): boolean {
  if (!token || typeof token !== 'string') return false;
  const secret = getSessionSecret();
  if (!secret) return false;

  const parts = token.split('.');
  if (parts.length !== 2) return false;

  const [payloadB64, providedSig] = parts;
  if (!payloadB64 || !providedSig) return false;

  const expectedSig = crypto
    .createHmac('sha256', secret)
    .update(payloadB64)
    .digest('base64url');

  if (!constantTimeEqual(providedSig, expectedSig)) {
    return false;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    return (
      parsed &&
      parsed.role === 'admin' &&
      typeof parsed.exp === 'number' &&
      parsed.exp > Date.now()
    );
  } catch {
    return false;
  }
}

/**
 * Checks whether the current incoming request holds a valid signed HttpOnly admin session cookie.
 */
export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  return verifyAdminSessionToken(token);
}

/**
 * Guard helper for admin Route Handlers.
 * Returns a 401 NextResponse if not authenticated, or null when authorized.
 */
export async function requireAdmin(): Promise<NextResponse | null> {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
  }
  return null;
}
