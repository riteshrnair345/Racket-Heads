import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_TTL_SECONDS,
  createAdminSessionToken,
  getServerAdminPin,
  isAdminAuthenticated,
  verifyAdminPin,
} from '@/lib/admin-auth';
import { kv } from '@/lib/db';

const MAX_FAILED_ATTEMPTS = 10;
const LOCKOUT_WINDOW_SECONDS = 15 * 60; // 15 minutes

function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }
  return request.headers.get('x-real-ip') || 'unknown';
}

export async function GET() {
  const authenticated = await isAdminAuthenticated();
  return NextResponse.json({ authenticated });
}

export async function POST(request: Request) {
  try {
    if (!getServerAdminPin()) {
      return NextResponse.json(
        { success: false, error: 'Admin PIN is not configured on the server.' },
        { status: 500 }
      );
    }

    const ip = getClientIp(request);
    const rateLimitKey = `rhk:admin_login_fail:${ip}`;

    try {
      const attempts = Number((await kv.get(rateLimitKey)) || 0);
      if (attempts >= MAX_FAILED_ATTEMPTS) {
        return NextResponse.json(
          { success: false, error: 'Too many failed attempts. Please wait 15 minutes and try again.' },
          { status: 429 }
        );
      }
    } catch {
      // Do not block login if Redis rate-limit check encounters a transient error
    }

    const body = await request.json().catch(() => ({}));
    const pin = typeof body?.pin === 'string' ? body.pin : '';

    if (!verifyAdminPin(pin)) {
      try {
        const current = await kv.incr(rateLimitKey);
        if (current === 1) {
          await kv.expire(rateLimitKey, LOCKOUT_WINDOW_SECONDS);
        }
      } catch {
        // Ignore Redis rate-limit write errors
      }
      // Small delay to mitigate brute-force timing/throughput
      await new Promise((resolve) => setTimeout(resolve, 250));
      return NextResponse.json({ success: false, error: 'Invalid PIN' }, { status: 401 });
    }

    try {
      await kv.del(rateLimitKey);
    } catch {
      // Ignore cleanup errors
    }

    const sessionToken = createAdminSessionToken();
    if (!sessionToken) {
      return NextResponse.json(
        { success: false, error: 'Unable to create admin session.' },
        { status: 500 }
      );
    }

    const cookieStore = await cookies();
    cookieStore.set(ADMIN_SESSION_COOKIE, sessionToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: ADMIN_SESSION_TTL_SECONDS,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Admin auth error:', error);
    return NextResponse.json({ success: false, error: 'Authentication failed' }, { status: 500 });
  }
}

export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.delete(ADMIN_SESSION_COOKIE);
  return NextResponse.json({ success: true });
}
