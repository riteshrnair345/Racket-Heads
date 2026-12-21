'use client';

import { ChevronDown } from 'lucide-react';
import { sessionPhase } from '@/lib/sessionTime';
import ShareEvent, { type ShareableEvent } from './ShareEvent';

const dayOf = (date: string) => {
  const d = new Date(`${date}T00:00:00`);
  return isNaN(d.getTime()) ? null : d;
};

function statusOf(event: ShareableEvent, confirmed: number): string {
  const phase = sessionPhase(event.date, event.time);
  if (phase === 'live') return 'On now';
  if (phase !== 'upcoming') return 'Finished';
  if (!event.isActive) return 'Registration closed';
  if (confirmed < event.participantLimit) return 'Registration open';
  return event.eventType === 'doubles' ? 'Full' : 'Full, waiting list open';
}

function Meter({ label, value, total, note }: { label: string; value: number; total: number; note?: string }) {
  const share = total > 0 ? Math.min(100, (value / total) * 100) : 0;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-sm font-medium text-white/75">{label}</span>
        <span className="text-sm text-white/75 tabular-nums"><b className="text-xl font-bold text-white">{value}</b> of {total}</span>
      </div>
      <div className="mt-2 h-2 rounded-full bg-white/15 overflow-hidden" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={total} aria-valuenow={value}>
        <div className="h-full rounded-full bg-[#ECD975] transition-[width] duration-500" style={{ width: `${share}%` }} />
      </div>
      {note && <p className="mt-1.5 text-xs font-medium text-[#ECD975]">{note}</p>}
    </div>
  );
}

/** The session being run: what and when, how full it is, who has arrived, and quick ways to share or switch. */
export default function SessionHeader({ events, event, onSelect, confirmed, waiting, checkedIn }: {
  events: ShareableEvent[];
  event: ShareableEvent;
  onSelect: (id: string) => void;
  confirmed: number;
  waiting: number;
  checkedIn: number;
}) {
  const day = dayOf(event.date);
  const optionDate = (date: string) => dayOf(date)?.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }) ?? date;
  const quiet = 'w-full sm:w-auto h-12 px-3 sm:px-4 whitespace-nowrap inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 text-[15px] font-semibold text-white hover:bg-white/10 transition-colors';

  return (
    <section aria-label="Selected session" className="bg-[#24134A] text-white rounded-2xl p-5 sm:p-7">
      <div className="flex flex-col lg:flex-row lg:items-center gap-5 lg:gap-8">
        <div className="flex items-center gap-4 sm:gap-6 flex-1 min-w-0">
          {day && (
            <div className="shrink-0 w-16 sm:w-20 rounded-xl bg-[#ECD975] text-[#24134A] text-center py-2 sm:py-2.5">
              <div className="text-xs sm:text-sm font-bold leading-none">{day.toLocaleDateString('en-IN', { weekday: 'short' })}</div>
              <div className="rh-title text-4xl sm:text-5xl leading-none my-1">{day.getDate()}</div>
              <div className="text-xs sm:text-sm font-bold leading-none">{day.toLocaleDateString('en-IN', { month: 'short' })}</div>
            </div>
          )}
          <div className="min-w-0">
            <p className="text-sm font-semibold text-[#ECD975]">{statusOf(event, confirmed)}</p>
            <h1 className="rh-title text-[1.7rem] sm:text-4xl leading-[1.12] mt-0.5 [overflow-wrap:anywhere]">{event.name}</h1>
            <p className="text-sm sm:text-[15px] text-white/75 mt-1.5">{[event.time, event.venue].filter(Boolean).join(', ')}</p>
          </div>
        </div>

        <div className="grid grid-cols-[1.5fr_1fr] sm:flex gap-2.5 lg:shrink-0">
          {/* a real select on top of the button, so phones open their own picker */}
          <label className={`${quiet} relative cursor-pointer has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#ECD975]`}>
            Change session <ChevronDown className="w-4 h-4 opacity-70" aria-hidden="true" />
            <select id="dashboard-event" aria-label="Change session" value={event.id} onChange={(e) => onSelect(e.target.value)} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer text-base text-slate-900">
              {events.map((e) => (
                <option key={e.id} value={e.id}>{e.name}, {optionDate(e.date)}{e.isActive ? '' : ' (Closed)'}</option>
              ))}
            </select>
          </label>
          <ShareEvent key={event.id} event={event} buttonClassName={quiet} />
        </div>
      </div>

      <div className="mt-6 pt-5 border-t border-white/15 grid sm:grid-cols-2 gap-5 sm:gap-10">
        <Meter label="Spots filled" value={confirmed} total={event.participantLimit} note={waiting ? `${waiting} on the waiting list` : undefined} />
        <Meter label="Checked in" value={checkedIn} total={confirmed} />
      </div>
    </section>
  );
}
