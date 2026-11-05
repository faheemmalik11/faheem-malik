'use client'

const KEY = 'theme'

function apply(theme: 'light' | 'dark') {
  document.documentElement.dataset.theme = theme
  try {
    localStorage.setItem(KEY, theme)
  } catch {
    // Private mode: the choice just lasts for this visit.
  }
}

/**
 * Switches between day and night. It names the theme it will switch to, so the label is
 * the action, and both labels sit in the markup for CSS to choose between. It scrolls away
 * with the header; it is not a persistent control.
 */
export function ThemeToggle({ className = 'btn btn-quiet' }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={() => apply(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark')}
      className={className}
    >
      <span className="theme-to-dark inline-flex items-center gap-2">
        <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="size-4">
          <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
        </svg>
        Night mode
      </span>
      <span className="theme-to-light items-center gap-2">
        <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className="size-4">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2m-7.07-17.07 1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
        Day mode
      </span>
    </button>
  )
}
