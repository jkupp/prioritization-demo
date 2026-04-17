import { useState } from 'react'
import {
  DndContext,
  type DragEndEvent,
  type DragStartEvent,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  arrayMove,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable'
import { OPTIONS, OPTIONS_BY_ID, OPTION_IDS } from '../data/options'
import { OptionPool, POOL_ID } from './OptionPool'
import { RankingList, RANKED_ID } from './RankingList'
import {
  DeprioritizeList,
  DEPRIORITIZE_ID,
  MAX_DEPRIORITIZED,
} from './DeprioritizeList'
import { OptionCardBody } from './OptionCard'

interface Props {
  priorities: string[]
  deprioritized: string[]
  onChange: (next: { priorities: string[]; deprioritized: string[] }) => void
}

type ZoneId = typeof POOL_ID | typeof RANKED_ID | typeof DEPRIORITIZE_ID

/**
 * Orchestrates drag-and-drop across three zones: pool, priorities, deprioritize.
 * State ownership stays in App. Drops are finalized on drag-end only, which
 * keeps the cross-container logic simple without sacrificing the in-list
 * sliding feel (SortableContext handles that within each zone for free).
 *
 * Rules:
 *   - Priorities list is ordered; rank position matters.
 *   - Deprioritize list is unordered; capped at MAX_DEPRIORITIZED.
 *   - Pool order is not meaningful; drags within the pool are no-ops.
 *   - Attempting to drop into a full deprioritize list cancels the move.
 */
export function BallotBuilder({ priorities, deprioritized, onChange }: Props) {
  const [activeId, setActiveId] = useState<string | null>(null)
  const poolIds = OPTIONS.filter(
    (o) => !priorities.includes(o.id) && !deprioritized.includes(o.id),
  ).map((o) => o.id)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  )

  function zoneOfItem(id: string): ZoneId | null {
    if (priorities.includes(id)) return RANKED_ID
    if (deprioritized.includes(id)) return DEPRIORITIZE_ID
    if (OPTION_IDS.includes(id)) return POOL_ID
    return null
  }

  function zoneOfOver(id: string): ZoneId | null {
    if (id === RANKED_ID || id === POOL_ID || id === DEPRIORITIZE_ID) {
      return id as ZoneId
    }
    return zoneOfItem(id)
  }

  function handleDragStart(e: DragStartEvent) {
    setActiveId(String(e.active.id))
  }

  function handleDragEnd(e: DragEndEvent) {
    setActiveId(null)
    const { active, over } = e
    if (!over) return

    const activeId = String(active.id)
    const overId = String(over.id)
    const fromZone = zoneOfItem(activeId)
    const toZone = zoneOfOver(overId)
    if (!fromZone || !toZone) return

    // Build the next state starting from current, then apply the move.
    const nextPriorities = [...priorities]
    const nextDeprioritized = [...deprioritized]

    // Remove from source
    const removeFrom = (zone: ZoneId) => {
      if (zone === RANKED_ID) {
        const i = nextPriorities.indexOf(activeId)
        if (i >= 0) nextPriorities.splice(i, 1)
      } else if (zone === DEPRIORITIZE_ID) {
        const i = nextDeprioritized.indexOf(activeId)
        if (i >= 0) nextDeprioritized.splice(i, 1)
      }
      // pool: nothing to remove; dragging from pool just means inserting elsewhere
    }

    // Same-zone cases first (reorder or no-op)
    if (fromZone === toZone) {
      if (fromZone === RANKED_ID) {
        const overIsContainer = overId === RANKED_ID
        const oldIdx = priorities.indexOf(activeId)
        const newIdx = overIsContainer
          ? priorities.length - 1
          : priorities.indexOf(overId)
        if (oldIdx !== -1 && newIdx !== -1 && oldIdx !== newIdx) {
          onChange({
            priorities: arrayMove(priorities, oldIdx, newIdx),
            deprioritized,
          })
        }
      }
      // Pool and deprioritize are unordered — within-zone drags are no-ops.
      return
    }

    // Cross-zone: remove from source, then insert in destination (with checks)
    removeFrom(fromZone)

    if (toZone === RANKED_ID) {
      const overIsContainer = overId === RANKED_ID
      const insertAt = overIsContainer
        ? nextPriorities.length
        : // When moving into priorities by dropping on an existing priority,
          // compute index from the already-mutated list.
          (() => {
            const idx = nextPriorities.indexOf(overId)
            return idx === -1 ? nextPriorities.length : idx
          })()
      nextPriorities.splice(insertAt, 0, activeId)
      onChange({
        priorities: nextPriorities,
        deprioritized: nextDeprioritized,
      })
      return
    }

    if (toZone === DEPRIORITIZE_ID) {
      if (nextDeprioritized.length >= MAX_DEPRIORITIZED) {
        // Deprioritize zone is full — cancel the move, keep original state.
        return
      }
      nextDeprioritized.push(activeId)
      onChange({
        priorities: nextPriorities,
        deprioritized: nextDeprioritized,
      })
      return
    }

    if (toZone === POOL_ID) {
      // Already removed from source; pool just holds whatever isn't in the
      // other two zones, so no further action needed.
      onChange({
        priorities: nextPriorities,
        deprioritized: nextDeprioritized,
      })
      return
    }
  }

  const activeOption = activeId ? OPTIONS_BY_ID[activeId] : null
  const activeRank =
    activeId && priorities.includes(activeId)
      ? priorities.indexOf(activeId) + 1
      : undefined

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => setActiveId(null)}
    >
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <OptionPool ids={poolIds} />
        <div className="flex flex-col gap-6">
          <RankingList ids={priorities} />
          <DeprioritizeList ids={deprioritized} />
        </div>
      </div>
      <DragOverlay>
        {activeOption ? (
          <OptionCardBody
            option={activeOption}
            rank={activeRank}
            elevated
          />
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}
