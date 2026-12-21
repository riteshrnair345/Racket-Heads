// When is a session happening? Reads the admin's free-text time ("6:00 AM - 9:00 AM", "6-9 AM",
// "5 PM to 8 PM", "17:00–19:00") on the event's date, in India time.
// Kept in step with the same logic in public/main.js (the design's script).

export type SessionPhase = 'upcoming' | 'live' | 'ended' | 'gone';

const IST = '+05:30';
const AFTER_END_MS = 30 * 60 * 1000; // "Session ended" shows for 30 minutes, then the session leaves the site

type Clock = { h: number; m: number; mer: 'am' | 'pm' | null };

function readClock(part: string): Clock | null {
  const t = part.trim().toLowerCase().replace(/\./g, ':').replace(/\s+/g, ' ');
  const m = t.match(/(\d{1,2})(?::(\d{2}))?\s*(a\s?m|p\s?m|noon)?/);
  if (!m) return null;
  const h = Number(m[1]), min = m[2] ? Number(m[2]) : 0;
  if (h > 23 || min > 59) return null;
  const mer = m[3] ? (m[3].startsWith('p') || m[3] === 'noon' ? 'pm' : 'am') : null;
  return { h, m: min, mer };
}

function to24(c: Clock, mer: 'am' | 'pm' | null): number {
  let h = c.h;
  if (mer === 'pm' && h < 12) h += 12;
  if (mer === 'am' && h === 12) h = 0;
  return h * 60 + c.m;
}

/** Start and end of the session as timestamps (ms), or null when the date is missing. */
export function sessionWindow(date?: string, time?: string): { start: number; end: number } | null {
  const day = String(date || '').slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
  const dayStart = Date.parse(`${day}T00:00:00${IST}`);
  const wholeDay = { start: dayStart, end: dayStart + 24 * 3600e3 - 60e3 };
  const parts = String(time || '').split(/\s*(?:-|–|—|\bto\b|\btill\b|\buntil\b)\s*/i).filter(Boolean);
  const a = parts[0] ? readClock(parts[0]) : null;
  if (!a) return wholeDay;
  const b = parts[1] ? readClock(parts[1]) : null;
  // "6-9 AM": the start borrows the end's AM/PM; "11-1 PM" means 11 AM to 1 PM
  let startMer = a.mer, endMer = b ? b.mer : null;
  if (!startMer && endMer) {
    startMer = endMer;
    if (to24(a, startMer) >= to24(b!, endMer)) startMer = endMer === 'pm' ? 'am' : 'pm';
  }
  if (!endMer && startMer && b) endMer = to24(b, startMer) > to24(a, startMer) ? startMer : (startMer === 'am' ? 'pm' : 'am');
  const s = to24(a, startMer);
  let e = b ? to24(b, endMer) : s + 180; // no end time given: assume a 3-hour session
  if (e <= s) e += 24 * 60; // runs past midnight
  return { start: dayStart + s * 60e3, end: dayStart + e * 60e3 };
}

export function sessionPhase(date?: string, time?: string, now = Date.now()): SessionPhase {
  const w = sessionWindow(date, time);
  if (!w) return 'upcoming';
  if (now < w.start) return 'upcoming';
  if (now < w.end) return 'live';
  if (now < w.end + AFTER_END_MS) return 'ended';
  return 'gone';
}
