/**
 * Generates 30 seed ballots in the three-signal shape:
 *   { priorities: string[], deprioritized: string[] }
 *
 * Each item has an appeal profile:
 *   - draw()                — per-voter strength in [0, 1]
 *   - threshold             — strength >= threshold → goes on priorities list
 *   - deprioritizeThreshold — strength <  threshold → goes on deprioritize list
 *   - anything between the two thresholds is left unranked (genuinely neutral)
 *
 * Setting deprioritizeThreshold to 0 means "this item is never actively
 * disliked" (e.g., ergonomic chairs).
 *
 * Archetypes we're engineering:
 *   consensus leaners (chairs, stipend, quiet-hours)
 *   sleeper           (focus-room)
 *   polarizer         (dogs)       — rebuilt around the new signal:
 *                                    fans put it in priorities, detractors
 *                                    actively deprioritize it
 *   long tail         (socials)    — small passionate priorities group,
 *                                    mostly unranked, a few deprioritize
 *
 * Deterministic (seeded PRNG). Re-run after tweaks:
 *   npm run generate:seed
 */
import { writeFileSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))

// ---------- deterministic PRNG (mulberry32) ----------
function mulberry32(seed) {
  return function () {
    let t = (seed += 0x6d2b79f5)
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const rand = mulberry32(42)

function normal(mean, sd) {
  const u1 = Math.max(rand(), 1e-9)
  const u2 = rand()
  const z = Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)
  return mean + z * sd
}
const clamp01 = (x) => Math.min(1, Math.max(0, x))

// ---------- appeal profiles ----------
const profiles = {
  // Consensus-leaner: broadly liked, never actively disliked.
  chairs: {
    threshold: 0.3,
    deprioritizeThreshold: 0,
    draw: () => clamp01(normal(0.72, 0.15)),
  },

  // Hybrid-era fault line: some voters actively deprioritize if they don't
  // commute (remote / walking distance).
  commute: {
    threshold: 0.35,
    deprioritizeThreshold: 0.18,
    draw: () => clamp01(normal(0.52, 0.28)),
  },

  // SLEEPER: moderate mean, tight variance → rarely #1 but often mid-pack,
  // essentially never deprioritized.
  'focus-room': {
    threshold: 0.4,
    deprioritizeThreshold: 0,
    draw: () => clamp01(normal(0.58, 0.12)),
  },

  // Mildly liked perk; a few indifferent/opposed (allergies, diet).
  coffee: {
    threshold: 0.3,
    deprioritizeThreshold: 0.1,
    draw: () => clamp01(normal(0.48, 0.22)),
  },

  // Liked by many, deprioritized by almost no one.
  monitor: {
    threshold: 0.3,
    deprioritizeThreshold: 0.05,
    draw: () => clamp01(normal(0.6, 0.2)),
  },

  // Consensus-leaner: broadly appealing perk.
  stipend: {
    threshold: 0.25,
    deprioritizeThreshold: 0,
    draw: () => clamp01(normal(0.68, 0.18)),
  },

  // Mildly contested process change: some people value flexibility and will
  // actively push back.
  'core-hours': {
    threshold: 0.4,
    deprioritizeThreshold: 0.2,
    draw: () => clamp01(normal(0.48, 0.22)),
  },

  // POLARIZER: bimodal appeal. 40% "love" camp goes on priorities list. The
  // 60% "not for me" camp now has a way to say so — most actively
  // deprioritize, which is exactly what we want the agreement lens to show.
  dogs: {
    threshold: 0.45,
    deprioritizeThreshold: 0.35,
    draw: () => {
      const love = rand() < 0.4
      return love
        ? clamp01(normal(0.85, 0.08))
        : clamp01(normal(0.15, 0.14))
    },
  },

  // LONG TAIL: passionate minority (25%) put it on priorities; most are
  // genuinely indifferent (tightened distribution so most land in the
  // neutral-unranked zone rather than deprioritized). A small handful of
  // introverts still deprioritize.
  socials: {
    threshold: 0.55,
    deprioritizeThreshold: 0.06,
    draw: () => {
      const passionate = rand() < 0.25
      return passionate
        ? clamp01(normal(0.78, 0.12))
        : clamp01(normal(0.3, 0.12))
    },
  },

  // Near-consensus: off-hours communication policy.
  'quiet-hours': {
    threshold: 0.25,
    deprioritizeThreshold: 0,
    draw: () => clamp01(normal(0.74, 0.15)),
  },
}

// ---------- generate ballots ----------
const BALLOT_COUNT = 30
const MIN_PRIORITIES = 3
const MAX_DEPRIORITIZE = 3

const ballots = []
for (let i = 0; i < BALLOT_COUNT; i++) {
  const strengths = Object.entries(profiles).map(([id, p]) => ({
    id,
    strength: p.draw(),
    threshold: p.threshold,
    deprioritizeThreshold: p.deprioritizeThreshold,
  }))

  // Split by threshold
  const priorities = strengths.filter((s) => s.strength >= s.threshold)
  const deprioritized = strengths.filter(
    (s) =>
      s.deprioritizeThreshold > 0 && s.strength < s.deprioritizeThreshold,
  )

  // Ensure priorities has at least MIN_PRIORITIES by pulling up from the
  // "unranked-but-not-deprioritized" middle (items between their
  // deprioritize and priority thresholds).
  if (priorities.length < MIN_PRIORITIES) {
    const inMiddle = strengths.filter(
      (s) => s.strength < s.threshold && !deprioritized.includes(s),
    )
    const need = MIN_PRIORITIES - priorities.length
    const promoted = inMiddle
      .sort((a, b) => b.strength - a.strength)
      .slice(0, need)
    priorities.push(...promoted)
  }

  // Cap deprioritize at MAX_DEPRIORITIZE, keeping the most strongly-opposed.
  const cappedDeprioritized =
    deprioritized.length > MAX_DEPRIORITIZE
      ? deprioritized.sort((a, b) => a.strength - b.strength).slice(0, MAX_DEPRIORITIZE)
      : deprioritized

  // Order priorities highest-strength first
  priorities.sort((a, b) => b.strength - a.strength)

  ballots.push({
    priorities: priorities.map((s) => s.id),
    deprioritized: cappedDeprioritized.map((s) => s.id),
  })
}

// ---------- write output ----------
const outPath = join(__dirname, '..', 'src', 'data', 'seedBallots.json')
mkdirSync(dirname(outPath), { recursive: true })
writeFileSync(outPath, JSON.stringify(ballots, null, 2) + '\n')

// ---------- sanity summary ----------
const stats = {}
for (const b of ballots) {
  b.priorities.forEach((id, idx) => {
    stats[id] ??= {
      inPriorities: 0,
      sumRank: 0,
      top3: 0,
      deprioritized: 0,
    }
    stats[id].inPriorities++
    stats[id].sumRank += idx + 1
    if (idx < 3) stats[id].top3++
  })
  b.deprioritized.forEach((id) => {
    stats[id] ??= {
      inPriorities: 0,
      sumRank: 0,
      top3: 0,
      deprioritized: 0,
    }
    stats[id].deprioritized++
  })
}

console.log(`\nWrote ${BALLOT_COUNT} ballots → ${outPath}\n`)
console.table(
  Object.keys(profiles).map((id) => {
    const s = stats[id] ?? {
      inPriorities: 0,
      sumRank: 0,
      top3: 0,
      deprioritized: 0,
    }
    const unranked = BALLOT_COUNT - s.inPriorities - s.deprioritized
    return {
      id,
      inPriorities: s.inPriorities,
      top3: s.top3,
      meanRank: s.inPriorities ? (s.sumRank / s.inPriorities).toFixed(2) : '—',
      deprioritized: s.deprioritized,
      unranked,
    }
  }),
)
