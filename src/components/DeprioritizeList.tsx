import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { OPTIONS_BY_ID } from '../data/options'
import { SortableOptionCard } from './OptionCard'

export const DEPRIORITIZE_ID = 'deprioritize'
export const MAX_DEPRIORITIZED = 3

interface Props {
  ids: string[]
}

/**
 * Negative-signal zone. Items here explicitly indicate "I'd rather not see
 * this funded." Order within this zone is not meaningful (unlike the
 * priorities list) — order is visual only; scoring applies the same penalty
 * to every item here.
 */
export function DeprioritizeList({ ids }: Props) {
  const { setNodeRef, isOver } = useDroppable({ id: DEPRIORITIZE_ID })
  const full = ids.length >= MAX_DEPRIORITIZED

  return (
    <section aria-labelledby="deprioritize-heading" className="flex flex-col">
      <div className="flex items-baseline justify-between">
        <h2
          id="deprioritize-heading"
          className="text-sm font-semibold uppercase tracking-wide text-slate-600"
        >
          Deprioritize
        </h2>
        <span className="text-sm font-medium tabular-nums text-slate-600">
          {ids.length} / {MAX_DEPRIORITIZED}
        </span>
      </div>
      <p className="mt-1 text-sm text-slate-700">
        Optional. Drop up to {MAX_DEPRIORITIZED} items here to say you'd
        rather these weren't funded.
      </p>
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <ul
          ref={setNodeRef}
          className={[
            'mt-3 flex min-h-[120px] flex-1 flex-col gap-2 rounded-lg border p-3 transition-colors',
            isOver
              ? full
                ? 'border-rose-300 bg-rose-100/60'
                : 'border-rose-400 bg-rose-50'
              : 'border-dashed border-rose-200 bg-rose-50/40',
          ].join(' ')}
        >
          {ids.length === 0 ? (
            <li className="list-none py-6 text-center text-sm text-slate-500">
              Optional.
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
