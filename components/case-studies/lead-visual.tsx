import type { ReactNode } from 'react'

import { ImmonetzStayPreview, ImmonetzStayShowcase } from './immonetz-stay/showcase'
import {
  ProFootballAcademyPreview,
  ProFootballAcademyShowcase,
} from './pro-football-academy/showcase'
import { OpenOnDoubleClick } from './open-on-double-click'
import { ShowcaseFrame } from './showcase/showcase'

// Case studies told as a working product instead of a cover image. Keyed by slug; the
// Sanity cover still serves share images, and any project not listed keeps its cover.
const showcases: Record<string, { lead: () => ReactNode; preview: (ratio?: string) => ReactNode }> = {
  'immonetz-stay': {
    lead: () => <ImmonetzStayShowcase />,
    preview: (ratio) => <ImmonetzStayPreview ratio={ratio} />,
  },
  'pro-football-academy': {
    lead: () => <ProFootballAcademyShowcase />,
    preview: (ratio) => <ProFootballAcademyPreview ratio={ratio} />,
  },
}

/** The project page's lead visual, framed on the page. */
export function caseStudyLeadVisual(slug: string): ReactNode | null {
  const showcase = showcases[slug]
  return showcase ? <ShowcaseFrame>{showcase.lead()}</ShowcaseFrame> : null
}

/** The same visual, live, for a card that links to the project on double-click. */
export function caseStudyInteractive(slug: string): ReactNode | null {
  const showcase = showcases[slug]
  return showcase ? (
    <OpenOnDoubleClick href={`/projects/${slug}`}>{showcase.lead()}</OpenOnDoubleClick>
  ) : null
}

/** A still of the same visual for project cards. */
export function caseStudyPreview(slug: string, ratio?: string): ReactNode | null {
  return showcases[slug]?.preview(ratio) ?? null
}
