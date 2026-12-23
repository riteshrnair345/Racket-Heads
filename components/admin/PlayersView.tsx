'use client';

import { useEffect, useState } from 'react';
import { Loader2, Search, Trash2 } from 'lucide-react';
import ContactPlayer, { readContacts } from '../ContactPlayer';
import Dialog, { Field, inputStyle, plainButton, primaryButton } from './Dialog';
import PlayerGraphs, { type PlayerFacts } from './PlayerGraphs';
import { ViewTabs } from './charts';

type PlayerRow = PlayerFacts & { email: string; phone: string; firstSeen: string };
type Order = 'newest' | 'regulars' | 'name';

const joined = (iso: string) => {
  const d = new Date(iso);
  return isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

function AddToEvent({ ids, onClose, onDone }: { ids: string[]; onClose: () => void; onDone: (message: string) => void }) {
  const [events, setEvents] = useState<{ id: string; name: string; date: string; isActive: boolean }[] | null>(null);
  const [eventId, setEventId] = useState('');
  const [sendEmail, setSendEmail] = useState(false);
  const [saving, setSaving] = useState(false);
  const [problem, setProblem] = useState('');

  useEffect(() => {
    fetch(`/api/events?t=${Date.now()}`).then((r) => r.json()).then((d) => {
      setEvents(d.success ? d.events : []);
      setEventId(d.events?.[0]?.id ?? '');
    }).catch(() => setEvents([]));
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setProblem('');
    try {
      const res = await fetch('/api/admin/import-participants', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ eventId, playerIds: ids, sendEmail }) });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      onDone(data.message);
    } catch (err) {
      setProblem(`Not added. ${err instanceof Error && err.message ? err.message : 'Try again.'}`);
      setSaving(false);
    }
  };

  const count = `${ids.length} player${ids.length === 1 ? '' : 's'}`;
  return (
    <Dialog title={`Add ${count} to an event`} note="They get a confirmed spot, even if the event is full." onClose={onClose} clickAwayCloses={false}
      footer={<>
        <button type="button" onClick={onClose} className={plainButton}>Cancel</button>
        <button type="submit" form="add-to-event" disabled={saving || !eventId} className={primaryButton}>{saving && <Loader2 className="w-4 h-4 animate-spin" />}Add {count}</button>
      </>}>
      <form id="add-to-event" onSubmit={save} className="space-y-4">
        {events && events.length === 0 ? <p className="text-slate-600">There are no events yet. Create one in the Events tab first.</p> : (
          <Field label="Event">
            <select required value={eventId} onChange={(e) => setEventId(e.target.value)} className={inputStyle}>
              {(events ?? []).map((ev) => <option key={ev.id} value={ev.id}>{ev.name}, {joined(ev.date)}{ev.isActive ? '' : ' (Closed)'}</option>)}
            </select>
          </Field>
        )}
        <label className="flex items-center gap-3 min-h-11 cursor-pointer text-[15px] text-slate-800">
          <input type="checkbox" checked={sendEmail} onChange={(e) => setSendEmail(e.target.checked)} className="w-5 h-5 accent-[#3B2470]" />
          Email them their QR tickets
        </label>
        {problem && <p role="alert" className="text-sm font-medium text-rose-700">{problem}</p>}
      </form>
    </Dialog>
  );
}

