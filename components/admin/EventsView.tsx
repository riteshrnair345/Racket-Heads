'use client';

import { useEffect, useState } from 'react';
import { Loader2, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { sessionPhase } from '@/lib/sessionTime';
import type { ShareableEvent } from '../ShareEvent';
import Dialog, { Field, Switch, inputStyle, plainButton, primaryButton } from './Dialog';
import { Bars, Chart, Columns, Empty, Figures, PURPLE, ViewTabs } from './charts';

type AdminEvent = ShareableEvent & { waitlistedCount?: number; waitlistThreshold?: number; isFeedbackOpen?: boolean };
type EventForm = {
  name: string; date: string; time: string; venue: string; requiresPayment: boolean; amount: number;
  participantLimit: number; waitlistThreshold: number; eventType: 'community' | 'doubles';
};

/** Usual fee and number of courts; doubles sessions take six players a court. */
const VENUES: Record<string, { price: number; courts: number }> = {
  'Pro Badminton Academy': { price: 350, courts: 4 },
  'Prosmash Maradu': { price: 350, courts: 2 },
  'Play 2 Win Kadavanthra': { price: 350, courts: 4 },
  'Olympus Arena Thammanam': { price: 400, courts: 4 },
  'Fitness Soul Kakkanad': { price: 340, courts: 4 },
  'United Sports Center, Kakkanad': { price: 350, courts: 4 },
  'Tiger Sports Center, Kakkanad': { price: 350, courts: 4 },
  'Smash Arena, Kathrikadavu': { price: 350, courts: 4 },
  'Feather Touch, Kathrikadavu': { price: 350, courts: 4 },
};
const TIMES = ['6:00 AM - 8:00 AM', '7:00 AM - 9:00 AM', '8:00 AM - 10:00 AM', '9:00 AM - 11:00 AM', '5:00 PM - 7:00 PM', '5:00 PM - 8:00 PM', '6:00 PM - 8:00 PM', '7:00 PM - 9:00 PM', '8:00 PM - 10:00 PM', '9:00 PM - 10:00 PM', '9:00 PM - 11:00 PM'];
const NEW_EVENT: EventForm = { name: '', date: '', time: '', venue: '', requiresPayment: true, amount: 150, participantLimit: 28, waitlistThreshold: 6, eventType: 'community' };
const PAST_SHOWN = 5;

/** A list of usual choices, plus "Other" for typing something else. */
function PickOrType({ label, value, options, placeholder, onChange }: { label: string; value: string; options: string[]; placeholder: string; onChange: (v: string) => void }) {
  const [typing, setTyping] = useState(value !== '' && !options.includes(value));
  return (
    <div>
      <Field label={label}>
        <select required value={typing ? 'other' : value} className={inputStyle}
          onChange={(e) => { const other = e.target.value === 'other'; setTyping(other); onChange(other ? '' : e.target.value); }}>
          <option value="" disabled>Choose</option>
          {options.map((o) => <option key={o} value={o}>{o}</option>)}
          <option value="other">Other</option>
        </select>
      </Field>
      {typing && <input required autoFocus={value === ''} aria-label={`Other ${label.toLowerCase()}`} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className={`${inputStyle} mt-2`} />}
    </div>
  );
}

function EventDialog({ event, onClose, onSaved }: { event: AdminEvent | null; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState<EventForm>(() => event ? {
    name: event.name, date: event.date, time: event.time ?? '', venue: event.venue ?? '',
    requiresPayment: event.requiresPayment ?? true, amount: event.amount ?? 150, participantLimit: event.participantLimit,
    waitlistThreshold: event.waitlistThreshold ?? 6, eventType: event.eventType ?? 'community',
  } : NEW_EVENT);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState('');
  const set = (part: Partial<EventForm>) => setForm((f) => ({ ...f, ...part }));
  const doubles = form.eventType === 'doubles';
  const number = (v: string) => (v === '' ? 0 : Math.max(0, parseInt(v, 10) || 0));

  const pickVenue = (venue: string) => {
    const usual = VENUES[venue];
    set({ venue, ...(usual ? { amount: usual.price, ...(doubles ? { participantLimit: usual.courts * 6 } : {}) } : {}) });
  };
  const pickType = (eventType: EventForm['eventType']) => {
    if (eventType === form.eventType) return;
    set(eventType === 'doubles'
      ? { eventType, participantLimit: (VENUES[form.venue]?.courts ?? 4) * 6 }
      : { eventType, participantLimit: 28, waitlistThreshold: 6 });
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setProblem('');
    try {
      const body = { ...form, waitlistThreshold: doubles ? 0 : form.waitlistThreshold };
      const res = await fetch('/api/events', {
        method: event ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(event ? { id: event.id, ...body } : { ...body, isActive: true }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) throw new Error(data.error || 'Please try again.');
      onSaved();
    } catch (err) {
      setProblem(`Not saved. ${err instanceof Error ? err.message : 'Check your connection and try again.'}`);
      setSaving(false);
    }
  };

  const usual = VENUES[form.venue];
  return (
    <Dialog
      title={event ? 'Edit event' : 'New event'}
      note={event ? undefined : 'Players can register as soon as you create it.'}
      onClose={onClose}
      clickAwayCloses={false}
      footer={<>
        <button type="button" onClick={onClose} className={plainButton}>Cancel</button>
        <button type="submit" form="event-form" disabled={saving} className={primaryButton}>
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}{event ? 'Save changes' : 'Create event'}
        </button>
      </>}
    >
      <form id="event-form" onSubmit={save} className="space-y-4">
        <fieldset>
          <legend className="text-sm font-medium text-slate-700 mb-1.5">Type</legend>
          <div className="grid grid-cols-2 gap-2">
            {([['community', 'Community session'], ['doubles', 'Doubles match']] as const).map(([id, label]) => (
              <button key={id} type="button" onClick={() => pickType(id)} aria-pressed={form.eventType === id}
                className={`h-11 rounded-lg border text-[15px] font-semibold transition-colors ${form.eventType === id ? 'border-[#3B2470] bg-[#3B2470] text-white' : 'border-slate-300 text-slate-700 hover:bg-slate-50'}`}>
                {label}
              </button>
            ))}
          </div>
        </fieldset>
        <Field label="Name"><input required value={form.name} onChange={(e) => set({ name: e.target.value })} placeholder="Sunday Morning Bash" className={inputStyle} /></Field>
        <div className="grid sm:grid-cols-2 gap-4 items-start">
          <Field label="Date"><input required type="date" value={form.date} onChange={(e) => set({ date: e.target.value })} className={inputStyle} /></Field>
          <PickOrType label="Time" value={form.time} options={TIMES} placeholder="4:00 PM - 7:00 PM" onChange={(time) => set({ time })} />
        </div>
        <PickOrType label="Venue" value={form.venue} options={Object.keys(VENUES)} placeholder="Court name, area" onChange={pickVenue} />
        {usual && <p className="text-[13px] text-slate-500 !mt-1.5">{usual.courts} courts, usually ₹{usual.price} a player</p>}
        <div className="grid sm:grid-cols-2 gap-4 items-start">
          <Field label="Player limit"><input required type="number" inputMode="numeric" min={1} value={form.participantLimit || ''} onChange={(e) => set({ participantLimit: number(e.target.value) })} className={inputStyle} /></Field>
          {!doubles && (
            <Field label="Waiting list group" help="When this many people are waiting, they are emailed to pay. 0 turns it off.">
              <input required type="number" inputMode="numeric" min={0} value={form.waitlistThreshold} onChange={(e) => set({ waitlistThreshold: number(e.target.value) })} className={inputStyle} />
            </Field>
          )}
        </div>
        <div className="flex items-center justify-between gap-4 pt-4 border-t border-slate-200">
          <span className="text-[15px] font-medium text-slate-800">Players pay online</span>
          <Switch on={form.requiresPayment} onChange={() => set({ requiresPayment: !form.requiresPayment })} label="Players pay online" />
        </div>
        {form.requiresPayment && (
          <Field label="Fee (₹)"><input required type="number" inputMode="numeric" min={1} value={form.amount || ''} onChange={(e) => set({ amount: number(e.target.value) })} className={inputStyle} /></Field>
        )}
        {problem && <p role="alert" className="text-sm font-medium text-rose-700">{problem}</p>}
      </form>
    </Dialog>
  );
}

function EventRow({ event, past, busy, onEdit, onDelete, onToggle }: {
  event: AdminEvent; past: boolean; busy: boolean; onEdit: () => void; onDelete: () => void; onToggle: (change: { isActive?: boolean; isFeedbackOpen?: boolean }) => void;
}) {
  const day = new Date(`${event.date}T00:00:00`);
  const valid = !isNaN(day.getTime());
  const booked = event.confirmedCount ?? 0;
  const waiting = event.waitlistedCount ?? 0;
  const fee = event.requiresPayment === false ? 'Free' : `₹${event.amount ?? 150}`;
  return (
    <li className="p-4 sm:px-6 sm:py-5 grid gap-x-6 gap-y-4 lg:grid-cols-[minmax(0,1fr)_11rem_auto_auto] lg:items-center">
      <div className="flex items-center gap-4 min-w-0">
        <div className={`shrink-0 w-14 rounded-lg text-center py-1.5 ${past ? 'bg-slate-100 text-slate-600' : 'bg-[#ECD975] text-[#24134A]'}`}>
          <div className="text-[11px] font-bold leading-none">{valid ? day.toLocaleDateString('en-IN', { weekday: 'short' }) : ''}</div>
          <div className="rh-title text-[1.7rem] leading-none my-0.5">{valid ? day.getDate() : '?'}</div>
          <div className="text-[11px] font-bold leading-none">{valid ? day.toLocaleDateString('en-IN', { month: 'short' }) : ''}</div>
        </div>
        <div className="min-w-0">
          <h3 className="text-[17px] font-bold text-[#24134A] leading-snug">{event.name}</h3>
          <p className="text-sm text-slate-600 mt-0.5">{[event.time, event.venue].filter(Boolean).join(', ')}</p>
          <p className="text-sm text-slate-600">{event.eventType === 'doubles' ? 'Doubles match' : 'Community session'}, {fee}</p>
        </div>
      </div>

      <div>
        <p className="text-sm text-slate-600 tabular-nums"><b className="text-base font-bold text-[#24134A]">{booked}</b> of {event.participantLimit} players</p>
        <div className="mt-1.5 h-1.5 rounded-full bg-slate-200 overflow-hidden" aria-hidden="true">
          <div className="h-full rounded-full bg-[#3B2470]" style={{ width: `${Math.min(100, (booked / Math.max(1, event.participantLimit)) * 100)}%` }} />
        </div>
        {waiting > 0 && <p className="text-[13px] text-amber-700 font-medium mt-1">{waiting} waiting</p>}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-1 gap-x-6 gap-y-2.5">
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm text-slate-700">Registration</span>
          <Switch on={event.isActive} disabled={busy} onChange={() => onToggle({ isActive: !event.isActive })} label={`Registration for ${event.name}`} />
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm text-slate-700">Feedback</span>
          <Switch on={!!event.isFeedbackOpen} disabled={busy} onChange={() => onToggle({ isFeedbackOpen: !event.isFeedbackOpen })} label={`Feedback for ${event.name}`} />
        </div>
      </div>

      <div className="flex gap-2">
        <button type="button" onClick={onEdit} aria-label={`Edit ${event.name}`} className="flex-1 lg:flex-none h-10 px-4 inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-sm font-semibold text-[#3B2470] transition-colors">
          <Pencil className="w-4 h-4" /> Edit
        </button>
        <button type="button" onClick={onDelete} title="Delete" aria-label={`Delete ${event.name}`} className="w-10 h-10 inline-flex items-center justify-center rounded-lg border border-slate-200 text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition-colors">
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </li>
  );
}

const ALL = { text: '', when: '', month: '', court: '', type: '' };
const NO_COURT = 'No venue set';
const courtOf = (e: AdminEvent) => (e.venue || '').trim().replace(/\s+/g, ' ') || NO_COURT;
const monthName = (ym: string, long = false) => new Date(`${ym}-01T00:00:00`).toLocaleDateString('en-IN', { month: long ? 'long' : 'short', year: 'numeric' });
const quarterOf = (ym: string) => `${ym.slice(0, 4)}-Q${Math.ceil(Number(ym.slice(5)) / 3)}`;
const quarterName = (q: string) => `${['Jan to Mar', 'Apr to Jun', 'Jul to Sep', 'Oct to Dec'][Number(q.slice(-1)) - 1]} ${q.slice(0, 4)}`;
const inWords = (n: number, one: string) => `${n.toLocaleString('en-IN')} ${one}${n === 1 ? '' : 's'}`;

/** Every month (or quarter) between the first and last session, so quiet ones show as a gap. */
function periods(months: string[], by: 'month' | 'quarter') {
  const known = months.filter((m) => /^\d{4}-\d{2}$/.test(m)).sort();
  if (!known.length) return [];
  const out: string[] = [];
  let [y, m] = known[0].split('-').map(Number);
  for (let ym = known[0]; ym <= known[known.length - 1] && out.length < 240; ) {
    out.push(by === 'month' ? ym : quarterOf(ym));
    if (++m > 12) { m = 1; y++; }
    ym = `${y}-${String(m).padStart(2, '0')}`;
  }
  return [...new Set(out)].slice(-12);
}

function EventGraphs({ events }: { events: AdminEvent[] }) {
  const [by, setBy] = useState<'month' | 'quarter'>('month');
  const total = events.reduce((n, e) => n + (e.confirmedCount ?? 0), 0);
  if (!total) return <Empty>No players have signed up for these events yet.</Empty>;

  const courts = new Map<string, { name: string; players: number; sessions: number }>();
  events.forEach((e) => {
    const name = courtOf(e), key = name.toLowerCase();
    const c = courts.get(key) ?? { name, players: 0, sessions: 0 };
    courts.set(key, { ...c, players: c.players + (e.confirmedCount ?? 0), sessions: c.sessions + 1 });
  });
  const ranked = [...courts.values()].sort((a, b) => b.players - a.players);
  const share = (n: number) => `${Math.round((n / total) * 100)}%`;
  const places = events.reduce((n, e) => n + e.participantLimit, 0);

  const keyOf = (e: AdminEvent) => (by === 'month' ? e.date.slice(0, 7) : quarterOf(e.date.slice(0, 7)));
  const time = periods(events.map((e) => e.date.slice(0, 7)), by).map((k) => ({ key: k, players: events.filter((e) => keyOf(e) === k).reduce((n, e) => n + (e.confirmedCount ?? 0), 0) }));
  const nameOf = (k: string) => (by === 'month' ? monthName(k, true) : quarterName(k));

  return (
    <div className="grid gap-5">
      <Figures items={[
        { label: 'Players signed up', value: total.toLocaleString('en-IN'), note: `across ${inWords(events.length, 'event')}` },
        { label: 'Average', value: (total / events.length).toFixed(1).replace(/\.0$/, ''), note: 'players an event' },
        { label: 'Places filled', value: places ? `${Math.round((total / places) * 100)}%` : 'No data', note: `${total.toLocaleString('en-IN')} of ${places.toLocaleString('en-IN')} places` },
        { label: 'Busiest court', value: share(ranked[0].players), note: `of players, at ${ranked[0].name}` },
      ]} />
      <Chart title="Players at each court" note="A player who joins two events counts twice."
        table={{ head: ['Court', 'Events', 'Players'], rows: ranked.map((c) => [c.name, c.sessions, c.players]) }}>
        <Bars rows={ranked.map((c) => ({ name: c.name, value: c.players, label: `${c.players} (${share(c.players)})` }))} />
      </Chart>
      <Chart title={`Players each ${by}`} note={time.length === 12 ? `Last 12 ${by}s` : undefined}
        table={{ head: [by === 'month' ? 'Month' : 'Quarter', 'Players'], rows: time.map((t) => [nameOf(t.key), t.players]).reverse() }}
        action={
          <select aria-label="Group by" value={by} onChange={(e) => setBy(e.target.value as 'month' | 'quarter')} className={`${inputStyle} !w-auto`}>
            <option value="month">By month</option>
            <option value="quarter">By quarter</option>
          </select>
        }>
        <Columns label={`Players each ${by}`} showValues groups={time.map((t) => ({ key: t.key, title: nameOf(t.key), tick: by === 'month' ? monthName(t.key) : quarterName(t.key), bars: [{ name: 'Players', color: PURPLE, value: t.players }] }))} />
      </Chart>
    </div>
  );
}

export default function EventsView() {
  const [events, setEvents] = useState<AdminEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [problem, setProblem] = useState('');
  const [open, setOpen] = useState<AdminEvent | 'new' | null>(null);
  const [busyId, setBusyId] = useState('');
  const [allPast, setAllPast] = useState(false);
  const [view, setView] = useState<'list' | 'graphs'>('list');
  const [filter, setFilter] = useState(ALL);

  const load = async () => {
    try {
      const data = await (await fetch(`/api/events?t=${Date.now()}`)).json();
      if (!data.success) throw new Error();
      setEvents(data.events);
      setProblem('');
    } catch {
      setProblem('Could not load the events. Check your connection and refresh the page.');
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []);

  const toggle = async (event: AdminEvent, change: { isActive?: boolean; isFeedbackOpen?: boolean }) => {
    setBusyId(event.id);
    try {
      const res = await fetch('/api/events', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: event.id, ...change }) });
      if (!res.ok) throw new Error();
      await load();
    } catch {
      setProblem(`Could not change "${event.name}". Try again.`);
    } finally {
      setBusyId('');
    }
  };

  const remove = async (event: AdminEvent) => {
    if (!window.confirm(`Delete "${event.name}"? This can't be undone.`)) return;
    try {
      const res = await fetch(`/api/events?id=${encodeURIComponent(event.id)}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      await load();
    } catch {
      setProblem(`Could not delete "${event.name}". Try again.`);
    }
  };

  const isPast = (e: AdminEvent) => !['upcoming', 'live'].includes(sessionPhase(e.date, e.time));
  const words = filter.text.trim().toLowerCase();
  const filtering = words !== '' || !!(filter.when || filter.month || filter.court || filter.type);
  const matches = events.filter((e) =>
    (!words || `${e.name} ${e.venue ?? ''}`.toLowerCase().includes(words)) &&
    (!filter.when || (filter.when === 'past') === isPast(e)) &&
    (!filter.month || e.date.startsWith(filter.month)) &&
    (!filter.court || courtOf(e).toLowerCase() === filter.court) &&
    (!filter.type || (e.eventType ?? 'community') === filter.type));
  const coming = matches.filter((e) => !isPast(e)).reverse(); // the API sends newest first; show the nearest first
  const past = matches.filter(isPast);
  const months = [...new Set(events.map((e) => e.date.slice(0, 7)))].filter((m) => /^\d{4}-\d{2}$/.test(m));
  const courts = [...new Map(events.map((e) => [courtOf(e).toLowerCase(), courtOf(e)])).entries()].sort((a, b) => a[1].localeCompare(b[1]));
  const pick = (key: 'when' | 'month' | 'court' | 'type', label: string, all: string, options: [string, string][]) => (
    <select aria-label={label} value={filter[key]} onChange={(e) => setFilter((f) => ({ ...f, [key]: e.target.value }))} className={`${inputStyle} ${filter[key] ? '!border-[#3B2470] font-semibold' : ''}`}>
      <option value="">{all}</option>
      {options.map(([v, name]) => <option key={v} value={v}>{name}</option>)}
    </select>
  );

  const list = (items: AdminEvent[], old: boolean) => (
    <ul className="bg-white border border-slate-200 rounded-2xl divide-y divide-slate-200 overflow-hidden">
      {items.map((e) => (
        <EventRow key={e.id} event={e} past={old} busy={busyId === e.id} onEdit={() => setOpen(e)} onDelete={() => remove(e)} onToggle={(c) => toggle(e, c)} />
      ))}
    </ul>
  );

  return (
    <div>
      <div className="flex items-center justify-between gap-4 mb-5">
        <h1 className="rh-title text-3xl sm:text-4xl leading-tight text-[#24134A]">Events</h1>
        <button type="button" onClick={() => setOpen('new')} className={primaryButton}><Plus className="w-5 h-5" /> New event</button>
      </div>

      {problem && <p role="alert" className="mb-5 px-4 py-3 rounded-lg bg-rose-50 border border-rose-200 text-sm font-medium text-rose-800">{problem}</p>}

      {loading ? (
        <p className="py-16 text-center text-slate-600"><Loader2 className="w-6 h-6 animate-spin mx-auto mb-3 text-[#3B2470]" />Loading events</p>
      ) : (
        <>
          <ViewTabs value={view} onChange={setView} options={[['list', 'List'], ['graphs', 'Graphs']]} />
          <div className="grid grid-cols-2 lg:grid-cols-[minmax(0,1.6fr)_repeat(4,minmax(0,1fr))] gap-2.5 mb-5">
            <label className="relative col-span-2 lg:col-span-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" aria-hidden="true" />
              <input type="search" aria-label="Search events" placeholder="Search events" value={filter.text} onChange={(e) => setFilter((f) => ({ ...f, text: e.target.value }))} className={`${inputStyle} !pl-9`} />
            </label>
            {pick('when', 'When', 'Any time', [['coming', 'Coming up'], ['past', 'Past']])}
            {pick('month', 'Month', 'All months', months.map((m) => [m, monthName(m, true)]))}
            {pick('court', 'Court', 'All courts', courts)}
            {pick('type', 'Type', 'All types', [['community', 'Community'], ['doubles', 'Doubles']])}
          </div>
          {filtering && (
            <p className="flex items-center gap-4 mb-5 text-[15px] text-slate-700" role="status">
              {matches.length ? `${inWords(matches.length, 'event')} found` : 'No events match'}
              <button type="button" onClick={() => setFilter(ALL)} className="py-1 font-semibold text-[#3B2470] underline underline-offset-4">Clear filters</button>
            </p>
          )}
          {view === 'graphs' ? <EventGraphs events={matches} /> : <>
          {(coming.length > 0 || !filtering) && <h2 className="text-lg font-bold text-[#24134A] mb-3">Coming up</h2>}
          {filtering && !coming.length ? null : coming.length ? list(coming, false) : (
            <p className="bg-white border border-slate-200 rounded-2xl px-6 py-10 text-center text-slate-600">Nothing planned. Create an event and players can start registering.</p>
          )}
          {past.length > 0 && (
            <>
              <h2 className={`text-lg font-bold text-[#24134A] mb-3 ${coming.length || !filtering ? 'mt-8' : ''}`}>Past</h2>
              {list(allPast || filtering ? past : past.slice(0, PAST_SHOWN), true)}
              {!allPast && !filtering && past.length > PAST_SHOWN && (
                <button type="button" onClick={() => setAllPast(true)} className={`${plainButton} w-full mt-3`}>Show all {past.length} past events</button>
              )}
            </>
          )}
          </>}
        </>
      )}

      {open && <EventDialog event={open === 'new' ? null : open} onClose={() => setOpen(null)} onSaved={() => { setOpen(null); load(); }} />}
    </div>
  );
}
