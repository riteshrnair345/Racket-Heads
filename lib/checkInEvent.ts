import { sessionWindow } from './sessionTime';

type EventLike = { id: string; name: string; date?: string; time?: string; isActive?: boolean };

const HOUR = 3600e3;

/**
 * Which session should a scanned ticket check into? The scanner doesn't say, so use the session this
 * player is booked for that is on now or today (from 12 hours before it starts until 6 hours after it
 * ends). Registration is often closed on the day itself, so "the first event with registration open"
 * picked the wrong session. With no booked session today, fall back to the open event, as before.
 */
export function pickCheckInEvent<E extends EventLike>(events: E[], bookedIds: string[], now = Date.now()): string {
  const today = events
    .filter(e => bookedIds.includes(e.id))
    .map(e => ({ e, w: sessionWindow(e.date, e.time) }))
    .filter(x => x.w && now >= x.w.start - 12 * HOUR && now <= x.w.end + 6 * HOUR)
    .sort((x, y) => Math.abs(x.w!.start - now) - Math.abs(y.w!.start - now))[0];
  return today?.e.id ?? events.find(e => e.isActive)?.id ?? 'legacy_event';
}

/** The text shown when the ticket isn't for the chosen session: names the player's latest booked session. */
export function wrongSessionMessage<E extends EventLike>(events: E[], bookedIds: string[]): string {
  const last = events.filter(e => bookedIds.includes(e.id)).sort((x, y) => String(y.date ?? '').localeCompare(String(x.date ?? '')))[0];
  return last ? `This ticket is for ${last.name}${last.date ? ` (${last.date})` : ''}, not today's session` : 'Player not registered for this event';
}
