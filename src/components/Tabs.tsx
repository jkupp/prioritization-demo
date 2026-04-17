export type TabId = 'employee' | 'manager'

interface Props {
  active: TabId
  onChange: (tab: TabId) => void
  managerBadge?: number
}

/**
 * Accessible tab bar. Two modes: Employee (input) and Manager (analysis).
 * A small count badge on the Manager tab creates a gentle pull after the
 * visitor submits their first ballot.
 */
export function Tabs({ active, onChange, managerBadge }: Props) {
  return (
    <div
      role="tablist"
      aria-label="View"
      className="flex gap-6 border-b border-slate-200"
    >
      <TabButton
        id="employee"
        label="Employee view"
        active={active === 'employee'}
        onClick={() => onChange('employee')}
      />
      <TabButton
        id="manager"
        label="Manager view"
        active={active === 'manager'}
        onClick={() => onChange('manager')}
        badge={managerBadge}
      />
    </div>
  )
}

function TabButton({
  id,
  label,
  active,
  onClick,
  badge,
}: {
  id: TabId
  label: string
  active: boolean
  onClick: () => void
  badge?: number
}) {
  return (
    <button
      type="button"
      role="tab"
      id={`tab-${id}`}
      aria-selected={active}
      aria-controls={`panel-${id}`}
      tabIndex={active ? 0 : -1}
      onClick={onClick}
      className={`relative -mb-px border-b-2 px-1 py-3 text-sm font-medium transition-colors ${
        active
          ? 'border-sage-600 text-sage-800'
          : 'border-transparent text-slate-600 hover:text-slate-900'
      }`}
    >
      {label}
      {badge && badge > 0 ? (
        <span
          key={badge}
          className={`badge-pulse ml-2 inline-flex min-w-[1.25rem] items-center justify-center rounded-full px-1.5 py-0.5 text-xs font-semibold ${
            active
              ? 'bg-sage-100 text-sage-800'
              : 'bg-sage-100 text-sage-800'
          }`}
        >
          {badge}
        </span>
      ) : null}
    </button>
  )
}
