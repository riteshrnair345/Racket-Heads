import Dialog from './Dialog';

/** One player's feedback. Questions they skipped are left out instead of showing empty boxes. */
export default function FeedbackDetail({ feedback: f, onClose }: { feedback: any; onClose: () => void }) {
  const text = (v: unknown) => (Array.isArray(v) ? v.join(', ') : typeof v === 'string' ? v.trim() : '');
  const answers: [string, string][] = [
    [f.dynamicQuestion || 'Three words to describe it', text(f.dynamicAnswer) || text(f.threeWords)],
    ['Enjoyed most', text(f.enjoyedMost)],
    ['What to improve', text(f.improvements)],
    ['Problems faced', text(f.issuesFaced)],
    ['Final suggestions', text(f.finalSuggestions)],
  ];
  const facts: [string, string][] = [
    ...Object.entries(f.ratings ?? {}).map(([k, v]): [string, string] => { const s = k.replace(/([A-Z])/g, ' $1').toLowerCase(); return [s[0].toUpperCase() + s.slice(1), text(v)]; }),
    ['Matches were fair', text(f.matchesFair)],
    ['Enough time on court', text(f.enoughPlayTime)],
    ['Length of session', text(f.durationAppropriate)],
    ['Wants next', text(f.futureEventsWanted)],
    ['Best days', text(f.preferredDays)],
    ['Best areas', text(f.preferredAreas)],
    ['Heard about us from', text(f.heardFrom)],
  ];
  const sent = new Date(f.submittedAt);
  const answered = answers.filter(([, a]) => a);
  const known = facts.filter(([, a]) => a);

  return (
    <Dialog wide title={f.playerName || 'Anonymous player'} onClose={onClose}
      note={[f.eventName, isNaN(sent.getTime()) ? '' : sent.toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })].filter(Boolean).join(', ')}>
      <dl className="grid grid-cols-3 gap-4 pb-5 border-b border-slate-200">
        {([['Overall', f.overallRating, 5], ['Would come back', f.likelyToAttend, 10], ['Would recommend', f.nps, 10]] as const).map(([label, value, of]) => (
          <div key={label}>
            <dt className="text-sm text-slate-600">{label}</dt>
            <dd className="mt-0.5 text-slate-600"><b className="rh-title text-3xl text-[#24134A]">{value}</b> of {of}</dd>
          </div>
        ))}
      </dl>
      {answered.length > 0 && (
        <dl className="py-5 space-y-4">
          {answered.map(([q, a]) => (
            <div key={q}>
              <dt className="text-sm text-slate-600">{q}</dt>
              <dd className="mt-0.5 text-base text-slate-900 whitespace-pre-wrap [overflow-wrap:anywhere]">{a}</dd>
            </div>
          ))}
        </dl>
      )}
      {known.length > 0 && (
        <dl className={`pt-1 grid sm:grid-cols-2 gap-x-8 text-sm ${answered.length ? 'border-t border-slate-200 pt-4' : 'pt-4'}`}>
          {known.map(([q, a]) => (
            <div key={q} className="flex justify-between gap-4 py-2">
              <dt className="text-slate-600">{q}</dt>
              <dd className="font-semibold text-slate-900 text-right">{a}</dd>
            </div>
          ))}
        </dl>
      )}
    </Dialog>
  );
}
