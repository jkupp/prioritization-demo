import type { Narrative } from '../scoring'

/**
 * Narrative role assigned to an option, used for colour-coding in the charts.
 * An item is assigned at most one role; when multiple would apply we pick
 * the more informative one (divisive > niche > quiet > top > none).
 */
export type Archetype =
  | 'divisive'
  | 'niche'
  | 'quiet'
  | 'topPriority'
  | 'none'

export const ARCHETYPE_COLOR: Record<Archetype, string> = {
  divisive: '#f59e0b', // amber-500
  niche: '#a855f7', // purple-500
  quiet: '#14b8a6', // teal-500
  topPriority: '#4f6d4e', // sage-600
  none: '#94a3b8', // slate-400
}

export const ARCHETYPE_LABEL: Record<Archetype, string> = {
  divisive: 'Divisive',
  niche: 'Niche interest',
  quiet: 'Quiet consensus',
  topPriority: 'Top priority',
  none: 'Mid-pack',
}

export function archetypeFor(
  optionId: string,
  highlights: Narrative['highlights'],
): Archetype {
  if (highlights.divisive.includes(optionId)) return 'divisive'
  if (highlights.nicheInterest.includes(optionId)) return 'niche'
  if (highlights.quietConsensus.includes(optionId)) return 'quiet'
  if (highlights.topPriorities.includes(optionId)) return 'topPriority'
  return 'none'
}
