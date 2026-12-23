import { getGalleryItems } from '@/lib/db';

// Serves a gallery photo that was saved inside the database (as a data: link) as a normal picture,
// so browsers load it on its own and keep it in their cache. Each upload has its own id and never
// changes, so it can be cached for a long time.
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const item = (await getGalleryItems()).find((it) => it.id === id);
  const match = item?.url.match(/^data:([^;,]+)?(;base64)?,([\s\S]*)$/);
  if (!match) return new Response('Not found', { status: 404 });

  const [, type = 'application/octet-stream', isBase64, data] = match;
  const body = isBase64 ? Buffer.from(data, 'base64') : Buffer.from(decodeURIComponent(data));
  return new Response(body, {
    headers: {
      'Content-Type': type,
      'Content-Length': String(body.length),
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}
