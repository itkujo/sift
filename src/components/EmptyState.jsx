import { motion } from 'motion/react'
import Dropzone from './Dropzone.jsx'

const ease = [0.25, 0.1, 0.25, 1]

/**
 * Pre-upload hero — Fraunces display title, tagline, dropzone, privacy line.
 * Staggered entrance: title → tagline → dropzone → footnote.
 */
export default function EmptyState({ onFile, busy, error }) {
  return (
    <div className="mx-auto flex w-full max-w-[720px] flex-col items-center px-6 py-16 sm:py-24">
      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease }}
        className="font-display text-[clamp(3rem,12vw,6rem)] font-semibold leading-[0.95] tracking-tight text-text"
      >
        Sift
        <span className="text-accent" aria-hidden="true">
          .
        </span>
      </motion.h1>

      <motion.p
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease, delay: 0.15 }}
        className="mt-4 font-display text-lg italic text-text-secondary sm:text-xl"
      >
        See your data clearly.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease, delay: 0.25 }}
        className="mt-12 w-full"
      >
        <Dropzone onFile={onFile} busy={busy} error={error} />
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, ease, delay: 0.55 }}
        className="mt-10 flex flex-col items-center gap-1 text-center"
      >
        <p className="label-micro">Runs entirely in your browser</p>
        <p className="text-xs text-text-muted">
          Your file never leaves this page.
        </p>
      </motion.div>
    </div>
  )
}
