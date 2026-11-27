import { NextResponse } from 'next/server';
import { getAnalyticsData } from '@/lib/db';
import { requireAdmin } from '@/lib/admin-auth';

export async function GET() {
  const unauthorized = await requireAdmin();
  if (unauthorized) return unauthorized;

  try {
    const data = await getAnalyticsData();
    return NextResponse.json(data);
  } catch (error) {
    console.error('Failed to get analytics:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
