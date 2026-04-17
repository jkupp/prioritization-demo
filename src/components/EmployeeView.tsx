import { BallotBuilder } from './BallotBuilder'
import { SubmitBar } from './SubmitBar'

interface Props {
  priorities: string[]
  deprioritized: string[]
  submittedCount: number
  onChange: (next: { priorities: string[]; deprioritized: string[] }) => void
  onSubmit: () => void
  onClear: () => void
}

/**
 * Employee-facing panel. The scene-setter anchors the viewer in the role
 * before they touch anything — this is what fixes the 10-second test.
 */
export function EmployeeView({
  priorities,
  deprioritized,
  submittedCount,
  onChange,
  onSubmit,
  onClear,
}: Props) {
  return (
    <div
      role="tabpanel"
      id="panel-employee"
      aria-labelledby="tab-employee"
      className="mt-8"
    >
      <div className="rounded-lg border border-slate-200 bg-white p-5">
        <p className="text-sm font-semibold uppercase tracking-[0.12em] text-sage-700">
          You're an employee
        </p>
        <p className="mt-2 text-base leading-relaxed text-slate-700">
          You work at a 60-person company. Your office manager has a small
          annual budget for workplace improvements and wants to know where it
          should go. Drag at least three items into{' '}
          <em className="font-medium not-italic text-slate-900">
            My priorities
          </em>
          , with your top choice at the top. Optionally deprioritize up to
          three you'd rather not see funded. Everything else stays neutral.
        </p>
      </div>

      <div className="mt-6">
        <BallotBuilder
          priorities={priorities}
          deprioritized={deprioritized}
          onChange={onChange}
        />
        <SubmitBar
          priorityCount={priorities.length}
          deprioritizeCount={deprioritized.length}
          submittedCount={submittedCount}
          onSubmit={onSubmit}
          onClear={onClear}
        />
      </div>
    </div>
  )
}
