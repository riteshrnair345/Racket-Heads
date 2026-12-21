import type { Feedback } from '@/lib/db';
import { Bars, Chart, Columns, Empty, Figures, PURPLE, short } from './charts';

const SCORE: Record<string, number> = { poor: 1, fair: 2, good: 3, 'very good': 4, excellent: 5 };
const PARTS: [keyof Feedback['ratings'], string][] = [
  ['organization', 'Organization'], ['scheduling', 'Scheduling'], ['venue', 'Venue'], ['gameQuality', 'Game quality'],
  ['communityVibe', 'Community vibe'], ['hosts', 'Hosts'], ['refreshments', 'Refreshments'],
];
const average = (list: number[]) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : null);
const one = (n: number) => n.toFixed(1);
const tidy = (s: string) => (s === s.toUpperCase() ? s.toLowerCase().replace(/(^|[\s/])([a-z])/g, (_, gap, c) => gap + c.toUpperCase()) : s).replace(/\s*\/\s*/g, ' / ');

/** How many people ticked each answer, most popular first. */
function tally(lists: unknown[]) {
  const seen = new Map<string, { name: string; value: number }>();
  lists.forEach((list) => {
    const own = new Set((Array.isArray(list) ? list : [list]).filter((x): x is string => typeof x === 'string' && x.trim() !== '').map((x) => tidy(x.trim())));
    own.forEach((name) => { const k = name.toLowerCase(), t = seen.get(k); seen.set(k, { name: t?.name ?? name, value: (t?.value ?? 0) + 1 }); });
  });
  return [...seen.values()].sort((a, b) => b.value - a.value).slice(0, 8);
}

export default function FeedbackGraphs({ feedbacks, events }: { feedbacks: Feedback[]; events: { id: string; name: string; date: string }[] }) {
  const rated = feedbacks.filter((f) => f.overallRating > 0);
  if (!rated.length) return <Empty>No feedback for this choice yet.</Empty>;

  const overall = average(rated.map((f) => f.overallRating))!;
  const happy = rated.filter((f) => f.overallRating >= 4).length;
  const back = average(feedbacks.map((f) => f.likelyToAttend).filter((n) => typeof n === 'number'));
  const tell = average(feedbacks.map((f) => f.nps).filter((n) => typeof n === 'number'));
  const stars = [1, 2, 3, 4, 5].map((n) => ({ n, people: rated.filter((f) => f.overallRating === n).length }));
  const starName = (n: number) => `${n} star${n === 1 ? '' : 's'}`;

  const parts = PARTS.flatMap(([key, name]) => {
    const value = average(feedbacks.map((f) => SCORE[String(f.ratings?.[key] ?? '').toLowerCase()]).filter(Boolean));
    return value === null ? [] : [{ name, value, label: `${one(value)} of 5` }];
  }).sort((a, b) => b.value - a.value);

  const sessions = events.flatMap((e) => {
    const list = rated.filter((f) => f.eventId === e.id).map((f) => f.overallRating);
    return list.length ? [{ ...e, value: average(list)!, answers: list.length }] : [];
  }).sort((a, b) => a.date.localeCompare(b.date)).slice(-8);

  const areas = tally(feedbacks.map((f) => f.preferredAreas));
  const days = tally(feedbacks.map((f) => f.preferredDays));
  const people = (rows: { name: string; value: number }[]) => rows.map((r) => ({ ...r, label: `${r.value} (${Math.round((r.value / feedbacks.length) * 100)}%)` }));

  return (
    <div className="grid gap-5">
      <Figures items={[
        { label: 'Overall experience', value: `${one(overall)} of 5`, note: `from ${rated.length} answer${rated.length === 1 ? '' : 's'}` },
        { label: 'Happy players', value: `${Math.round((happy / rated.length) * 100)}%`, note: 'gave 4 or 5 stars' },
        { label: 'Would come back', value: back === null ? 'No data' : `${one(back)} of 10`, note: 'on average' },
        { label: 'Would recommend', value: tell === null ? 'No data' : `${one(tell)} of 10`, note: 'on average' },
      ]} />
      <div className="grid gap-5 lg:grid-cols-2">
        <Chart title="Overall experience" note="How many players gave each rating" table={{ head: ['Rating', 'Players'], rows: stars.map((s) => [starName(s.n), s.people]).reverse() }}>
          <Columns label="Overall experience" showValues groups={stars.map((s) => ({ key: String(s.n), tick: starName(s.n), title: starName(s.n), bars: [{ name: 'Players', color: PURPLE, value: s.people }] }))} />
        </Chart>
        {parts.length > 0 && (
          <Chart title="What players rated" note="Average score, best first. Poor is 1, Excellent is 5."><Bars rows={parts} of={5} /></Chart>
        )}
        {areas.length > 0 && (
          <Chart title="Where players want to play" note="Players could pick more than one"><Bars rows={people(areas)} /></Chart>
        )}
        {days.length > 0 && (
          <Chart title="Best days for players" note="Players could pick more than one"><Bars rows={people(days)} /></Chart>
        )}
        {sessions.length > 1 && (
          <div className="lg:col-span-2">
            <Chart title="Rating by event" note={`Average stars, last ${sessions.length} events with feedback`}>
              <Bars of={5} rows={sessions.map((s) => ({ name: `${s.name}, ${short(s.date)}`, value: s.value, label: `${one(s.value)} of 5` }))} />
            </Chart>
          </div>
        )}
      </div>
    </div>
  );
}
