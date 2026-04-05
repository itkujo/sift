// ============================================================
// Sift — column type inference & statistics
// Pure functions, no React. Used by useCSV and ColumnDetail.
// ============================================================

const NUMERIC_RE = /^-?(\d{1,3}(,\d{3})+|\d+)(\.\d+)?$/
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2})?(\.\d+)?(Z|[+-]\d{2}:?\d{2})?)?$/
const SLASH_DATE_RE = /^\d{1,2}\/\d{1,2}\/\d{2,4}$/
const BOOL_VALUES = new Set(['true', 'false', 'yes', 'no', '0', '1', 't', 'f', 'y', 'n'])

export const TYPES = {
  NUMBER: 'number',
  DATE: 'date',
  BOOLEAN: 'boolean',
  TEXT: 'text',
  EMPTY: 'empty',
}

/**
 * Check if a raw string value looks like the given type.
 * Empty / null / undefined values are skipped from the type vote.
 */
function classify(value) {
  if (value === null || value === undefined) return TYPES.EMPTY
  const str = String(value).trim()
  if (str === '') return TYPES.EMPTY

  if (NUMERIC_RE.test(str)) return TYPES.NUMBER

  if (ISO_DATE_RE.test(str) || SLASH_DATE_RE.test(str)) {
    const ts = Date.parse(str)
    if (!Number.isNaN(ts)) return TYPES.DATE
  }

  if (BOOL_VALUES.has(str.toLowerCase())) return TYPES.BOOLEAN

  return TYPES.TEXT
}

/**
 * Infer the dominant type for a column by sampling up to `sampleSize` values.
 * Uses majority vote with a 70% confidence threshold; falls back to TEXT.
 */
export function inferColumnType(values, sampleSize = 200) {
  const counts = {
    [TYPES.NUMBER]: 0,
    [TYPES.DATE]: 0,
    [TYPES.BOOLEAN]: 0,
    [TYPES.TEXT]: 0,
  }
  let nonEmpty = 0
  const step = Math.max(1, Math.floor(values.length / sampleSize))

  for (let i = 0; i < values.length; i += step) {
    const t = classify(values[i])
    if (t === TYPES.EMPTY) continue
    counts[t]++
    nonEmpty++
    if (nonEmpty >= sampleSize) break
  }

  if (nonEmpty === 0) return TYPES.EMPTY

  let best = TYPES.TEXT
  let bestCount = 0
  for (const t of [TYPES.NUMBER, TYPES.DATE, TYPES.BOOLEAN, TYPES.TEXT]) {
    if (counts[t] > bestCount) {
      best = t
      bestCount = counts[t]
    }
  }

  // Only promote away from TEXT if confidence >= 70%.
  if (best !== TYPES.TEXT && bestCount / nonEmpty < 0.7) {
    return TYPES.TEXT
  }
  return best
}

/**
 * Parse a raw cell to its inferred type for sorting/stats.
 */
export function coerce(value, type) {
  if (value === null || value === undefined) return null
  const str = String(value).trim()
  if (str === '') return null
  if (type === TYPES.NUMBER) {
    const n = Number(str.replace(/,/g, ''))
    return Number.isFinite(n) ? n : null
  }
  if (type === TYPES.DATE) {
    const ts = Date.parse(str)
    return Number.isNaN(ts) ? null : ts
  }
  if (type === TYPES.BOOLEAN) {
    const lower = str.toLowerCase()
    if (['true', 'yes', '1', 't', 'y'].includes(lower)) return true
    if (['false', 'no', '0', 'f', 'n'].includes(lower)) return false
    return null
  }
  return str
}

/**
 * Compute per-column statistics used by ColumnDetail view.
 */
export function computeColumnStats(rows, column, type) {
  const total = rows.length
  const raw = rows.map((r) => r[column])
  const values = raw.map((v) => coerce(v, type))

  let missing = 0
  const unique = new Set()
  const counts = new Map()
  for (let i = 0; i < values.length; i++) {
    const v = values[i]
    if (v === null) {
      missing++
      continue
    }
    unique.add(v)
    counts.set(v, (counts.get(v) || 0) + 1)
  }

  const base = {
    total,
    missing,
    present: total - missing,
    unique: unique.size,
  }

  if (type === TYPES.NUMBER) {
    const nums = values.filter((v) => typeof v === 'number').sort((a, b) => a - b)
    if (nums.length === 0) return { ...base, type }
    const min = nums[0]
    const max = nums[nums.length - 1]
    const sum = nums.reduce((a, b) => a + b, 0)
    const mean = sum / nums.length
    const median =
      nums.length % 2 === 0
        ? (nums[nums.length / 2 - 1] + nums[nums.length / 2]) / 2
        : nums[Math.floor(nums.length / 2)]
    const variance =
      nums.reduce((acc, n) => acc + (n - mean) ** 2, 0) / nums.length
    const stdDev = Math.sqrt(variance)

    // Histogram — 10 evenly-spaced bins
    const binCount = 10
    const range = max - min || 1
    const binWidth = range / binCount
    const bins = Array.from({ length: binCount }, (_, i) => ({
      start: min + i * binWidth,
      end: min + (i + 1) * binWidth,
      count: 0,
    }))
    for (const n of nums) {
      let idx = Math.floor((n - min) / binWidth)
      if (idx >= binCount) idx = binCount - 1
      if (idx < 0) idx = 0
      bins[idx].count++
    }

    return { ...base, type, min, max, mean, median, stdDev, bins }
  }

  if (type === TYPES.BOOLEAN) {
    const trueCount = values.filter((v) => v === true).length
    const falseCount = values.filter((v) => v === false).length
    return { ...base, type, trueCount, falseCount }
  }

  if (type === TYPES.DATE) {
    const dates = values.filter((v) => typeof v === 'number').sort((a, b) => a - b)
    if (dates.length === 0) return { ...base, type }
    return {
      ...base,
      type,
      minDate: dates[0],
      maxDate: dates[dates.length - 1],
    }
  }

  // TEXT — top values
  const top = Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([value, count]) => ({ value: String(value), count }))

  return { ...base, type, top }
}

/**
 * Infer types for all columns in a dataset.
 */
export function inferAllTypes(rows, headers) {
  const types = {}
  for (const h of headers) {
    const vals = rows.map((r) => r[h])
    types[h] = inferColumnType(vals)
  }
  return types
}

/**
 * Format a number for display — tabular, comma-grouped, sensible precision.
 */
export function formatNumber(n, opts = {}) {
  if (n === null || n === undefined || Number.isNaN(n)) return '—'
  const { maximumFractionDigits = 2 } = opts
  return n.toLocaleString(undefined, { maximumFractionDigits })
}

/**
 * Format a file size in bytes as a human string.
 */
export function formatBytes(bytes) {
  if (!Number.isFinite(bytes)) return '—'
  const units = ['B', 'KB', 'MB', 'GB']
  let i = 0
  let n = bytes
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024
    i++
  }
  return `${n.toFixed(n >= 10 || i === 0 ? 0 : 1)} ${units[i]}`
}
