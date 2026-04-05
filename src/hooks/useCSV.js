import { useCallback, useState } from 'react'
import Papa from 'papaparse'
import { inferAllTypes } from '../lib/stats.js'

/**
 * useCSV — parses a File into { headers, rows, types, raw, meta } client-side.
 * Exposes { status, data, error, parseFile, reset }.
 *
 * status: 'idle' | 'parsing' | 'ready' | 'error'
 */
export function useCSV() {
  const [status, setStatus] = useState('idle')
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)

  const reset = useCallback(() => {
    setStatus('idle')
    setData(null)
    setError(null)
  }, [])

  const parseFile = useCallback((file) => {
    if (!file) return
    const nameLower = file.name.toLowerCase()
    const isCSV =
      file.type === 'text/csv' ||
      file.type === 'application/vnd.ms-excel' ||
      nameLower.endsWith('.csv') ||
      nameLower.endsWith('.tsv') ||
      nameLower.endsWith('.txt')

    if (!isCSV) {
      setStatus('error')
      setError('This file does not look like a CSV. Try a .csv file.')
      setData(null)
      return
    }

    setStatus('parsing')
    setError(null)

    // Read the raw text first so we can show it in RawView, then hand it
    // to PapaParse. PapaParse can read File directly, but we want both the
    // parsed rows AND the raw string without reading the file twice.
    const reader = new FileReader()
    reader.onerror = () => {
      setStatus('error')
      setError('This file could not be read.')
    }
    reader.onload = () => {
      const raw = String(reader.result || '')
      Papa.parse(raw, {
        header: true,
        skipEmptyLines: 'greedy',
        dynamicTyping: false,
        worker: false,
        complete: (result) => {
          const rows = result.data || []
          const headers = result.meta?.fields || []

          if (!headers.length) {
            setStatus('error')
            setError('No columns could be detected in this file.')
            return
          }

          const types = inferAllTypes(rows, headers)

          setData({
            name: file.name,
            size: file.size,
            raw,
            headers,
            rows,
            types,
            meta: {
              rowCount: rows.length,
              columnCount: headers.length,
              delimiter: result.meta?.delimiter || ',',
              parseErrors: result.errors || [],
            },
          })
          setStatus('ready')
        },
        error: (err) => {
          setStatus('error')
          setError(err?.message || 'This file could not be parsed as CSV.')
        },
      })
    }
    reader.readAsText(file)
  }, [])

  return { status, data, error, parseFile, reset }
}
