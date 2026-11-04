'use client'

export function BackToTop() {
  return (
    <button
      type="button"
      onClick={() => {
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' })
      }}
      className="btn btn-quiet"
    >
      Back to top
      <span aria-hidden>↑</span>
    </button>
  )
}
