import { NextResponse } from 'next/server';
import { getPlayers } from '@/lib/db';
import { requireAdmin } from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const unauthorized = await requireAdmin();
    if (unauthorized) return unauthorized;

    const { getPlayers, getEvents } = await import('@/lib/db');
    const players = await getPlayers();
    const events = await getEvents();
    const validEventIds = new Set(events.map(e => e.id));
    
    const masterDb = players.map(player => {
      const validRegistrations = (player.registrations || []).filter(r => validEventIds.has(r.eventId));
      return {
        id: player.id,
        name: player.name,
        email: player.email,
        phone: player.phone,
        age: player.age,
        gender: player.gender,
        proficiency: player.proficiency,
        duration: player.duration,
        firstSeen: player.firstSeen,
        eventsAttended: validRegistrations.filter(r => r.checkInStatus === 'Checked In').length || player.eventsAttended,
        totalRegistrations: validRegistrations.length || (player.checkInStatus ? 1 : 0),
      };
    });
    
    // Sort by most recent first
    masterDb.sort((a, b) => new Date(b.firstSeen).getTime() - new Date(a.firstSeen).getTime());

    return NextResponse.json(masterDb);

  } catch (error: any) {
    console.error('Master DB fetch error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
