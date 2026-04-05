import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import EmptyState from './components/EmptyState.jsx'
import FileBar from './components/FileBar.jsx'
import ViewSwitcher from './components/ViewSwitcher.jsx'
import DataTable from './components/DataTable.jsx'
import ColumnDetail from './components/ColumnDetail.jsx'
import RawView from './components/RawView.jsx'
import { useCSV } from './hooks/useCSV.js'

const THEME_KEY = 'sift-theme'
const ease = [0.25, 0.1, 0.25, 1]

/**
 * Apply a theme preference ('light' | 'dark' | 'system') to the <html> element.
 * 'system' removes any manual override so the CSS media query takes over.
 */
function applyTheme(pref) {
  const root = document.documentElement
  if (pref === 'light' || pref === 'dark') {
    root.setAttribute('data-theme', pref)
  } else {
    root.removeAttribute('data-theme')
  }
}

/**
 * Read the stored theme preference. Defaults to 'system' on first visit.
 */
function readStoredTheme() {
  try {
    const stored = localStorage.getItem(THEME_KEY)
    if (stored === 'light' || stored === 'dark' || stored === 'system') return stored
  } catch {
    // localStorage may be unavailable (SSR, private mode). Fall through.
  }
  return 'system'
}

export default function App() {
  // Theme state
  const [theme, setTheme] = useState(readStoredTheme)

  useEffect(() => {
    applyTheme(theme)
    try {
      localStorage.setItem(THEME_KEY, theme)
    } catch {
      // Ignore write failures
    }
  }, [theme])

  // CSV state
  const { status, data, error, parseFile, reset } = useCSV()
  const [view, setView] = useState('table')

  // Reset view to table whenever a new file is loaded
  useEffect(() => {
    if (status === 'ready') setView('table')
  }, [status])

  // Keyboard shortcuts for view switching when data is loaded
  useEffect(() => {
    if (status !== 'ready') return
    const onKey = (e) => {
      // Ignore if user is typing in a form element
      const tag = document.activeElement?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === '1') setView('table')
      else if (e.key === '2') setView('columns')
      else if (e.key === '3') setView('raw')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [status])

  const handleFile = useCallback((file) => parseFile(file), [parseFile])
  const handleClear = useCallback(() => {
    reset()
    setView('table')
  }, [reset])

  const busy = status === 'parsing'
  const ready = status === 'ready' && data

  return (
    <div className="flex min-h-dvh flex-col bg-surface text-text">
      <Header theme={theme} onThemeChange={setTheme} />

      <main className="flex flex-1 flex-col">
        <AnimatePresence mode="wait">
          {!ready ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.2 } }}
              transition={{ duration: 0.4, ease }}
              className="flex flex-1 items-center justify-center"
            >
              <EmptyState onFile={handleFile} busy={busy} error={error} />
            </motion.div>
          ) : (
            <motion.div
              key="ready"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
              transition={{ duration: 0.4, ease }}
              className="flex flex-1 flex-col"
            >
              <FileBar data={data} onClear={handleClear} />
              <ViewSwitcher value={view} onChange={setView} />

              <AnimatePresence mode="wait">
                <motion.div
                  key={view}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4, transition: { duration: 0.12 } }}
                  transition={{ duration: 0.25, ease }}
                  className="flex-1"
                >
                  {view === 'table' ? (
                    <DataTable
                      headers={data.headers}
                      rows={data.rows}
                      types={data.types}
                    />
                  ) : null}
                  {view === 'columns' ? (
                    <ColumnDetail
                      headers={data.headers}
                      rows={data.rows}
                      types={data.types}
                    />
                  ) : null}
                  {view === 'raw' ? (
                    <RawView raw={data.raw} size={data.size} />
                  ) : null}
                </motion.div>
              </AnimatePresence>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <Footer />
    </div>
  )
}
