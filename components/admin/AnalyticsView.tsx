'use client';

import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import type { AnalyticsData } from '@/lib/db';
import { Bars, Chart, Columns, Empty, Figures, GOLD, PURPLE, long, short } from './charts';

export default function AnalyticsView() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetch('/api/admin/analytics', { cache: 'no-store' })
      .then((r) => { if (!r.ok) throw new Error(); return r.json(); })
      .then(setData)
      .catch(() => setFailed(true));
  }, []);

  if (failed) return <Empty>Could not load the analytics. Check your connection and refresh the page.</Empty>;
  if (!data) return <p className="py-16 text-center text-slate-600"><Loader2 className="w-6 h-6 animate-spin mx-auto mb-3 text-[#3B2470]" />Loading analytics</p>;

  const { daily, sessions, newPlayers, topLocations } = data;
  const signed = sessions.reduce((n, s) => n + s.signedUp, 0);
  const came = sessions.reduce((n, s) => n + s.cameIn, 0);
  const figures = [
    { label: 'Website views', value: data.totalViews.toLocaleString('en-IN'), note: 'since the site opened' },
    { label: 'Players', value: data.playerCount.toLocaleString('en-IN'), note: 'registered in total' },
    { label: 'Turnout', value: signed ? `${Math.round((came / signed) * 100)}%` : 'No data', note: signed ? 'of sign-ups came to play' : 'after your first session' },
    { label: 'Rating', value: data.averageRating ? `${data.averageRating.toFixed(1)} of 5` : 'No data', note: data.feedbackCount ? `from ${data.feedbackCount} feedback answer${data.feedbackCount === 1 ? '' : 's'}` : 'no feedback yet' },
  ];
  const countedFrom = daily.find((d) => d.views > 0)?.date;
  const partMonth = !!data.dailySince && data.dailySince > daily[0].date;

  return (
    <div>
      <h1 className="rh-title text-3xl sm:text-4xl leading-tight text-[#24134A] mb-5">Analytics</h1>

      <Figures items={figures} />

      {data.pendingDrafts > 0 && (
        <p className="mt-5 px-5 py-4 bg-white border border-slate-200 rounded-2xl text-[15px] text-slate-700">
          <b className="font-bold text-[#24134A]">{data.pendingDrafts} on the payment screen</b> in the last 2 hours{data.draftNames?.length ? `: ${data.draftNames.join(', ')}` : ''}
        </p>
      )}

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <div className="lg:col-span-2">
          <Chart title="Website views each day" note={partMonth ? `Last 30 days. Daily counting started on ${short(data.dailySince!)}.` : 'Last 30 days'}
            table={{ head: ['Day', 'Views'], rows: daily.filter((d) => !data.dailySince || d.date >= data.dailySince).map((d) => [long(d.date), d.views]).reverse() }}>
            {countedFrom ? <Columns label="Website views each day" tickEvery={7} groups={daily.map((d) => ({ key: d.date, tick: short(d.date), title: long(d.date), bars: [{ name: 'Views', color: PURPLE, value: d.views }] }))} />
              : <Empty>Daily counting has just started. Bars appear as people visit the website.</Empty>}
          </Chart>
        </div>

        <Chart title="Who signed up and who came" note={sessions.length ? `Last ${sessions.length} finished session${sessions.length === 1 ? '' : 's'}` : undefined}
          legend={sessions.length ? [{ name: 'Signed up', color: PURPLE, value: 0 }, { name: 'Came', color: GOLD, value: 0 }] : undefined}
          table={{ head: ['Session', 'Signed up', 'Came'], rows: sessions.map((s) => [`${s.name}, ${short(s.date)}`, s.signedUp, s.cameIn]).reverse() }}>
          {sessions.length ? <Columns label="Sign-ups and turnout by session" showValues groups={sessions.map((s) => ({ key: s.id, tick: short(s.date), title: `${s.name}, ${short(s.date)}`, bars: [{ name: 'Signed up', color: PURPLE, value: s.signedUp }, { name: 'Came', color: GOLD, value: s.cameIn }] }))} />
            : <Empty>This fills in after your first finished session.</Empty>}
        </Chart>

        <Chart title="New players each week" note="Last 8 weeks" table={{ head: ['Week starting', 'New players'], rows: newPlayers.map((w) => [short(w.weekStart), w.count]).reverse() }}>
          {newPlayers.some((w) => w.count) ? <Columns label="New players each week" showValues groups={newPlayers.map((w) => ({ key: w.weekStart, tick: short(w.weekStart), title: `Week of ${short(w.weekStart)}`, bars: [{ name: 'New players', color: PURPLE, value: w.count }] }))} />
            : <Empty>No new players in the last 8 weeks.</Empty>}
        </Chart>

        <div className="lg:col-span-2">
          <Chart title="Where visitors come from" note={topLocations.length ? 'All website views, by place' : undefined}>
            {topLocations.length ? <Bars rows={topLocations.map((l) => ({ name: l.location, value: l.count }))} /> : <Empty>Places appear here once people visit the live website.</Empty>}
          </Chart>
        </div>
      </div>
    </div>
  );
}
