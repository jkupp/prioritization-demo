export type OptionCategory = 'physical' | 'cultural'

export interface Option {
  id: string
  label: string
  /** Short label used in charts and tight layouts. */
  shortLabel: string
  category: OptionCategory
}

/**
 * A single respondent's ballot, with three distinct signals:
 *   - priorities:   ordered preferences (most → least preferred), min 3
 *   - deprioritized: items the respondent would rather not see funded,
 *                    unordered, max 3
 *   - everything else is unranked and treated as genuinely neutral
 *
 * Splitting "I don't want this" (deprioritized) from "I have no opinion"
 * (unranked) is the point — it lets us detect real polarization instead of
 * conflating indifference with opposition.
 */
export interface Ballot {
  priorities: string[]
  deprioritized: string[]
}
