import { useMemo, useState } from 'react'
import { TYPES, computeColumnStats, formatNumber } from '../lib/stats.js'

const TYPE_LABEL = {
  [TYPES.NUMBER]: 'num',
  [TYPES.DATE]: 'date',
  [TYPES.BOOLEAN]: 'bool',
  [TYPES.TEXT]: 'text',
  [TYPES.EMPTY]: '—',
}

function Stat({ label, value, mono = true }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="label-micro">{label}</span>
      <span
        className={[
          'text-lg font-medium text-text',
          mono ? 'font-mono tabular-nums' : '',
        ].join(' ')}
      >
        {value}
      </span>
    </div>
  )
}

function Histogram({ bins, accentBin }) {
  if (!bins || bins.length === 0) return null
  const max = Math.max(...bins.map((b) => b.count), 1)
  const W = 600
  const H = 180
  const PAD = { top: 8, right: 8, bottom: 28, left: 8 }
  const innerW = W - PAD.left - PAD.right
  const innerH = H - PAD.top - PAD.bottom
  const barW = innerW / bins.length

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="h-auto w-full"
      role="img"
      aria-label="Distribution histogram"
    >
      {bins.map((b, i) => {
        const h = (b.count / max) * innerH
        const x = PAD.left + i * barW
        const y = PAD.top + innerH - h
        const isAccent = i === accentBin
        return (
          <g key={i}>
            <rect
              x={x + 1}
              y={y}
              width={Math.max(barW - 2, 0)}
              height={h}
              fill={isAccent ? 'var(--color-accent)' : 'var(--color-text-secondary)'}
              opacity={isAccent ? 1 : 0.75}
              rx={1}
            />
          </g>
        )
      })}
      {/* Axis min / max labels */}
      <text
        x={PAD.left}
        y={H - 6}
        fontSize="10"
        fontFamily="var(--font-mono)"
        fill="var(--color-text-muted)"
      >
        {formatNumber(bins[0].start)}
      </text>
      <text
        x={W - PAD.right}
        y={H - 6}
        fontSize="10"
        textAnchor="end"
        fontFamily="var(--font-mono)"
        fill="var(--color-text-muted)"
      >
        {formatNumber(bins[bins.length - 1].end)}
      </text>
    </svg>
  )
}

function TopValuesBar({ top }) {
  if (!top || top.length === 0) return null
  const max = Math.max(...top.map((t) => t.count), 1)
  return (
    <ul className="flex flex-col gap-1">
      {top.map((t, i) => {
        const pct = (t.count / max) * 100
        return (
          <li key={`${t.value}-${i}`} className="flex items-center gap-3">
            <span className="w-40 flex-shrink-0 truncate text-sm text-text" title={t.value}>
              {t.value || <span className="italic text-text-muted">(empty)</span>}
            </span>
            <div className="relative h-5 flex-1 overflow-hidden rounded-sm bg-surface-sunken">
              <div
                className="h-full bg-text-secondary"
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="w-16 flex-shrink-0 text-right font-mono text-xs text-text-muted tabular-nums">
              {formatNumber(t.count, { maximumFractionDigits: 0 })}
            </span>
          </li>
        )
      })}
    </ul>
  )
}

function BooleanSplit({ trueCount, falseCount }) {
  const total = trueCount + falseCount || 1
  const truePct = (trueCount / total) * 100
  const falsePct = (falseCount / total) * 100
  return (
    <div className="flex flex-col gap-3">
      <div className="flex h-8 w-full overflow-hidden rounded-sm">
        <div
          className="flex items-center justify-start bg-text px-2 font-mono text-xs text-surface"
          style={{ width: `${truePct}%` }}
        >
          {truePct >= 10 ? `${truePct.toFixed(0)}%` : ''}
        </div>
        <div
          className="flex items-center justify-end bg-surface-sunken px-2 font-mono text-xs text-text-muted"
          style={{ width: `${falsePct}%` }}
        >
          {falsePct >= 10 ? `${falsePct.toFixed(0)}%` : ''}
        </div>
      </div>
      <div className="flex justify-between font-mono text-xs text-text-muted">
        <span>true · {formatNumber(trueCount, { maximumFractionDigits: 0 })}</span>
        <span>false · {formatNumber(falseCount, { maximumFractionDigits: 0 })}</span>
      </div>
    </div>
  )
}

