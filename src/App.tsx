import { useMemo, useState } from 'react'
import { EmployeeView } from './components/EmployeeView'
import { ManagerView } from './components/ManagerView'
import { Tabs, type TabId } from './components/Tabs'
import { OPTIONS } from './data/options'
import seedBallotsJson from './data/seedBallots.json'
import {
  computeAgreementBuckets,
  computeBordaScores,
  generateNarrative,
} from './scoring'
import type { Ballot } from './types'

const SEED_BALLOTS = seedBallotsJson as Ballot[]

function App() {
  const [tab, setTab] = useState<TabId>('employee')
  const [priorities, setPriorities] = useState<string[]>([])
  const [deprioritized, setDeprioritized] = useState<string[]>([])
  const [userBallots, setUserBallots] = useState<Ballot[]>([])

  const allBallots = useMemo(
    () => [...SEED_BALLOTS, ...userBallots],
    [userBallots],
  )

  const scores = useMemo(
    () => computeBordaScores(allBallots, OPTIONS),
    [allBallots],
  )
  const agreement = useMemo(
    () => computeAgreementBuckets(allBallots, OPTIONS),
    [allBallots],
  )
  const narrative = useMemo(
    () => generateNarrative(scores, agreement, allBallots, OPTIONS),
    [scores, agreement, allBallots],
  )

  function handleBallotChange(next: {
    priorities: string[]
    deprioritized: string[]
  }) {
    setPriorities(next.priorities)
    setDeprioritized(next.deprioritized)
  }

  function handleSubmit() {
    if (priorities.length < 3) return
    setUserBallots((prev) => [
      ...prev,
      {
        priorities: [...priorities],
        deprioritized: [...deprioritized],
      },
    ])
    setPriorities([])
    setDeprioritized([])
    // Gentle nudge: flip to the manager view so the visitor sees their
    // submission shift the results.
    setTab('manager')
  }

  function handleClear() {
    setPriorities([])
    setDeprioritized([])
  }

  return (
    <div className="min-h-screen text-slate-800">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8 sm:py-12">
        {/* The whole experience lives inside one subtly elevated panel,
            so the header and content feel anchored together rather than
            adrift on the background. The panel is a soft cream (not pure
            white) so the white scene-setter and report cards inside still
            read as distinct surfaces. */}
        <div className="rounded-2xl bg-cream-50/90 shadow-[0_30px_80px_-40px_rgba(120,90,60,0.35),0_8px_24px_-16px_rgba(120,90,60,0.18)] ring-1 ring-black/[0.04]">
          <div className="rounded-t-2xl border-b border-sage-200/70 bg-sage-50/80 px-6 py-2.5 text-center text-sm text-sage-800">
            <strong className="font-semibold">Demo mode.</strong> Multiple
            submissions are enabled so you can explore how different ballots
            shift the priorities.
          </div>

          <div className="px-6 py-12 sm:px-10 sm:py-14">
            <header>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-sage-700">
                A prioritization demo
              </p>
              <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
                Workplace Priorities
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-700">
                A small demo of turning a group's preferences into an
                actionable read. Switch between the two views to experience
                both sides of the conversation.
              </p>
            </header>

            <main className="mt-10">
              <Tabs
                active={tab}
                onChange={setTab}
                managerBadge={userBallots.length}
              />

              {tab === 'employee' ? (
                <EmployeeView
                  priorities={priorities}
                  deprioritized={deprioritized}
                  submittedCount={userBallots.length}
                  onChange={handleBallotChange}
                  onSubmit={handleSubmit}
                  onClear={handleClear}
                />
              ) : (
                <ManagerView
                  scores={scores}
                  agreement={agreement}
                  narrative={narrative}
                  allBallots={allBallots}
                  userBallotCount={userBallots.length}
                />
              )}
            </main>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
