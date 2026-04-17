import type { Ballot, Option } from './types'

/**
 * Scoring engine — pure functions only. No React, no side effects.
 *
 * Three signals per ballot:
 *   - priorities   → positive Borda-style points (rank 1 = N, rank 2 = N-1, …)
 *   - deprioritized → fixed negative weight per item (see DEPRIORITIZE_PENALTY)
 *   - unranked     → zero (genuinely neutral)
 *
 * The value of the three-signal model is that it separates "I don't want
 * this" from "I have no opinion," which lets us detect real polarization in
 * the narrative instead of mistaking indifference for opposition.
 */

/** Points subtracted from an item's score for each ballot that deprioritizes it. */
export const DEPRIORITIZE_PENALTY = 3

export interface ScoreRow {
  optionId: string
  /** Sum of positive and negative contributions. Can be negative. */
  score: number
  /** Score normalized to [0, 1] against the max positive score, for chart scaling. */
  normalized: number
}

export interface AgreementBuckets {
  /** Ranked 1–3 on the priorities list. */
  top3: number
  /** Ranked 4 or lower on the priorities list. */
  alsoRanked: number
  /** Placed in the deprioritize list. */
  deprioritized: number
  /** Neither prioritized nor deprioritized. */
  unranked: number
}

export type AgreementByOption = Record<string, AgreementBuckets>

// --- Borda-with-deprioritize scoring ---------------------------------------

export function computeBordaScores(
  ballots: Ballot[],
  options: Option[],
): ScoreRow[] {
  const N = options.length
  const totals: Record<string, number> = Object.fromEntries(
    options.map((o) => [o.id, 0]),
  )

  for (const ballot of ballots) {
    ballot.priorities.forEach((id, idx) => {
      if (id in totals) totals[id] += N - idx
    })
    for (const id of ballot.deprioritized) {
      if (id in totals) totals[id] -= DEPRIORITIZE_PENALTY
    }
  }

  const rows = options.map((o) => ({
    optionId: o.id,
    score: totals[o.id],
    normalized: 0,
  }))

  const maxScore = Math.max(1, ...rows.map((r) => r.score))
  for (const r of rows) r.normalized = r.score / maxScore

  rows.sort((a, b) => b.score - a.score)
  return rows
}

// --- Agreement buckets -----------------------------------------------------

export function computeAgreementBuckets(
  ballots: Ballot[],
  options: Option[],
): AgreementByOption {
  const out: AgreementByOption = Object.fromEntries(
    options.map((o) => [
      o.id,
      { top3: 0, alsoRanked: 0, deprioritized: 0, unranked: 0 },
    ]),
  )

  for (const ballot of ballots) {
    const touched = new Set<string>()
    ballot.priorities.forEach((id, idx) => {
      if (!(id in out)) return
      touched.add(id)
      if (idx < 3) out[id].top3++
      else out[id].alsoRanked++
    })
    for (const id of ballot.deprioritized) {
      if (!(id in out)) continue
      touched.add(id)
      out[id].deprioritized++
    }
    for (const o of options) {
      if (!touched.has(o.id)) out[o.id].unranked++
    }
  }

  return out
}

// --- Narrative generator ---------------------------------------------------

export interface Narrative {
  text: string
  highlights: {
    topPriorities: string[]
    divisive: string[]
    nicheInterest: string[]
    quietConsensus: string[]
  }
}

export function generateNarrative(
  scores: ScoreRow[],
  agreement: AgreementByOption,
  ballots: Ballot[],
  options: Option[],
): Narrative {
  const byId: Record<string, Option> = Object.fromEntries(
    options.map((o) => [o.id, o]),
  )
  const total = ballots.length || 1

  // Top priorities: the top 2–3 by score, only if they have broad top-3 support.
  const topPriorities = scores
    .slice(0, 3)
    .filter((s) => agreement[s.optionId].top3 / total >= 0.33)
    .map((s) => s.optionId)

  // Divisive: visible support AND visible active opposition — the three-signal
  // model makes this a real measurement rather than an inference from spread.
  const divisive = scores
    .filter((s) => {
      const a = agreement[s.optionId]
      return a.top3 / total >= 0.2 && a.deprioritized / total >= 0.2
    })
    .map((s) => s.optionId)

  // Quiet consensus (sleeper): lands somewhere on most ballots, rarely top,
  // rarely opposed, rarely unranked.
  const quietConsensus = scores
    .filter((s) => {
      const a = agreement[s.optionId]
      const anyRanked = a.top3 + a.alsoRanked
      return (
        anyRanked / total >= 0.75 &&
        a.top3 / total < 0.25 &&
        a.deprioritized / total < 0.1 &&
        a.unranked / total < 0.3
      )
    })
    .map((s) => s.optionId)

  // Niche interest: mostly unranked, few active opposers, but those who rank
  // it rank it high. "Mostly unranked" now genuinely means indifferent.
  const nicheInterest = scores
    .filter((s) => {
      const a = agreement[s.optionId]
      const engaged = a.top3 + a.alsoRanked + a.deprioritized
      return (
        a.unranked / total >= 0.5 &&
        a.deprioritized / total < 0.2 &&
        engaged > 0 &&
        a.top3 / Math.max(1, a.top3 + a.alsoRanked) >= 0.5
      )
    })
    .map((s) => s.optionId)

  const sentences: string[] = []
  const names = (ids: string[]) =>
    formatList(ids.map((id) => byId[id]?.shortLabel ?? id))

  if (topPriorities.length === 1) {
    sentences.push(
      `${names(topPriorities)} emerged as the clear top priority, placed in the top three by most respondents.`,
    )
  } else if (topPriorities.length > 1) {
    sentences.push(
      `${names(topPriorities)} emerged as top priorities, each placed in the top three by a majority of respondents.`,
    )
  } else {
    sentences.push(
      `No single item dominated — the headline scores are tightly clustered, suggesting no strong consensus yet.`,
    )
  }

  if (divisive.length > 0) {
    sentences.push(
      `${capitalize(names(divisive))} split the group — a notable share prioritized ${divisive.length > 1 ? 'them' : 'it'}, while another notable share actively deprioritized ${divisive.length > 1 ? 'them' : 'it'}.`,
    )
  }

  if (quietConsensus.length > 0) {
    sentences.push(
      `${capitalize(names(quietConsensus))} drew quiet, broad support — rarely anyone's first choice, but consistently on the ballot and rarely opposed.`,
    )
  }

  if (nicheInterest.length > 0) {
    sentences.push(
      `${capitalize(names(nicheInterest))} reflected a passionate minority — most respondents were indifferent, but those who cared placed ${nicheInterest.length > 1 ? 'them' : 'it'} near the top.`,
    )
  }

  return {
    text: sentences.join(' '),
    highlights: {
      topPriorities,
      divisive,
      nicheInterest,
      quietConsensus,
    },
  }
}

// --- helpers ---------------------------------------------------------------

function formatList(items: string[]): string {
  if (items.length === 0) return ''
  if (items.length === 1) return items[0]
  if (items.length === 2) return `${items[0]} and ${items[1]}`
  return `${items.slice(0, -1).join(', ')}, and ${items[items.length - 1]}`
}

function capitalize(s: string): string {
  return s.length ? s[0].toUpperCase() + s.slice(1) : s
}
