import { useMemo, useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { formatBytes } from '../lib/stats.js'

const MAX_LINES = 2000 // cap for huge files to keep the DOM manageable

/**
 * Raw CSV view with line numbers and copy-to-clipboard.
 * Caps rendered lines at MAX_LINES and shows a truncation notice.
 */
export default function RawView({ raw, size }) {
  const [copied, setCopied] = useState(false)

  const { lines, truncated, totalLines } = useMemo(() => {
    if (!raw) return { lines: [], truncated: false, totalLines: 0 }
    const all = raw.split(/\r\n|\n|\r/)
    // Drop trailing empty line if present (common on POSIX CSVs)
    if (all.length > 0 && all[all.length - 1] === '') all.pop()
    const totalLines = all.length
    if (totalLines > MAX_LINES) {
      return { lines: all.slice(0, MAX_LINES), truncated: true, totalLines }
    }
    return { lines: all, truncated: false, totalLines }
  }, [raw])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(raw || '')
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      // Clipboard may be unavailable in some contexts; fail silently in UI
      setCopied(false)
    }
  }

  return (
    <div
      className="mx-auto flex w-full max-w-[1440px] flex-col px-6 py-6 sm:px-8"
      style={{ height: 'calc(100dvh - 14rem)', minHeight: 480 }}
    >
      <div className="mb-4 flex items-center justify-between gap-4">
        <div className="flex items-baseline gap-3">
          <p className="label-micro">Raw source</p>
          <p className="font-mono text-xs text-text-muted">
            {totalLines.toLocaleString()} lines · {formatBytes(size)}
          </p>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="hairline inline-flex items-center gap-2 rounded-md bg-surface-raised px-3 py-1.5 text-xs font-medium text-text-secondary transition-colors duration-150 hover:border-border-strong hover:text-text"
          aria-label="Copy raw CSV to clipboard"
        >
          {copied ? (
            <>
              <Check size={14} strokeWidth={2} className="text-accent" aria-hidden="true" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <Copy size={14} strokeWidth={2} aria-hidden="true" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>

      <div className="hairline relative flex-1 overflow-auto rounded-md bg-surface-raised">
        <pre className="m-0 flex min-w-full font-mono text-[13px] leading-5">
          {/* Gutter */}
          <div
            aria-hidden="true"
            className="sticky left-0 flex-shrink-0 select-none border-r border-border bg-surface-raised px-3 py-4 text-right text-text-muted"
            style={{ minWidth: 56 }}
          >
            {lines.map((_, i) => (
              <div key={i} className="tabular-nums">
                {i + 1}
              </div>
            ))}
          </div>
          {/* Content */}
          <code className="block flex-1 overflow-visible whitespace-pre py-4 pl-4 pr-6 text-text">
            {lines.map((line, i) => (
              <div key={i}>{line || '\u00a0'}</div>
            ))}
          </code>
        </pre>

        {truncated ? (
          <div className="hairline-t sticky bottom-0 bg-surface-raised px-4 py-3 text-center text-xs text-text-muted">
            Showing first {MAX_LINES.toLocaleString()} of{' '}
            {totalLines.toLocaleString()} lines. Use Copy to get the full source.
          </div>
        ) : null}
      </div>
    </div>
  )
}
