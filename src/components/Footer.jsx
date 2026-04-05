/**
 * Minimal footer — reinforces the privacy promise.
 */
export default function Footer() {
  return (
    <footer className="hairline-t bg-surface">
      <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-2 px-6 py-6 sm:flex-row sm:items-center sm:px-8">
        <p className="label-micro">
          Sift · 2026 · No tracking, no uploads, no accounts
        </p>
        <p className="label-micro">Runs entirely in your browser</p>
      </div>
    </footer>
  )
}
