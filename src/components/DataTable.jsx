import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowDown, ArrowUp, ArrowUpDown, Search } from 'lucide-react'
import { TYPES, coerce } from '../lib/stats.js'

const TYPE_LABEL = {
  [TYPES.NUMBER]: 'num',
  [TYPES.DATE]: 'date',
  [TYPES.BOOLEAN]: 'bool',
  [TYPES.TEXT]: 'text',
  [TYPES.EMPTY]: '—',
}

const ROW_HEIGHT = 36 // px
const OVERSCAN = 10
const ROW_NUM_WIDTH = 56
const COL_MIN_WIDTH = 160

/**
 * Virtualized, sortable, filterable data grid.
 * Uses absolute-positioned rows inside a scroll container for virtualization.
 */
export default function DataTable({ headers, rows, types }) {
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState({ column: null, direction: 'none' })

  const scrollRef = useRef(null)
  const [scrollTop, setScrollTop] = useState(0)
  const [viewportHeight, setViewportHeight] = useState(600)

  // Filter
  const filtered = useMemo(() => {
    if (!query.trim()) return rows
    const q = query.toLowerCase()
    return rows.filter((row) => {
      for (const h of headers) {
        const v = row[h]
        if (v != null && String(v).toLowerCase().includes(q)) return true
      }
      return false
    })
  }, [rows, headers, query])

  // Sort
  const sorted = useMemo(() => {
    if (!sort.column || sort.direction === 'none') return filtered
    const col = sort.column
    const type = types[col] || TYPES.TEXT
    const dir = sort.direction === 'asc' ? 1 : -1
    const withKey = filtered.map((row) => ({ row, key: coerce(row[col], type) }))
    withKey.sort((a, b) => {
      if (a.key === null && b.key === null) return 0
      if (a.key === null) return 1
      if (b.key === null) return -1
      if (a.key < b.key) return -1 * dir
      if (a.key > b.key) return 1 * dir
      return 0
    })
    return withKey.map((w) => w.row)
  }, [filtered, sort, types])

  // Virtualization viewport tracking
  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    const updateSize = () => setViewportHeight(el.clientHeight)
    updateSize()
    const ro = new ResizeObserver(updateSize)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const onScroll = (e) => {
    setScrollTop(e.currentTarget.scrollTop)
  }

  const startIndex = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - OVERSCAN)
  const visibleCount = Math.ceil(viewportHeight / ROW_HEIGHT) + OVERSCAN * 2
  const endIndex = Math.min(sorted.length, startIndex + visibleCount)
  const totalHeight = sorted.length * ROW_HEIGHT
  const visibleRows = sorted.slice(startIndex, endIndex)

  const handleSort = (col) => {
    setSort((prev) => {
      if (prev.column !== col) return { column: col, direction: 'asc' }
      if (prev.direction === 'asc') return { column: col, direction: 'desc' }
      return { column: null, direction: 'none' }
    })
  }

  // Grid template: row-number gutter + one fr per column
  const gridTemplate = `${ROW_NUM_WIDTH}px repeat(${headers.length}, minmax(${COL_MIN_WIDTH}px, 1fr))`

  const SortIcon = ({ column }) => {
    if (sort.column !== column || sort.direction === 'none') {
      return (
        <ArrowUpDown
          size={12}
          strokeWidth={2}
          className="text-text-muted opacity-0 transition-opacity group-hover:opacity-100"
          aria-hidden="true"
        />
      )
    }
    const Icon = sort.direction === 'asc' ? ArrowUp : ArrowDown
    return (
      <Icon size={12} strokeWidth={2} className="text-accent" aria-hidden="true" />
    )
  }

  return (
    <div
      className="mx-auto flex w-full max-w-[1440px] flex-col px-6 py-6 sm:px-8"
      style={{ height: 'calc(100dvh - 14rem)', minHeight: 480 }}
    >
      {/* Search + count */}
      <div className="mb-4 flex items-center justify-between gap-4">
        <label className="hairline flex w-full max-w-md items-center gap-2 rounded-md bg-surface-raised px-3 py-2 transition-colors duration-150 focus-within:border-text-muted">
          <Search size={14} strokeWidth={2} className="text-text-muted" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search all columns…"
            className="w-full bg-transparent text-sm text-text placeholder:text-text-muted focus:outline-none"
            aria-label="Search rows"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="text-xs text-text-muted hover:text-text"
              aria-label="Clear search"
            >
              Clear
            </button>
          ) : null}
        </label>
        <p className="label-micro whitespace-nowrap">
          {sorted.length.toLocaleString()} {sorted.length === 1 ? 'row' : 'rows'}
        </p>
      </div>

      {/* Grid container */}
      <div className="hairline relative flex-1 overflow-hidden rounded-md bg-surface-raised">
        {/* Scroll area (both X and Y) */}
        <div
          ref={scrollRef}
          onScroll={onScroll}
          className="h-full w-full overflow-auto"
        >
          <div style={{ minWidth: '100%', width: 'max-content' }}>
            {/* Header row — sticky */}
            <div
              role="row"
              className="sticky top-0 z-10 grid bg-surface-raised"
              style={{
                gridTemplateColumns: gridTemplate,
                boxShadow: '0 1px 0 0 var(--color-border)',
              }}
            >
              <div
                role="columnheader"
                className="flex items-center justify-end px-3 py-2"
                style={{ height: ROW_HEIGHT }}
              >
                <span className="label-micro" style={{ fontSize: '0.625rem' }}>
                  #
                </span>
              </div>
              {headers.map((h) => (
                <div
                  key={h}
                  role="columnheader"
                  className="flex items-center px-4 py-2"
                  style={{ height: ROW_HEIGHT }}
                >
                  <button
                    type="button"
                    onClick={() => handleSort(h)}
                    className="group flex w-full items-center gap-2 text-left"
                    aria-label={`Sort by ${h}`}
                  >
                    <span className="truncate text-sm font-semibold text-text">
                      {h}
                    </span>
                    <span
                      className="label-micro flex-shrink-0"
                      style={{ fontSize: '0.625rem' }}
                    >
                      {TYPE_LABEL[types[h]] || 'text'}
                    </span>
                    <span className="ml-auto flex-shrink-0">
                      <SortIcon column={h} />
                    </span>
                  </button>
                </div>
              ))}
            </div>

            {/* Virtualized body */}
            {sorted.length === 0 ? (
              <div className="flex min-h-[240px] items-center justify-center p-10">
                <p className="text-sm text-text-muted">
                  {query
                    ? 'No rows match your search.'
                    : 'This file has headers but no rows.'}
                </p>
              </div>
            ) : (
              <div
                role="rowgroup"
                style={{ height: totalHeight, position: 'relative', width: '100%' }}
              >
                {visibleRows.map((row, i) => {
                  const realIndex = startIndex + i
                  const top = realIndex * ROW_HEIGHT
                  return (
                    <div
                      key={realIndex}
                      role="row"
                      className="grid hairline-b transition-colors duration-100 hover:bg-surface-sunken"
                      style={{
                        position: 'absolute',
                        top,
                        left: 0,
                        width: '100%',
                        height: ROW_HEIGHT,
                        gridTemplateColumns: gridTemplate,
                      }}
                    >
                      <div
                        role="rowheader"
                        className="flex items-center justify-end px-3 font-mono text-xs text-text-muted"
                      >
                        {(realIndex + 1).toLocaleString()}
                      </div>
                      {headers.map((h) => {
                        const val = row[h]
                        const isNum = types[h] === TYPES.NUMBER
                        const isEmpty =
                          val === null || val === undefined || val === ''
                        return (
                          <div
                            key={h}
                            role="cell"
                            className={[
                              'flex items-center overflow-hidden px-4 text-sm',
                              isNum
                                ? 'justify-end font-mono tabular-nums'
                                : 'font-sans',
                              isEmpty ? 'italic text-text-muted' : 'text-text',
                            ].join(' ')}
                            title={isEmpty ? '' : String(val)}
                          >
                            <span className="truncate">
                              {isEmpty ? '—' : String(val)}
                            </span>
                          </div>
                        )
                      })}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
