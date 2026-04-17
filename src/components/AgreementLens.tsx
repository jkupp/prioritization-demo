import {
  Bar,
  BarChart,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { AgreementByOption, ScoreRow } from '../scoring'
import { OPTIONS_BY_ID } from '../data/options'

interface Props {
  scores: ScoreRow[]
  agreement: AgreementByOption
  totalBallots: number
}

/**
 * Four buckets per item, as a 100%-stacked horizontal bar:
 *   - Top 3        → emerald    — strong positive signal
 *   - Also ranked  → slate      — mild positive (lower priority, but included)
 *   - Deprioritized → rose      — active negative signal
 *   - Unranked     → light slate — genuinely neutral
 *
 * Sorted the same way as the headline chart above so a viewer can eye-trace
 * a score bar to its agreement profile.
 */
const BUCKET_COLORS = {
  top3: '#10b981', // emerald-500
  alsoRanked: '#94a3b8', // slate-400
  deprioritized: '#f43f5e', // rose-500
  unranked: '#cbd5e1', // slate-300 — bumped up for readability vs. background
}

export function AgreementLens({ scores, agreement, totalBallots }: Props) {
  const total = Math.max(1, totalBallots)
  const data = scores.map((s) => {
    const a = agreement[s.optionId]
    const pct = (n: number) => Math.round((n / total) * 1000) / 10
    return {
      id: s.optionId,
      label: OPTIONS_BY_ID[s.optionId]?.shortLabel ?? s.optionId,
      'Top 3': pct(a.top3),
      'Also ranked': pct(a.alsoRanked),
      Deprioritized: pct(a.deprioritized),
      Unranked: pct(a.unranked),
    }
  })

  return (
    <div>
      <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-600">
        Agreement lens
      </h3>
      <p className="mt-2 text-sm text-slate-600">
        Where each item landed across ballots. Green = prioritized, rose =
        actively deprioritized, slate = ranked lower or left neutral.
      </p>

      <div className="mt-3 h-[420px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            stackOffset="expand"
            margin={{ top: 4, right: 24, left: 0, bottom: 4 }}
          >
            <XAxis
              type="number"
              tickFormatter={(v: number) => `${Math.round(v * 100)}%`}
              tick={{ fontSize: 11, fill: '#64748b' }}
              axisLine={{ stroke: '#cbd5e1' }}
              tickLine={{ stroke: '#cbd5e1' }}
              domain={[0, 1]}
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
              cursor={{ fill: 'rgba(148,163,184,0.12)' }}
              contentStyle={{
                borderRadius: 6,
                border: '1px solid #e2e8f0',
                fontSize: 12,
              }}
              formatter={((v: unknown) => `${v}%`) as never}
            />
            <Legend
              iconType="square"
              wrapperStyle={{ fontSize: 12, paddingTop: 8 }}
            />
            <Bar dataKey="Top 3" stackId="a" fill={BUCKET_COLORS.top3} />
            <Bar
              dataKey="Also ranked"
              stackId="a"
              fill={BUCKET_COLORS.alsoRanked}
            />
            <Bar
              dataKey="Deprioritized"
              stackId="a"
              fill={BUCKET_COLORS.deprioritized}
            />
            <Bar
              dataKey="Unranked"
              stackId="a"
              fill={BUCKET_COLORS.unranked}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
