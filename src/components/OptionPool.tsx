import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { OPTIONS_BY_ID } from '../data/options'
import { SortableOptionCard } from './OptionCard'

export const POOL_ID = 'pool'

interface Props {
  /** Ids of options currently in the pool (i.e. not yet ranked). */
  ids: string[]
}

/**
 * Source zone. Items here are unranked. Pool order is not user-meaningful, so
 * we don't reorder within the pool on drag; the SortableContext is only here
 * so dnd-kit treats these items the same as ranked ones for drag purposes.
 */
export function OptionPool({ ids }: Props) {
  const { setNodeRef, isOver } = useDroppable({ id: POOL_ID })

  return (
    <section aria-labelledby="pool-heading" className="flex flex-col">
      <h2
        id="pool-heading"
        className="text-sm font-semibold uppercase tracking-wide text-slate-600"
      >
        Available improvements
      </h2>
      <p className="mt-1 text-sm text-slate-700">
        Drag items from here into your ranking.
      </p>
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <ul
          ref={setNodeRef}
          className={[
            'mt-3 flex flex-1 flex-col gap-2 rounded-lg border p-3',
            isOver
              ? 'border-slate-400 bg-slate-100'
              : 'border-slate-200 bg-slate-50',
          ].join(' ')}
        >
          {ids.length === 0 ? (
            <li className="list-none py-12 text-center text-sm text-slate-500">
              You've moved every option into your ranking.
            </li>
          ) : (
            ids.map((id) => (
              <SortableOptionCard key={id} option={OPTIONS_BY_ID[id]} />
            ))
          )}
        </ul>
      </SortableContext>
    </section>
  )
}
