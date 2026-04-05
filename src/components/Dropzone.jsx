import { useCallback, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { Upload } from 'lucide-react'

/**
 * Dropzone — drag-and-drop + click-to-browse. Handles file validation upstream.
 */
export default function Dropzone({ onFile, busy, error }) {
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)

  const openPicker = useCallback(() => {
    if (busy) return
    inputRef.current?.click()
  }, [busy])

  const handleFiles = useCallback(
    (fileList) => {
      if (!fileList || fileList.length === 0) return
      onFile(fileList[0])
    },
    [onFile]
  )

  const onDragOver = (e) => {
    e.preventDefault()
    if (!dragging) setDragging(true)
  }
  const onDragLeave = (e) => {
    e.preventDefault()
    // Only clear when leaving the dropzone itself, not moving over children
    if (e.currentTarget.contains(e.relatedTarget)) return
    setDragging(false)
  }
  const onDrop = (e) => {
    e.preventDefault()
    setDragging(false)
    handleFiles(e.dataTransfer.files)
  }

  const onKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      openPicker()
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1], delay: 0.35 }}
      className="w-full"
    >
      <div
        role="button"
        tabIndex={0}
        aria-label="Drop a CSV file here or click to browse"
        aria-busy={busy}
        onClick={openPicker}
        onKeyDown={onKeyDown}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        className={[
          'relative flex w-full cursor-pointer flex-col items-center justify-center gap-4 rounded-md px-8 py-16 transition-all duration-200',
          'focus:outline-none focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-4',
          dragging
            ? 'border-2 border-solid border-accent bg-accent-subtle'
            : error
              ? 'border border-dashed border-accent-border bg-surface-raised'
              : 'border border-dashed border-border-strong bg-surface-raised hover:border-text-muted',
        ].join(' ')}
      >
        <div
          className={[
            'flex h-12 w-12 items-center justify-center rounded-full transition-colors duration-200',
            dragging
              ? 'bg-accent text-white'
              : 'bg-surface-sunken text-text-secondary',
          ].join(' ')}
          aria-hidden="true"
        >
          <Upload size={20} strokeWidth={2} />
        </div>

        <div className="flex flex-col items-center gap-1 text-center">
          <p className="text-lg font-medium text-text">
            {busy
              ? 'Parsing your file…'
              : dragging
                ? 'Release to open'
                : 'Drop a CSV file here'}
          </p>
          <p className="text-sm text-text-muted">
            {busy ? 'One moment' : 'or click to browse'}
          </p>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept=".csv,.tsv,.txt,text/csv"
          className="sr-only"
          onChange={(e) => handleFiles(e.target.files)}
          tabIndex={-1}
          aria-hidden="true"
        />
      </div>

      {error ? (
        <div
          role="alert"
          className="mt-4 flex items-start gap-3 rounded-md border border-accent-border bg-accent-subtle px-4 py-3"
        >
          <span
            aria-hidden="true"
            className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-accent"
          />
          <p className="text-sm text-text">{error}</p>
        </div>
      ) : null}
    </motion.div>
  )
}