export default function ColumnDetail({ headers, rows, types }) {
  const [selected, setSelected] = useState(headers[0] || null)
  const stats = useMemo(
    () => (selected ? computeColumnStats(rows, selected, types[selected]) : null),
    [rows, selected, types]
  )

  const samples = useMemo(() => {
    if (!selected) return []
    const seen = new Set()
    const out = []
    for (const r of rows) {
      const v = r[selected]
      if (v === null || v === undefined || v === '') continue
      const s = String(v)
      if (seen.has(s)) continue
      seen.add(s)
      out.push(s)
      if (out.length >= 8) break
    }
    return out
  }, [rows, selected])

  return (
    <div
      className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-6 py-6 sm:px-8 lg:flex-row"
      style={{ minHeight: 'calc(100dvh - 14rem)' }}
    >
      {/* Left: column list */}
      <aside
        className="hairline flex-shrink-0 overflow-hidden rounded-md bg-surface-raised lg:w-80"
        aria-label="Columns"
      >
        <div className="hairline-b px-4 py-3">
          <p className="label-micro">Columns · {headers.length}</p>
        </div>
        <ul
          className="max-h-[40vh] overflow-auto lg:max-h-[calc(100dvh-18rem)]"
          role="listbox"
          aria-label="Columns"
        >
          {headers.map((h) => {
            const active = h === selected
            const type = types[h] || TYPES.TEXT
            return (
              <li key={h}>
                <button
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => setSelected(h)}
                  className={[
                    'group flex w-full items-center justify-between gap-3 border-l-2 px-4 py-2.5 text-left transition-colors duration-100',
                    active
                      ? 'border-l-accent bg-surface-sunken text-text'
                      : 'border-l-transparent text-text-secondary hover:bg-surface-sunken hover:text-text',
                  ].join(' ')}
                >
                  <span className="min-w-0 truncate text-sm font-medium">{h}</span>
                  <span className="label-micro flex-shrink-0" style={{ fontSize: '0.625rem' }}>
                    {TYPE_LABEL[type]}
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </aside>

      {/* Right: drill-down */}
      <section className="hairline flex-1 overflow-hidden rounded-md bg-surface-raised">
        {!selected || !stats ? (
          <div className="flex h-full min-h-[320px] items-center justify-center">
            <p className="text-sm text-text-muted">Select a column to inspect.</p>
          </div>
        ) : (
          <div className="flex h-full flex-col gap-6 overflow-auto p-6 sm:p-8">
            <header>
              <p className="label-micro">Column</p>
              <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-text">
                {selected}
              </h2>
              <p className="mt-1 text-sm text-text-muted">
                {TYPE_LABEL[stats.type]} · {formatNumber(stats.total, { maximumFractionDigits: 0 })} rows
              </p>
            </header>

            {/* Summary stats */}
            <div className="grid grid-cols-2 gap-6 border-y border-border py-6 sm:grid-cols-4">
              <Stat
                label="Present"
                value={formatNumber(stats.present, { maximumFractionDigits: 0 })}
              />
              <Stat
                label="Missing"
                value={formatNumber(stats.missing, { maximumFractionDigits: 0 })}
              />
              <Stat
                label="Unique"
                value={formatNumber(stats.unique, { maximumFractionDigits: 0 })}
              />
              <Stat
                label="Fill rate"
                value={
                  stats.total > 0
                    ? `${((stats.present / stats.total) * 100).toFixed(1)}%`
                    : '—'
                }
              />
            </div>

            {/* Type-specific visualization */}
            {stats.type === TYPES.NUMBER && stats.bins ? (
              <>
                <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
                  <Stat label="Min" value={formatNumber(stats.min)} />
                  <Stat label="Max" value={formatNumber(stats.max)} />
                  <Stat label="Mean" value={formatNumber(stats.mean)} />
                  <Stat label="Median" value={formatNumber(stats.median)} />
                </div>
                <div>
                  <p className="label-micro mb-3">Distribution</p>
                  <div className="hairline rounded-md bg-surface p-4">
                    <Histogram bins={stats.bins} />
                  </div>
                </div>
              </>
            ) : null}

            {stats.type === TYPES.BOOLEAN ? (
              <div>
                <p className="label-micro mb-3">Split</p>
                <BooleanSplit
                  trueCount={stats.trueCount || 0}
                  falseCount={stats.falseCount || 0}
                />
              </div>
            ) : null}

            {stats.type === TYPES.DATE && stats.minDate ? (
              <div className="grid grid-cols-2 gap-6">
                <Stat
                  label="Earliest"
                  value={new Date(stats.minDate).toISOString().slice(0, 10)}
                />
                <Stat
                  label="Latest"
                  value={new Date(stats.maxDate).toISOString().slice(0, 10)}
                />
              </div>
            ) : null}

            {stats.type === TYPES.TEXT && stats.top ? (
              <div>
                <p className="label-micro mb-3">Top values</p>
                <TopValuesBar top={stats.top} />
              </div>
            ) : null}

            {/* Sample values */}
            {samples.length > 0 ? (
              <div>
                <p className="label-micro mb-3">Sample values</p>
                <div className="hairline flex flex-wrap gap-2 rounded-md bg-surface p-3">
                  {samples.map((s, i) => (
                    <span
                      key={`${s}-${i}`}
                      className="hairline max-w-xs truncate rounded bg-surface-raised px-2 py-1 font-mono text-xs text-text-secondary"
                      title={s}
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        )}
      </section>
    </div>
  )
}
