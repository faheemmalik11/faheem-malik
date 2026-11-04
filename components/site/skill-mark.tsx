import type { SkillIcon } from '@/lib/skill-icons'

/** A skill's mark at a fixed size: filled for brands, outlined for ideas. Decorative. */
export function SkillMark({ icon, className = 'size-4' }: { icon: SkillIcon; className?: string }) {
  return icon.kind === 'brand' ? (
    <svg aria-hidden viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d={icon.d} />
    </svg>
  ) : (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      // Static markup from our own icon table, never user input.
      dangerouslySetInnerHTML={{ __html: icon.svg }}
    />
  )
}
