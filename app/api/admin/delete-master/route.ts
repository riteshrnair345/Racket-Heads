import { NextResponse } from 'next/server';
import { getPlayers, savePlayers } from '@/lib/db';
import { requireAdmin } from '@/lib/admin-auth';

export async function POST(request: Request) {
  try {
    const unauthorized = await requireAdmin();
    if (unauthorized) return unauthorized;

    const { playerId } = await request.json();

    if (!playerId) {
      return NextResponse.json({ success: false, error: 'Missing playerId' }, { status: 400 });
    }

    const players = await getPlayers();
    const newPlayers = players.filter(p => p.id !== playerId);

    if (newPlayers.length === players.length) {
      return NextResponse.json({ success: false, error: 'Player not found in Master DB' }, { status: 404 });
    }

    await savePlayers(newPlayers);

    return NextResponse.json({ success: true, message: 'Player removed from Master DB' });
  } catch (error: any) {
    console.error('Delete from master error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
