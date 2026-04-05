# Sift

**See your data clearly.**

A private, browser-based CSV viewer. Drop a file and explore it three ways — as a table, column by column, or as raw source. Your data never leaves your device.

## Features

- **Table view** — virtualized grid with sort, full-text search, type badges, sticky headers, and tabular-number formatting
- **Columns view** — per-column drill-down with summary statistics, histograms for numbers, proportional splits for booleans, top-value bars for text, and date ranges
- **Raw view** — monospace source with line numbers and copy-to-clipboard
- **100% client-side** — files are parsed in the browser with PapaParse; nothing is uploaded, no accounts, no tracking
- **Three-way theme toggle** — Light / System / Dark, persists in `localStorage`, no flash on first paint
- **Accessible by default** — semantic HTML, visible focus rings, keyboard shortcuts (`1` / `2` / `3` to switch views), `prefers-reduced-motion` respected

## Stack

- [Vite](https://vitejs.dev) + React 18
- [Tailwind CSS v4](https://tailwindcss.com) via `@tailwindcss/vite`
- [Motion](https://motion.dev) for entrance and transition animations
- [PapaParse](https://www.papaparse.com) for CSV parsing and type detection
- [Lucide](https://lucide.dev) for iconography
- Fraunces (display), Geist (sans), Geist Mono (mono) — via Google Fonts

## Getting started

```sh
npm install
npm run dev       # Dev server on http://localhost:5173
npm run build     # Production build to dist/
npm run preview   # Serve the built dist/
```

## Keyboard shortcuts

| Key | Action                  |
|-----|-------------------------|
| `1` | Switch to Table view    |
| `2` | Switch to Columns view  |
| `3` | Switch to Raw view      |

Shortcuts are ignored while typing in an input.

## Privacy

Sift runs entirely in your browser. The CSV file you load never touches any server. There is no analytics, no telemetry, no tracking of any kind.
