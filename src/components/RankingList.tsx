import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { OPTIONS_BY_ID } from '../data/options'
import { SortableOptionCard } from './OptionCard'

export const RANKED_ID = 'ranked'
export const MIN_RANKED = 3

interface Props {
  /** Ids in the user's chosen order, highest-priority first. */
  ids: string[]
}

export function RankingList({ ids }: Props) {
  const { setNodeRef, isOver } = useDroppable({ id: RANKED_ID })
  const short = ids.length < MIN_RANKED
  const shortBy = MIN_RANKED - ids.length

  return (
    <section aria-labelledby="ranked-heading" className="flex flex-col">
      <div className="flex items-baseline justify-between">
        <h2
          id="ranked-heading"
          className="text-sm font-semibold uppercase tracking-wide text-slate-600"
        >
          My priorities
        </h2>
        <span
          className={[
            'text-sm font-medium tabular-nums',
            short ? 'text-amber-700' : 'text-slate-600',
          ].join(' ')}
        >
          {ids.length} / 10
        </span>
      </div>
      <p className="mt-1 text-sm text-slate-700">
        Highest priority at the top. Minimum 3 items to submit.
      </p>
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <ul
          ref={setNodeRef}
          className={[
            'mt-3 flex flex-1 flex-col gap-2 rounded-lg border p-3 transition-colors',
            'min-h-[200px]',
            isOver
              ? 'border-sage-400 bg-sage-50'
              : short
                ? 'border-dashed border-amber-300 bg-amber-50/40'
                : 'border-slate-200 bg-white',
          ].join(' ')}
        >
          {ids.length === 0 ? (
            <li className="list-none py-12 text-center text-sm text-slate-500">
              Drop at least three items here to build your ballot.
            </li>
          ) : (
            ids.map((id, i) => (
              <SortableOptionCard
                key={id}
                option={OPTIONS_BY_ID[id]}
                rank={i + 1}
              />
            ))
          )}
        </ul>
      </SortableContext>
      {short && ids.length > 0 ? (
        <p className="mt-2 text-sm text-amber-800">
          Add {shortBy} more to submit.
        </p>
      ) : null}
    </section>
  )
}
