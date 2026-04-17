import type { Option } from '../types'

/**
 * The ten fixed improvement options.
 * Order here is the default display order in the option pool; it does NOT
 * imply any preference ranking. Alternating physical / cultural reduces the
 * chance a viewer reads the pool order as a hint.
 */
export const OPTIONS: Option[] = [
  {
    id: 'chairs',
    category: 'physical',
    label: 'Upgraded ergonomic chairs at every desk',
    shortLabel: 'Ergonomic chairs',
  },
  {
    id: 'stipend',
    category: 'cultural',
    label: 'Annual $300 learning & development stipend per employee',
    shortLabel: 'L&D stipend ($300/yr)',
  },
  {
    id: 'commute',
    category: 'physical',
    label: 'Pre-tax commuter benefits (transit / parking / bike)',
    shortLabel: 'Commuter benefits',
  },
  {
    id: 'core-hours',
    category: 'cultural',
    label: 'Core collaboration hours (10–2), flexible outside of that',
    shortLabel: 'Core hours 10–2',
  },
  {
    id: 'focus-room',
    category: 'physical',
    label: 'Dedicated quiet / focus room',
    shortLabel: 'Quiet focus room',
  },
  {
    id: 'dogs',
    category: 'cultural',
    label: 'Dog-friendly office Fridays',
    shortLabel: 'Dog-friendly Fridays',
  },
  {
    id: 'coffee',
    category: 'physical',
    label: 'Better coffee, tea, and snack bar',
    shortLabel: 'Coffee & snacks',
  },
  {
    id: 'socials',
    category: 'cultural',
    label: 'Monthly team social budget ($50/person)',
    shortLabel: 'Team social budget',
  },
  {
    id: 'monitor',
    category: 'physical',
    label: 'Second monitor for every workstation',
    shortLabel: 'Second monitor',
  },
  {
    id: 'quiet-hours',
    category: 'cultural',
    label: 'No electronic communications between 8pm–7am, weekends, or holidays',
    shortLabel: 'Off-hours comms policy',
  },
]

export const OPTION_IDS = OPTIONS.map((o) => o.id)
export const OPTIONS_BY_ID: Record<string, Option> = Object.fromEntries(
  OPTIONS.map((o) => [o.id, o]),
)
