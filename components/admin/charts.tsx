'use client';

import { useRef, useState } from 'react';

// checked for colour-blind readers and against white
export const PURPLE = 'var(--rh-chart-1, #5B3FA8)'; // lighter in dark mode (globals.css)
export const GOLD = 'var(--rh-chart-2, #C08A00)';

export type Bar = { name: string; color: string; value: number };
export type Group = { key: string; tick: string; title: string; bars: Bar[] };

const dateOf = (iso: string) => new Date(`${iso}T00:00:00`);
export const short = (iso: string) => dateOf(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
export const long = (iso: string) => dateOf(iso).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });

/** Whole-number axis with at most four steps: 0 / 5 / 10 ... */
function scale(max: number) {
  const raw = Math.max(1, max) / 4;
  const unit = 10 ** Math.floor(Math.log10(Math.max(1, raw)));
  const step = Math.max(1, [1, 2, 5, 10].map((m) => m * unit).find((s) => s >= raw) ?? raw);
  const top = Math.max(step, Math.ceil(max / step) * step);
  return { top, ticks: Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step) };
}

export function Columns({ groups, label, tickEvery = 1, showValues = false }: { groups: Group[]; label: string; tickEvery?: number; showValues?: boolean }) {
  const [at, setAt] = useState<number | null>(null);
  const plot = useRef<HTMLDivElement>(null);
  const { top, ticks } = scale(Math.max(0, ...groups.flatMap((g) => g.bars.map((b) => b.value))));
  const shown = at === null ? null : groups[at];
  const place = at === null ? 50 : ((at + 0.5) / groups.length) * 100;

  return (
    <div className="flex gap-3" role="group" aria-label={label}>
      <div className="relative w-7 h-52 shrink-0 text-xs text-slate-500 tabular-nums" aria-hidden="true">
        {ticks.map((t) => <span key={t} className="absolute right-0 translate-y-1/2" style={{ bottom: `${(t / top) * 100}%` }}>{t.toLocaleString('en-IN')}</span>)}
      </div>
      <div className="flex-1 min-w-0">
        <div ref={plot} className="relative h-52" onPointerLeave={() => setAt(null)}>
          {ticks.map((t) => <div key={t} className={`absolute inset-x-0 h-px ${t === 0 ? 'bg-slate-300' : 'bg-slate-200'}`} style={{ bottom: `${(t / top) * 100}%` }} />)}
          <div className="absolute inset-0 flex">
            {groups.map((g, i) => (
              <div key={g.key} tabIndex={0} role="img" aria-label={`${g.title}: ${g.bars.map((b) => `${b.value} ${b.name.toLowerCase()}`).join(', ')}`}
                onPointerEnter={() => setAt(i)} onPointerDown={() => setAt(i)} onFocus={() => setAt(i)} onBlur={() => setAt(null)}
                className={`flex-1 min-w-0 h-full flex items-end justify-center gap-0.5 ${g.bars.length > 1 ? 'px-1' : 'px-px'} outline-none rounded-t focus-visible:ring-2 focus-visible:ring-[#3B2470] ${at === i ? 'bg-slate-100/80' : ''}`}>
                {g.bars.map((b) => (
                  <div key={b.name} className="relative flex-1 max-w-6 h-full">
                    <div className="absolute inset-x-0 bottom-0 rounded-t" style={{ height: `${(b.value / top) * 100}%`, background: b.color }} />
                    {showValues && <span className="absolute inset-x-0 text-center text-xs font-semibold text-slate-700 tabular-nums" style={{ bottom: `calc(${(b.value / top) * 100}% + 3px)` }}>{b.value}</span>}
                  </div>
                ))}
              </div>
            ))}
          </div>
          {shown && (
            <div className="absolute z-10 top-1 pointer-events-none bg-white border border-slate-200 shadow-lg rounded-lg px-3 py-2 text-sm whitespace-nowrap max-w-[16rem]"
              style={{ left: `${place}%`, transform: `translateX(-${place}%)` }}>
              <p className="text-slate-600 text-[13px] truncate">{shown.title}</p>
              {shown.bars.map((b) => (
                <p key={b.name} className="flex items-center gap-2 mt-0.5 text-slate-600">
                  <span className="w-3 h-0.5 rounded-full" style={{ background: b.color }} />
                  <b className="font-bold text-[#24134A] tabular-nums">{b.value.toLocaleString('en-IN')}</b> {b.name.toLowerCase()}
                </p>
              ))}
            </div>
          )}
        </div>
        <div className="flex mt-2 text-xs text-slate-500" aria-hidden="true">
          {groups.map((g, i) => <span key={g.key} className="flex-1 min-w-0 flex justify-center text-center whitespace-pre leading-4">{(groups.length - 1 - i) % tickEvery === 0 ? g.tick.replace(' ', '\n') : ''}</span>)}
        </div>
      </div>
    </div>
  );
}

