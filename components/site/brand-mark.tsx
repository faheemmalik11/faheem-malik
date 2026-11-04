import { TypedName } from '@/components/site/typed-name'

// The logo: an ink circle and an accent triangle, then the name typed out in a terminal face
// (see TypedName). On a full page load the circle rolls in and the triangle tips into place.
// The rules live in globals.css (`.brand-*`) under no-preference motion; without
// animation this is simply the finished logo.
export function BrandMark({ name }: { name: string }) {
  return (
    <span className="brand">
      <span aria-hidden className="brand-mark">
        <svg viewBox="0 0 12 12" className="brand-circle size-3 text-ink">
          <circle cx="6" cy="6" r="5.5" fill="currentColor" />
          {/* A notch, so the rotation reads as rolling. */}
          <rect x="5.1" y="1.2" width="1.8" height="3" fill="var(--color-paper)" />
        </svg>
        <svg viewBox="0 0 12 12" className="brand-triangle size-3 text-accent">
          <path d="M6 .8 11.4 10.8H.6z" fill="currentColor" />
        </svg>
      </span>
      <span className="brand-name max-[440px]:sr-only">
        <TypedName name={name} />
      </span>
    </span>
  )
}