/** Everyone who has ever registered. Tick people to add them to an event. */
export default function PlayersView() {
  const [players, setPlayers] = useState<PlayerRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [order, setOrder] = useState<Order>('newest');
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [adding, setAdding] = useState(false);
  const [message, setMessage] = useState('');
  const [view, setView] = useState<'list' | 'graphs'>('list');

  const load = async () => {
    try {
      const data = await (await fetch('/api/master-db', { cache: 'no-store' })).json();
      if (!Array.isArray(data)) throw new Error();
      setPlayers(data);
    } catch {
      setMessage('Could not load the players. Check your connection and refresh the page.');
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []);

  const wanted = search.trim().toLowerCase();
  const digits = wanted.replace(/\D/g, '');
  const shown = players
    .filter((p) => !wanted || p.name.toLowerCase().includes(wanted) || p.email.toLowerCase().includes(wanted) || (digits.length >= 3 && (p.phone ?? '').replace(/\D/g, '').includes(digits)))
    .sort((a, b) => order === 'name' ? a.name.localeCompare(b.name) : order === 'regulars' ? b.eventsAttended - a.eventsAttended || b.totalRegistrations - a.totalRegistrations : 0);
  const allPicked = shown.length > 0 && shown.every((p) => picked.has(p.id));

  const pick = (ids: string[], on: boolean) => setPicked((was) => {
    const next = new Set(was);
    ids.forEach((id) => (on ? next.add(id) : next.delete(id)));
    return next;
  });

  const remove = async (p: PlayerRow) => {
    if (!window.confirm(`Delete ${p.name} completely? Their whole history goes too, and this can't be undone.`)) return;
    try {
      const data = await (await fetch('/api/admin/delete-master', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ playerId: p.id }) })).json();
      if (!data.success) throw new Error();
      pick([p.id], false);
      await load();
    } catch {
      setMessage(`Could not delete ${p.name}. Try again.`);
    }
  };

  return (
    <div className={picked.size ? 'pb-20' : ''}>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4 mb-5">
        <div>
          <h1 className="rh-title text-3xl sm:text-4xl leading-tight text-[#24134A]">Players</h1>
          {!loading && <p className="text-[15px] text-slate-600 mt-0.5">{players.length} registered, {players.filter((p) => p.eventsAttended > 0).length} have played</p>}
        </div>
        {view === 'list' && <div className="w-full sm:w-auto grid grid-cols-[minmax(0,1fr)_auto] gap-2.5">
          <label className="relative block sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search players" placeholder="Search players" className={`${inputStyle} !pl-9`} />
          </label>
          <select value={order} onChange={(e) => setOrder(e.target.value as Order)} aria-label="Sort players" className={`${inputStyle} !w-auto`}>
            <option value="newest">Newest</option>
            <option value="regulars">Most played</option>
            <option value="name">A to Z</option>
          </select>
        </div>}
      </div>

      {players.length > 0 && <ViewTabs value={view} onChange={setView} options={[['list', 'List'], ['graphs', 'Graphs']]} />}

      {message && <p role="status" className="mb-5 px-4 py-3 rounded-lg bg-white border border-slate-200 text-sm font-medium text-slate-800">{message}</p>}

      {view === 'graphs' ? <PlayerGraphs players={players} /> : <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        {loading ? (
          <p className="py-16 text-center text-slate-600"><Loader2 className="w-6 h-6 animate-spin mx-auto mb-3 text-[#3B2470]" />Loading players</p>
        ) : shown.length === 0 ? (
          <p className="px-6 py-16 text-center text-slate-600">{wanted ? `No player matches "${search.trim()}".` : 'No one has registered yet.'}</p>
        ) : (
          <>
            <label className="flex items-center gap-4 h-12 px-4 sm:px-6 border-b border-slate-200 text-sm text-slate-600 cursor-pointer">
              <input type="checkbox" checked={allPicked} onChange={(e) => pick(shown.map((p) => p.id), e.target.checked)} className="w-[18px] h-[18px] accent-[#3B2470]" />
              Select all {shown.length}
            </label>
            <ul className="divide-y divide-slate-200">
              {shown.map((p) => {
                const on = picked.has(p.id);
                return (
                  <li key={p.id} className={`px-4 sm:px-6 py-4 flex flex-wrap lg:flex-nowrap items-center gap-x-4 gap-y-3 ${on ? 'bg-[#F4F0FC]' : ''}`}>
                    <label className="flex items-center gap-4 grow basis-full sm:basis-[45%] lg:basis-0 min-w-0 cursor-pointer">
                      <input type="checkbox" checked={on} onChange={(e) => pick([p.id], e.target.checked)} aria-label={`Select ${p.name}`} className="shrink-0 w-[18px] h-[18px] accent-[#3B2470]" />
                      <span className="min-w-0">
                        <span className="block text-base font-bold text-[#24134A]">{p.name}</span>
                        <span className="block text-sm text-slate-600 [overflow-wrap:anywhere]">{p.email}</span>
                        <span className="block text-sm text-slate-600">{p.phone}</span>
                      </span>
                    </label>
                    <div className="text-sm text-slate-600 lg:w-44 pl-[34px] sm:pl-0 grow sm:grow-0">
                      <p><b className="font-bold text-[#24134A] tabular-nums">{p.eventsAttended}</b> played of {p.totalRegistrations} booked</p>
                      {joined(p.firstSeen) && <p>Joined {joined(p.firstSeen)}</p>}
                    </div>
                    <div className="flex items-center justify-between gap-2 pl-[34px] lg:pl-0 basis-full lg:basis-auto">
                      <div className="lg:w-32"><ContactPlayer name={p.name} contacts={readContacts(p.email, p.phone)} subject="RacketHeads Kochi" message={`Hi ${p.name}, this is RacketHeads Kochi. `} /></div>
                      <button type="button" onClick={() => remove(p)} title="Delete player" aria-label={`Delete ${p.name}`} className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>}

      {view === 'list' && picked.size > 0 && (
        <div className="fixed inset-x-4 bottom-20 lg:bottom-6 z-20 mx-auto max-w-xl bg-[#24134A] text-white rounded-xl shadow-lg p-2.5 pl-5 flex items-center gap-2">
          <p className="mr-auto text-[15px] font-semibold tabular-nums">{picked.size} selected</p>
          <button type="button" onClick={() => setPicked(new Set())} className="h-11 px-3 rounded-lg text-[15px] font-semibold hover:bg-white/10 transition-colors">Clear</button>
          <button type="button" onClick={() => setAdding(true)} className="h-11 px-4 rounded-lg bg-[#ECD975] hover:bg-[#F3E59A] text-[#24134A] text-[15px] font-bold transition-colors">Add to an event</button>
        </div>
      )}

      {adding && <AddToEvent ids={[...picked]} onClose={() => setAdding(false)} onDone={(m) => { setAdding(false); setPicked(new Set()); setMessage(m); load(); }} />}
    </div>
  );
}