export function Chart({ title, note, legend, table, action, children }: { title: string; note?: string; legend?: Bar[]; table?: { head: string[]; rows: (string | number)[][] }; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 min-w-0">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2 mb-6">
        <div>
          <h2 className="text-lg font-bold text-[#24134A]">{title}</h2>
          {note && <p className="text-sm text-slate-600 mt-0.5">{note}</p>}
        </div>
        {legend && (
          <ul className="flex gap-4 text-sm text-slate-700">
            {legend.map((l) => <li key={l.name} className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-sm" style={{ background: l.color }} />{l.name}</li>)}
          </ul>
        )}
        {action}
      </div>
      {children}
      {table && table.rows.length > 0 && (
        <details className="mt-5 text-sm">
          <summary className="w-fit py-1 cursor-pointer font-medium text-[#3B2470]">Show the numbers</summary>
          <div className="mt-2 max-h-64 overflow-y-auto">
            <table className="w-full text-left tabular-nums">
              <thead><tr className="text-slate-500">{table.head.map((h, i) => <th key={h} scope="col" className={`py-1.5 font-medium ${i ? 'text-right' : ''}`}>{h}</th>)}</tr></thead>
              <tbody>{table.rows.map((r, k) => <tr key={k} className="border-t border-slate-100 text-slate-700">{r.map((c, i) => <td key={i} className={`py-1.5 ${i ? 'text-right' : 'pr-3'}`}>{c}</td>)}</tr>)}</tbody>
            </table>
          </div>
        </details>
      )}
    </section>
  );
}

export const Empty = ({ children }: { children: React.ReactNode }) => <p className="py-14 text-center text-slate-600">{children}</p>;

/** Names down the side, one bar each, longest first. `of` fixes the full width (5 for a score out of 5). */
export function Bars({ rows, of }: { rows: { key?: string; name: string; value: number; label?: string }[]; of?: number }) {
  const most = of ?? Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="grid gap-3.5">
      {rows.map((r) => (
        <li key={r.key ?? r.name} className="grid sm:grid-cols-[minmax(8rem,14rem)_minmax(0,1fr)] sm:items-center gap-x-4 gap-y-1 text-sm">
          <span className="text-slate-700 [overflow-wrap:anywhere]">{r.name}</span>
          <span className="flex items-center gap-2.5">
            <span className="h-3.5 rounded-r shrink-0" style={{ width: `calc((100% - 7rem) * ${r.value / most})`, minWidth: r.value ? 2 : 0, background: PURPLE }} />
            <span className="font-semibold text-slate-800 tabular-nums whitespace-nowrap">{r.label ?? r.value.toLocaleString('en-IN')}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/** The purple band of headline numbers. */
export function Figures({ items }: { items: { label: string; value: string; note: string }[] }) {
  return (
    <dl className="bg-[#24134A] text-white rounded-2xl p-5 sm:p-7 grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-6">
      {items.map((f) => (
        <div key={f.label}>
          <dt className="text-sm font-medium text-white/75">{f.label}</dt>
          <dd className="rh-title text-3xl sm:text-4xl leading-tight mt-0.5">{f.value}</dd>
          <dd className="text-[13px] text-white/75 mt-0.5">{f.note}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Two views of the same page, e.g. List and Graphs. */
export function ViewTabs<T extends string>({ value, options, onChange }: { value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return (
    <div className="flex gap-6 border-b border-slate-200 mb-5" role="group" aria-label="View">
      {options.map(([id, label]) => (
        <button key={id} type="button" aria-pressed={value === id} onClick={() => onChange(id)}
          className={`h-11 -mb-px border-b-[3px] text-[15px] transition-colors ${value === id ? 'border-[#3B2470] font-semibold text-[#24134A]' : 'border-transparent font-medium text-slate-600 hover:text-[#24134A]'}`}>
          {label}
        </button>
      ))}
    </div>
  );
}
