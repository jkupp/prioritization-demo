import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { ScoreRow, Narrative } from '../scoring'
import { OPTIONS_BY_ID } from '../data/options'
import {
  ARCHETYPE_COLOR,
  ARCHETYPE_LABEL,
  archetypeFor,
  type Archetype,
} from './archetypes'

interface Props {
  scores: ScoreRow[]
  highlights: Narrative['highlights']
}

/**
 * Headline view: ranked horizontal bar chart of Borda scores.
 * Bars are coloured by archetype (divisive / niche / quiet / top priority)
 * so a viewer can connect the narrative roles to the score shape at a glance.
 */
export function RankedScoreChart({ scores, highlights }: Props) {
  const data = scores.map((s) => ({
    id: s.optionId,
    label: OPTIONS_BY_ID[s.optionId]?.shortLabel ?? s.optionId,
    score: s.score,
    archetype: archetypeFor(s.optionId, highlights),
  }))

  // Which archetypes actually appear in this data — drives the legend.
  const rolesPresent = Array.from(
    new Set(data.map((d) => d.archetype)),
  ) as Archetype[]
  // Preserve a stable legend order.
  const legendOrder: Archetype[] = [
    'topPriority',
    'quiet',
    'divisive',
    'niche',
    'none',
  ]
  const legend = legendOrder.filter((a) => rolesPresent.includes(a))

  return (
    <div>
      <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-600">
        Headline priorities
      </h3>
      <p className="mt-2 text-sm text-slate-600">
        Rank-weighted score across all ballots. Higher bars = broader and
        stronger support.
      </p>

      <div className="mt-3 h-[380px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 4, right: 24, left: 0, bottom: 4 }}
          >
            <XAxis
              type="number"
              tick={{ fontSize: 11, fill: '#64748b' }}
              axisLine={{ stroke: '#cbd5e1' }}
              tickLine={{ stroke: '#cbd5e1' }}
            />
            <YAxis
              type="category"
              dataKey="label"
              width={170}
              tick={{ fontSize: 12, fill: '#334155' }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: 'rgba(148,163,184,0.15)' }}
              contentStyle={{
                borderRadius: 6,
                border: '1px solid #e2e8f0',
                fontSize: 12,
              }}
              formatter={((value: unknown, _name: unknown, entry: unknown) => {
                const arch = (entry as { payload?: { archetype?: Archetype } })
                  ?.payload?.archetype
                return [
                  String(value),
                  `Score${arch ? ` (${ARCHETYPE_LABEL[arch]})` : ''}`,
                ]
              }) as never}
            />
            <Bar dataKey="score" radius={[0, 4, 4, 0]}>
              {data.map((d) => (
                <Cell key={d.id} fill={ARCHETYPE_COLOR[d.archetype]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-700">
        {legend.map((a) => (
          <li key={a} className="flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="inline-block h-2.5 w-2.5 rounded-sm"
              style={{ backgroundColor: ARCHETYPE_COLOR[a] }}
            />
            {ARCHETYPE_LABEL[a]}
          </li>
        ))}
      </ul>
    </div>
  )
}
