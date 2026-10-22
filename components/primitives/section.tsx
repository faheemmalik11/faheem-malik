import type { ElementType, ReactNode } from 'react'

// Tonal steps give the page chapter rhythm. They are deliberately few: a section
// changes tone to mark a shift in the story, not to decorate itself.
const tones = {
  paper: 'bg-paper',
  surface: 'bg-surface',
  strong: 'bg-surface-strong',
} as const

// Section height is content-driven, so spacing is chosen per section by importance
// rather than applied uniformly.
const spacings = {
  compact: 'py-(--space-section-compact)',
  default: 'py-(--space-section)',
  spacious: 'py-(--space-section-spacious)',
  none: '',
} as const

type SectionProps = {
  children: ReactNode
  tone?: keyof typeof tones
  spacing?: keyof typeof spacings
  as?: ElementType
  className?: string
  id?: string
  'aria-labelledby'?: string
}

/**
 * Vertical rhythm and background tone for one chapter of a page. Does not constrain
 * width — compose a Container inside so a section can hold both a reading column and
 * a full-bleed visual.
 */
export function Section({
  children,
  tone = 'paper',
  spacing = 'default',
  as: Tag = 'section',
  className = '',
  id,
  'aria-labelledby': labelledBy,
}: SectionProps) {
  return (
    <Tag id={id} aria-labelledby={labelledBy} className={`${tones[tone]} ${spacings[spacing]} ${className}`.trim()}>
      {children}
    </Tag>
  )
}
