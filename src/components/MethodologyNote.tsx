/**
 * Collapsible explainer. Kept in the report so viewers can verify the "why"
 * behind the numbers without leaving the page.
 */
export function MethodologyNote() {
  return (
    <details className="group rounded-md border border-slate-200 bg-slate-50 text-sm text-slate-700">
      <summary className="cursor-pointer select-none list-none px-4 py-3 font-medium text-slate-800 group-open:border-b group-open:border-slate-200">
        <span className="mr-2 inline-block transition-transform group-open:rotate-90">
          ▸
        </span>
        How the scores and roles are computed
      </summary>
      <div className="space-y-3 px-4 py-4 leading-relaxed">
        <p>
          <strong className="text-slate-900">Three signals per ballot.</strong>{' '}
          Each ballot carries three distinct signals:{' '}
          <em>priorities</em> (positive, ordered),{' '}
          <em>deprioritized</em> (negative, unordered), and{' '}
          <em>unranked</em> (genuinely neutral). Separating "I don't want
          this" from "I have no opinion" is deliberate — collapsing those two
          signals is what makes a typical ranked-ballot method misread
          polarization as indifference.
        </p>
        <p>
          <strong className="text-slate-900">Scoring.</strong> A rank-1
          priority earns 10 points, rank-2 earns 9, down to rank-10 earning
          1. Each deprioritized item subtracts 3 points from that item's
          total. Unranked items contribute nothing. An item's final score is
          the sum across all ballots and can be negative.
        </p>
        <p>
          <strong className="text-slate-900">Agreement lens.</strong> Shows
          how each item was distributed: <em>top 3</em> (priorities ranks
          1–3), <em>also ranked</em> (priorities ranks 4+),{' '}
          <em>deprioritized</em>, or <em>unranked</em>. A mostly-green bar
          means broad support; a mix of green and rose means genuine
          contention.
        </p>
        <p>
          <strong className="text-slate-900">Narrative roles.</strong>{' '}
          <em>Top priority</em>: top 3 by score with top-3 support on ≥33% of
          ballots. <em>Divisive</em>: prioritized on ≥20% of ballots{' '}
          <em>and</em> deprioritized on ≥20% of ballots — a real measurement
          of polarization, not a guess. <em>Quiet consensus</em>: ranked
          somewhere on ≥75% of ballots, rarely top, rarely opposed — the
          sleeper that broadly earns its keep. <em>Niche interest</em>:
          mostly unranked (genuine indifference) with a passionate minority
          who rank it near the top.
        </p>
        <p className="text-sm text-slate-600">
          Demo note: this app starts with 30 seed ballots, hand-tuned to
          produce all four role patterns. Your submitted ballots are added
          to that pool and shift the results live.
        </p>
      </div>
    </details>
  )
}
