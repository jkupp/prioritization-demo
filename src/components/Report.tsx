import type {
  AgreementByOption,
  Narrative,
  ScoreRow,
} from '../scoring'
import type { Ballot } from '../types'
import { AgreementLens } from './AgreementLens'
import { MethodologyNote } from './MethodologyNote'
import { RankedScoreChart } from './RankedScoreChart'

interface Props {
  scores: ScoreRow[]
  agreement: AgreementByOption
  narrative: Narrative
  allBallots: Ballot[]
  userBallotCount: number
}

export function Report({
  scores,
  agreement,
  narrative,
  allBallots,
  userBallotCount,
}: Props) {
  const total = allBallots.length
  return (
    <section
      aria-labelledby="report-heading"
      className="space-y-8 rounded-lg border border-slate-200 bg-white p-6 shadow-sm"
    >
      <div>
        <div className="flex items-baseline justify-between gap-4">
          <h2
            id="report-heading"
            className="font-display text-2xl font-semibold tracking-tight"
          >
            Aggregate priorities
          </h2>
          <span className="text-sm tabular-nums text-slate-600">
            Based on {total} responses
            {userBallotCount > 0
              ? `, including ${userBallotCount} of yours`
              : ''}
            .
          </span>
        </div>
        <p className="mt-4 leading-relaxed text-slate-700">{narrative.text}</p>
      </div>

      <RankedScoreChart scores={scores} highlights={narrative.highlights} />

      <AgreementLens
        scores={scores}
        agreement={agreement}
        totalBallots={total}
      />

      <MethodologyNote />
    </section>
  )
}
