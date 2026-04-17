import type { AgreementByOption, Narrative, ScoreRow } from '../scoring'
import type { Ballot } from '../types'
import { Report } from './Report'

interface Props {
  scores: ScoreRow[]
  agreement: AgreementByOption
  narrative: Narrative
  allBallots: Ballot[]
  userBallotCount: number
}

/**
 * Manager-facing panel. Scene-setter names the role and the number of
 * respondents so the report below reads as the answer to a real question.
 */
export function ManagerView({
  scores,
  agreement,
  narrative,
  allBallots,
  userBallotCount,
}: Props) {
  const total = allBallots.length
  return (
    <div
      role="tabpanel"
      id="panel-manager"
      aria-labelledby="tab-manager"
      className="mt-8 space-y-6"
    >
      <div className="rounded-lg border border-slate-200 bg-white p-5">
        <p className="text-sm font-semibold uppercase tracking-[0.12em] text-sage-700">
          You're the office manager
        </p>
        <p className="mt-2 text-base leading-relaxed text-slate-700">
          {total} {total === 1 ? 'employee has' : 'employees have'} weighed in
          on what they'd most like to see funded this year. Below: a headline
          score, an agreement lens that separates consensus from contention,
          and a short read of the overall pattern.
        </p>
      </div>

      <Report
        scores={scores}
        agreement={agreement}
        narrative={narrative}
        allBallots={allBallots}
        userBallotCount={userBallotCount}
      />
    </div>
  )
}
