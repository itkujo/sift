import { Table2, Columns3, FileCode } from 'lucide-react'

const VIEWS = [
  { id: 'table', label: 'Table', Icon: Table2 },
  { id: 'columns', label: 'Columns', Icon: Columns3 },
  { id: 'raw', label: 'Raw', Icon: FileCode },
]

/**
 * Segmented switcher for the three viewing modes.
 * Also handles keyboard shortcuts 1/2/3 via parent.
 */
export default function ViewSwitcher({ value, onChange }) {
  return (
    <div className="hairline-b bg-surface">
      <div className="mx-auto max-w-[1440px] px-6 py-3 sm:px-8">
        <div
          role="tablist"
          aria-label="Select view"
          className="hairline inline-flex items-center rounded-md bg-surface-raised p-0.5"
        >
          {VIEWS.map(({ id, label, Icon }) => {
            const active = id === value
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onChange(id)}
                className={[
                  'inline-flex items-center gap-2 rounded px-3 py-1.5 text-sm font-medium transition-colors duration-150',
                  active
                    ? 'bg-surface-sunken text-text'
                    : 'text-text-muted hover:text-text',
                ].join(' ')}
              >
                <Icon size={14} strokeWidth={2} aria-hidden="true" />
                <span>{label}</span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
