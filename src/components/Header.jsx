import ThemeToggle from './ThemeToggle.jsx'

/**
 * Global header — wordmark with accent dot + theme toggle.
 */
export default function Header({ theme, onThemeChange }) {
  return (
    <header className="hairline-b bg-surface">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between px-6 sm:px-8">
        <a
          href="/"
          className="group flex items-baseline gap-2 focus:outline-none"
          aria-label="Sift — home"
        >
          <span className="font-display text-2xl font-semibold tracking-tight text-text">
            Sift
          </span>
          <span
            className="h-1.5 w-1.5 rounded-full bg-accent transition-transform duration-150 group-hover:scale-125"
            aria-hidden="true"
          />
        </a>

        <ThemeToggle value={theme} onChange={onThemeChange} />
      </div>
    </header>
  )
}
