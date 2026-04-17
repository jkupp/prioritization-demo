/**
 * Sanity check: load seedBallots.json, mirror the scoring logic in plain JS,
 * print the output we'd expect in the report. Mirrors src/scoring.ts.
 *
 *   npm run inspect:scoring
 */
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ballots = JSON.parse(
  readFileSync(join(__dirname, '..', 'src', 'data', 'seedBallots.json'), 'utf8'),
)

const OPTION_IDS = [
  'chairs',
  'stipend',
  'commute',
  'core-hours',
  'focus-room',
  'dogs',
  'coffee',
  'socials',
  'monitor',
  'quiet-hours',
]
const LABELS = {
  chairs: 'Ergonomic chairs',
  stipend: 'L&D stipend ($300/yr)',
  commute: 'Commuter benefits',
  'core-hours': 'Core hours 10–2',
  'focus-room': 'Quiet focus room',
  dogs: 'Dog-friendly Fridays',
  coffee: 'Coffee & snacks',
  socials: 'Team social budget',
  monitor: 'Second monitor',
  'quiet-hours': 'Off-hours comms policy',
}
const N = OPTION_IDS.length
const DEPRIORITIZE_PENALTY = 3

// --- Borda with deprioritize penalty ---
const totals = Object.fromEntries(OPTION_IDS.map((id) => [id, 0]))
for (const b of ballots) {
  b.priorities.forEach((id, idx) => {
    if (id in totals) totals[id] += N - idx
  })
  for (const id of b.deprioritized) {
    if (id in totals) totals[id] -= DEPRIORITIZE_PENALTY
  }
}
const scores = OPTION_IDS.map((id) => ({ id, score: totals[id] })).sort(
  (a, b) => b.score - a.score,
)

// --- Agreement buckets ---
const agreement = Object.fromEntries(
  OPTION_IDS.map((id) => [
    id,
    { top3: 0, alsoRanked: 0, deprioritized: 0, unranked: 0 },
  ]),
)
for (const b of ballots) {
  const touched = new Set()
  b.priorities.forEach((id, idx) => {
    if (!(id in agreement)) return
    touched.add(id)
    if (idx < 3) agreement[id].top3++
    else agreement[id].alsoRanked++
  })
  for (const id of b.deprioritized) {
    if (!(id in agreement)) continue
    touched.add(id)
    agreement[id].deprioritized++
  }
  for (const id of OPTION_IDS) {
    if (!touched.has(id)) agreement[id].unranked++
  }
}

// --- Print ---
console.log(`\n=== Headline score ranking (n=${ballots.length}) ===\n`)
console.table(
  scores.map((s, i) => ({
    rank: i + 1,
    item: LABELS[s.id],
    score: s.score,
  })),
)

console.log(`\n=== Agreement buckets ===\n`)
console.table(
  OPTION_IDS.map((id) => {
    const a = agreement[id]
    return {
      item: LABELS[id],
      top3: a.top3,
      alsoRanked: a.alsoRanked,
      deprioritized: a.deprioritized,
      unranked: a.unranked,
    }
  }),
)

// --- Narrative roles ---
const total = ballots.length
const topPriorities = scores
  .slice(0, 3)
  .filter((s) => agreement[s.id].top3 / total >= 0.33)
  .map((s) => s.id)
const divisive = scores
  .filter((s) => {
    const a = agreement[s.id]
    return a.top3 / total >= 0.2 && a.deprioritized / total >= 0.2
  })
  .map((s) => s.id)
const quietConsensus = scores
  .filter((s) => {
    const a = agreement[s.id]
    const anyRanked = a.top3 + a.alsoRanked
    return (
      anyRanked / total >= 0.75 &&
      a.top3 / total < 0.25 &&
      a.deprioritized / total < 0.1 &&
      a.unranked / total < 0.3
    )
  })
  .map((s) => s.id)
const niche = scores
  .filter((s) => {
    const a = agreement[s.id]
    const engaged = a.top3 + a.alsoRanked + a.deprioritized
    return (
      a.unranked / total >= 0.5 &&
      a.deprioritized / total < 0.2 &&
      engaged > 0 &&
      a.top3 / Math.max(1, a.top3 + a.alsoRanked) >= 0.5
    )
  })
  .map((s) => s.id)

const fmt = (ids) => ids.map((id) => LABELS[id]).join(' + ')
console.log(`\n=== Narrative roles ===\n`)
console.log('  top priorities :', topPriorities.length ? fmt(topPriorities) : '(none)')
console.log('  divisive       :', divisive.length ? fmt(divisive) : '(none)')
console.log('  quiet consensus:', quietConsensus.length ? fmt(quietConsensus) : '(none)')
console.log('  niche interest :', niche.length ? fmt(niche) : '(none)')
console.log('')
