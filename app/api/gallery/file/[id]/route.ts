import { getGalleryItems } from '@/lib/db';

// Serves a gallery photo by its id.
//  - No ?w: the full photo, for photos saved inside the database (as a data: link).
//  - ?w=640 (or another width up to 1600): a small preview of any gallery photo, for the grid and
//    the home page. Each upload has its own id and never changes, so browsers and Vercel's cache
//    keep the result for a long time and the resize runs about once per photo.
const CACHE = 'public, max-age=31536000, s-maxage=31536000, immutable';

async function original(url: string, requestUrl: string): Promise<{ body: Buffer; type: string } | null> {
  const data = url.match(/^data:([^;,]+)?(;base64)?,([\s\S]*)$/);
  if (data) {
    const [, type = 'application/octet-stream', isBase64, raw] = data;
    return { body: isBase64 ? Buffer.from(raw, 'base64') : Buffer.from(decodeURIComponent(raw)), type };
  }
  // a normal link (a file on this site or on a storage service): only ever one saved in the gallery
  const res = await fetch(new URL(url, requestUrl), { cache: 'no-store' }).catch(() => null);
  if (!res || !res.ok) return null;
  return { body: Buffer.from(await res.arrayBuffer()), type: res.headers.get('content-type') || 'image/jpeg' };
}

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const item = (await getGalleryItems()).find((it) => it.id === id);
  if (!item || item.type === 'video') return new Response('Not found', { status: 404 });

  const w = Number(new URL(request.url).searchParams.get('w'));
  const width = Number.isFinite(w) && w > 0 ? Math.min(1600, Math.max(160, Math.round(w))) : 0;
  if (!width && !item.url.startsWith('data:')) return new Response('Not found', { status: 404 });

  const file = await original(item.url, request.url);
  if (!file) return new Response('Not found', { status: 404 });

  if (width) {
    try {
      const sharp = (await import('sharp')).default;
      const small = await sharp(file.body).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 72 }).toBuffer();
      return new Response(new Uint8Array(small), { headers: { 'Content-Type': 'image/webp', 'Content-Length': String(small.length), 'Cache-Control': CACHE } });
    } catch {
      // not something sharp can read: fall back to the original file
    }
  }
  return new Response(new Uint8Array(file.body), { headers: { 'Content-Type': file.type, 'Content-Length': String(file.body.length), 'Cache-Control': CACHE } });
}
