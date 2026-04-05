import { Sun, Moon, Monitor } from 'lucide-react'

const OPTIONS = [
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'system', label: 'System', Icon: Monitor },
  { value: 'dark', label: 'Dark', Icon: Moon },
]

/**
 * Three-way segmented control: Light / System / Dark.
 * `value` is one of 'light' | 'system' | 'dark'.
 */
export default function ThemeToggle({ value, onChange }) {
  return (
    <div
      role="group"
      aria-label="Color theme"
      className="hairline inline-flex items-center rounded-md bg-surface-raised p-0.5"
    >
      {OPTIONS.map(({ value: v, label, Icon }) => {
        const active = v === value
        return (
          <button
            key={v}
            type="button"
            onClick={() => onChange(v)}
            aria-label={`Use ${label} theme`}
            aria-pressed={active}
            className={[
              'flex h-7 w-7 items-center justify-center rounded transition-colors duration-150',
              active
                ? 'bg-surface-sunken text-text'
                : 'text-text-muted hover:text-text',
            ].join(' ')}
          >
            <Icon size={14} strokeWidth={2} aria-hidden="true" />
          </button>
        )
      })}
    </div>
  )
}
