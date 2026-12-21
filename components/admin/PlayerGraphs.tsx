import { Bars, Chart, Columns, Empty, Figures, PURPLE } from './charts';

export type PlayerFacts = { id: string; name: string; eventsAttended: number; totalRegistrations: number; age?: string; gender?: string; proficiency?: string; duration?: string };

const GENDERS = ['Male', 'Female', 'Other', 'Prefer not to say'];
const LEVELS = ['Beginner', 'Amateur', 'Advanced', 'Professional'];
const YEARS = ['< 1 year', '1-3 years', '3-5 years', '5-10 years', '10+ years'];
const YEARS_NAME: Record<string, string> = { '< 1 year': 'Under 1 year' };
const AGES: [string, number, number][] = [['Under 18', 0, 17], ['18 to 24', 18, 24], ['25 to 34', 25, 34], ['35 to 44', 35, 44], ['45 and over', 45, 200]];
const TIMES: [string, number, number][] = [['Once', 1, 1], ['Twice', 2, 2], ['3 to 5', 3, 5], ['6 to 9', 6, 9], ['10 or more', 10, Infinity]];

export default function PlayerGraphs({ players }: { players: PlayerFacts[] }) {
  if (!players.length) return <Empty>Graphs appear once players have registered.</Empty>;

  /** One chart for one question. Players who never answered it are left out and mentioned in the note. */
  const answers = (order: string[], of: (p: PlayerFacts) => string | undefined, nameOf = (a: string) => a) => {
    const given = players.map((p) => order.find((o) => o.toLowerCase() === (of(p) ?? '').trim().toLowerCase())).filter((a) => a !== undefined);
    const rows = order.map((a) => ({ name: nameOf(a), value: given.filter((g) => g === a).length }));
    const missing = players.length - given.length;
    return {
      total: given.length,
      rows: rows.map((r) => ({ ...r, label: `${r.value} (${Math.round((r.value / Math.max(1, given.length)) * 100)}%)` })),
      note: missing ? `${given.length} of ${players.length} players answered` : `All ${players.length} players`,
    };
  };
  const gender = answers(GENDERS, (p) => p.gender);
  const level = answers(LEVELS, (p) => p.proficiency);
  const years = answers(YEARS, (p) => p.duration, (a) => YEARS_NAME[a] ?? a.replace('-', ' to '));
  const ages = answers(AGES.map(([n]) => n), (p) => { const a = parseInt(p.age ?? '', 10); return AGES.find(([, from, to]) => a >= from && a <= to)?.[0]; });

  const booked = players.filter((p) => p.totalRegistrations > 0);
  const bookings = booked.reduce((n, p) => n + p.totalRegistrations, 0);
  const played = players.filter((p) => p.eventsAttended > 0).length;
  const back = booked.filter((p) => p.totalRegistrations > 1).length;
  const times = TIMES.map(([name, from, to]) => ({ name, value: booked.filter((p) => p.totalRegistrations >= from && p.totalRegistrations <= to).length }));
  const top = [...booked].sort((a, b) => b.totalRegistrations - a.totalRegistrations || b.eventsAttended - a.eventsAttended || a.name.localeCompare(b.name)).slice(0, 10);

  const split = (title: string, d: typeof gender, none: string) => (
    <Chart title={title} note={d.total ? d.note : undefined}>
      {d.total ? <Bars rows={d.rows} /> : <Empty>{none}</Empty>}
    </Chart>
  );

  return (
    <div className="grid gap-5">
      <Figures items={[
        { label: 'Players', value: players.length.toLocaleString('en-IN'), note: 'registered in total' },
        { label: 'Have played', value: played.toLocaleString('en-IN'), note: 'checked in at least once' },
        { label: 'Came back', value: booked.length ? `${Math.round((back / booked.length) * 100)}%` : 'No data', note: 'booked more than once' },
        { label: 'Average', value: booked.length ? (bookings / booked.length).toFixed(1) : 'No data', note: 'bookings a player' },
      ]} />
      <div className="grid gap-5 lg:grid-cols-2">
        {split('Gender', gender, 'Players answer this when they next register.')}
        {split('Playing experience', years, 'No answers yet.')}
        {split('Skill level', level, 'No answers yet.')}
        {split('Age', ages, 'No answers yet.')}
        {booked.length > 0 && <>
          <Chart title="How many times players booked" note="Number of players in each group" table={{ head: ['Booked', 'Players'], rows: times.map((t) => [t.name, t.value]) }}>
            <Columns label="How many times players booked" showValues groups={times.map((t) => ({ key: t.name, tick: t.name, title: `Booked ${t.name.toLowerCase()}${/\d/.test(t.name) ? ' times' : ''}`, bars: [{ name: 'Players', color: PURPLE, value: t.value }] }))} />
          </Chart>
          <Chart title="Who books the most" note={top.length === 10 && booked.length > 10 ? 'Top 10 players' : undefined}>
            <Bars rows={top.map((p) => ({ key: p.id, name: p.name, value: p.totalRegistrations, label: `${p.totalRegistrations}, played ${p.eventsAttended}` }))} />
          </Chart>
        </>}
      </div>
    </div>
  );
}
