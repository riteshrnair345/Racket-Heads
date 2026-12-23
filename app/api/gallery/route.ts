import { NextResponse } from 'next/server';
import { getGalleryItems, saveGalleryItems, GalleryItem } from '@/lib/db';
import { requireAdmin } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const items = await getGalleryItems();
    // Photos saved inside the database (no file storage set up) are sent as their own cacheable links,
    // not as text inside this list: they made the list several megabytes and the gallery slow to open.
    // Every photo also gets a small preview ("thumb") for the grid; the full photo opens when tapped.
    const light = items.map(it => {
      const file = `/api/gallery/file/${encodeURIComponent(it.id)}`;
      const url = it.url.startsWith('data:') ? file : it.url;
      const isLink = /instagram\.com|instagr\.am|youtube\.com|youtu\.be/i.test(it.url);
      return it.type === 'video' || isLink ? { ...it, url } : { ...it, url, thumb: `${file}?w=640` };
    });
    return NextResponse.json({ success: true, items: light });
  } catch (error: any) {
    console.error('Gallery fetch error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const unauthorized = await requireAdmin();
    if (unauthorized) return unauthorized;

    const body = await request.json();
    const { url, alt, type } = body;

    if (!url || typeof url !== 'string' || !url.trim() || url === 'undefined' || url === 'null') {
      return NextResponse.json({ success: false, error: 'Valid media URL is required' }, { status: 400 });
    }

    const items = await getGalleryItems();
    // a link to a file on this website (e.g. https://racketheads.club/media/clip.mp4) is saved as /media/clip.mp4,
    // so it loads straight from this site without a redirect
    const cleanUrl = url.trim().replace(/^https?:\/\/(?:www\.)?racketheads\.club(?=\/)/i, '');

    const isVideo = type === 'video' || (
      url.match(/\.(mp4|webm|ogg|mov|m4v|avi)$/i) || 
      url.includes('/video/upload/') ||
      url.includes('youtube.com') || 
      url.includes('youtu.be') || 
      /instagram\.com\/(?:reel|reels|p)\//i.test(url)
    );

    const newItem: GalleryItem = {
      id: `gal_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
      url: cleanUrl,
      alt: alt?.trim() || 'Gallery Media',
      type: isVideo ? 'video' : 'image',
      createdAt: new Date().toISOString()
    };
    
    items.unshift(newItem);
    await saveGalleryItems(items);

    return NextResponse.json({ success: true, item: newItem });
  } catch (error: any) {
    console.error('Gallery addition error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

// Delete one item (?id=...) or several at once ({ "ids": [...] } in the body). Several are removed in a
// single save, so deletes made close together can't undo each other.
export async function DELETE(request: Request) {
  try {
    const unauthorized = await requireAdmin();
    if (unauthorized) return unauthorized;

    const { searchParams } = new URL(request.url);
    const single = searchParams.get('id');
    let ids: string[] = single ? [single] : [];
    if (!ids.length) {
      const body = await request.json().catch(() => null);
      if (Array.isArray(body?.ids)) ids = body.ids.filter((x: unknown): x is string => typeof x === 'string');
    }

    if (!ids.length) {
      return NextResponse.json({ success: false, error: 'Missing gallery item ID' }, { status: 400 });
    }

    let items = await getGalleryItems();
    const initialLength = items.length;
    const remove = new Set(ids);
    items = items.filter(item => !remove.has(item.id));
    
    if (items.length === initialLength) {
      return NextResponse.json({ success: false, error: 'Gallery item not found' }, { status: 404 });
    }

    await saveGalleryItems(items);

    return NextResponse.json({ success: true, message: 'Gallery item deleted' });
  } catch (error: any) {
    console.error('Gallery deletion error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
