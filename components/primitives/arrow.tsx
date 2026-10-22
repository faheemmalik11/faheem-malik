import type { CSSProperties } from 'react'

// The directional indicator used by buttons and interactive rows. `up-right` marks a link
// that leaves the site. The nudge variables tell `.btn-arrow` which way to travel on hover.
const variants = {
  right: { rotate: 0, nudge: { '--nudge-x': '3px', '--nudge-y': '0px' } },
  left: { rotate: 180, nudge: { '--nudge-x': '-3px', '--nudge-y': '0px' } },
  'up-right': { rotate: -45, nudge: { '--nudge-x': '2px', '--nudge-y': '-2px' } },
  down: { rotate: 90, nudge: { '--nudge-x': '0px', '--nudge-y': '2px' } },
} as const

export function Arrow({
  direction = 'right',
  className = '',
}: {
  direction?: keyof typeof variants
  className?: string
}) {
  const { rotate, nudge } = variants[direction]
  return (
    <span aria-hidden className={`btn-arrow inline-flex ${className}`.trim()} style={nudge as CSSProperties}>
      <svg
        width="12"
        height="12"
        viewBox="0 0 12 12"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.25"
        style={{ transform: `rotate(${rotate}deg)` }}
      >
        <path d="M1 6h9.5M6.5 2l4 4-4 4" />
      </svg>
    </span>
  )
}
