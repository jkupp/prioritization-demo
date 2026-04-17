import { MIN_RANKED } from './RankingList'

interface Props {
  priorityCount: number
  deprioritizeCount: number
  submittedCount: number
  onSubmit: () => void
  onClear: () => void
}

export function SubmitBar({
  priorityCount,
  deprioritizeCount,
  submittedCount,
  onSubmit,
  onClear,
}: Props) {
  const canSubmit = priorityCount >= MIN_RANKED
  const totalOnBallot = priorityCount + deprioritizeCount
  const shortBy = Math.max(0, MIN_RANKED - priorityCount)

  let status: string
  if (totalOnBallot === 0 && submittedCount === 0) {
    status = 'Build your ballot to add your voice to the results.'
  } else if (totalOnBallot === 0) {
    status = 'Build another ballot to see the results shift further.'
  } else if (!canSubmit) {
    status = `Add ${shortBy} more priorit${shortBy === 1 ? 'y' : 'ies'} to meet the 3-item minimum.`
  } else {
    status = 'Ready to submit.'
  }

  return (
    <div className="mt-6 flex flex-col gap-3 rounded-lg border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-col gap-1">
        <p className="text-sm text-slate-700">{status}</p>
        {submittedCount > 0 ? (
          <p className="text-sm text-slate-600">
            You've submitted {submittedCount}{' '}
            {submittedCount === 1 ? 'ballot' : 'ballots'} so far.
          </p>
        ) : null}
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={onClear}
          disabled={totalOnBallot === 0}
          className="rounded-md border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Clear
        </button>
        <button
          type="button"
          onClick={onSubmit}
          disabled={!canSubmit}
          className="rounded-md bg-sage-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-sage-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          Submit ballot
        </button>
      </div>
    </div>
  )
}
