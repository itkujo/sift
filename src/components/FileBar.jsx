import { X, FileText } from 'lucide-react'
import { formatBytes, formatNumber } from '../lib/stats.js'

/**
 * Post-upload metadata bar: filename · rows · cols · size · clear action.
 */
export default function FileBar({ data, onClear }) {
  if (!data) return null
  return (
    <div className="hairline-b bg-surface-raised">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <div
            className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded bg-surface-sunken text-text-secondary"
            aria-hidden="true"
          >
            <FileText size={16} strokeWidth={2} />
          </div>
          <div className="flex min-w-0 flex-col">
            <p className="truncate font-mono text-sm font-medium text-text">
              {data.name}
            </p>
            <div className="flex items-center gap-2 text-xs text-text-muted">
              <span className="font-mono">
                {formatNumber(data.meta.rowCount, { maximumFractionDigits: 0 })} rows
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">
                {data.meta.columnCount} cols
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">{formatBytes(data.size)}</span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClear}
          className="hairline inline-flex items-center gap-2 self-start rounded-md bg-surface px-3 py-1.5 text-xs font-medium text-text-secondary transition-colors duration-150 hover:border-border-strong hover:text-text sm:self-auto"
          aria-label="Clear file and upload another"
        >
          <X size={14} strokeWidth={2} aria-hidden="true" />
          <span>Clear</span>
        </button>
      </div>
    </div>
  )
}
