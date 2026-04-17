import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { Option } from '../types'

interface BodyProps {
  option: Option
  /** 1-based rank to display in a badge. Omit for the pool. */
  rank?: number
  /** Dim the card to indicate its original slot while it's being dragged. */
  dim?: boolean
  /** Slight elevation when the card is in the drag overlay. */
  elevated?: boolean
}

/**
 * Purely visual card body. Shared by the sortable card and the drag overlay,
 * so the card you're dragging looks identical to its resting state.
 */
export function OptionCardBody({ option, rank, dim, elevated }: BodyProps) {
  return (
    <div
      className={[
        'flex items-center gap-3 rounded-md border bg-white px-3 py-2.5',
        'border-slate-200 select-none',
        elevated ? 'shadow-lg ring-1 ring-slate-300' : 'shadow-sm',
        dim ? 'opacity-40' : '',
      ].join(' ')}
    >
      {rank !== undefined ? (
        <span
          aria-hidden="true"
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sage-600 text-xs font-semibold text-white"
        >
          {rank}
        </span>
      ) : (
        <span
          aria-hidden="true"
          className="flex h-7 w-7 shrink-0 items-center justify-center text-slate-400"
        >
          <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
            <circle cx="6" cy="5" r="1.3" />
            <circle cx="14" cy="5" r="1.3" />
            <circle cx="6" cy="10" r="1.3" />
            <circle cx="14" cy="10" r="1.3" />
            <circle cx="6" cy="15" r="1.3" />
            <circle cx="14" cy="15" r="1.3" />
          </svg>
        </span>
      )}
      <div className="min-w-0 flex-1">
        <div className="text-sm leading-snug text-slate-900">
          {option.label}
        </div>
        <div className="mt-0.5 text-xs capitalize text-slate-600">
          {option.category}
        </div>
      </div>
    </div>
  )
}

interface SortableProps {
  option: Option
  rank?: number
}

/**
 * Sortable wrapper around OptionCardBody. Used inside both the pool and the
 * ranking list — the DndContext decides which container each id belongs to.
 */
export function SortableOptionCard({ option, rank }: SortableProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: option.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <li
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="touch-none cursor-grab list-none active:cursor-grabbing"
    >
      <OptionCardBody option={option} rank={rank} dim={isDragging} />
    </li>
  )
}
