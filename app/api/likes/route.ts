import { NextResponse } from 'next/server';
import { kv } from '@/lib/db';

export const dynamic = 'force-dynamic';

// Shared like counts for gallery items (used by the new public gallery).
// GET  /api/likes?ids=gal_1,gal_2      -> { "gal-1": 12, "gal-2": 4 }
// POST /api/likes { id, action: "like" | "unlike" } -> { id, count }
const VALID = /^[a-z0-9-]{1,40}$/;
const KEY = (id: string) => `rhk:likes:${id}`;

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const ids = (searchParams.get('ids') || '').split(',').map((s) => s.trim()).filter((s) => VALID.test(s)).slice(0, 200);
    if (!ids.length) return NextResponse.json({});
    const vals = await kv.mget(...ids.map(KEY));
    const out: Record<string, number> = {};
    ids.forEach((id, i) => { out[id] = Math.max(0, parseInt(vals[i] || '0', 10) || 0); });
    return NextResponse.json(out, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'Could not load likes' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const id = String(body?.id || '');
    if (!VALID.test(id)) return NextResponse.json({ error: 'Bad id' }, { status: 400 });
    let count = body?.action === 'unlike' ? await kv.decr(KEY(id)) : await kv.incr(KEY(id));
    if (count < 0) { await kv.set(KEY(id), '0'); count = 0; }
    return NextResponse.json({ id, count }, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return NextResponse.json({ error: 'Could not save like' }, { status: 500 });
  }
}
