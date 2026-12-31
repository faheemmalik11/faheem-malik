import type { ReactNode } from 'react'

import { AlbaHomesShowcase } from './alba-homes/showcase'
import { ImmonetzStayShowcase } from './immonetz-stay/showcase'
import { MbeShowcase } from './mbe/showcase'
import { OpenOnDoubleClick } from './open-on-double-click'
import { ProFootballAcademyShowcase } from './pro-football-academy/showcase'
import { ShowcaseFrame } from './showcase/showcase'
import { VanOepenShowcase } from './van-oepen/showcase'

// Case studies told as a working product instead of a cover image. Keyed by slug; the
// Sanity cover still serves share images, and any project not listed keeps its cover.
const showcases: Record<string, () => ReactNode> = {
  'alba-homes': () => <AlbaHomesShowcase />,
  'immonetz-stay': () => <ImmonetzStayShowcase />,
  'mbe-salestech-platform': () => <MbeShowcase />,
  'pro-football-academy': () => <ProFootballAcademyShowcase />,
  'van-oepen': () => <VanOepenShowcase />,
}

/** The project page's lead visual, framed on the page. */
export function caseStudyLeadVisual(slug: string): ReactNode | null {
  const showcase = showcases[slug]
  return showcase ? <ShowcaseFrame>{showcase()}</ShowcaseFrame> : null
}

/** The same visual, live, for a card that links to the project on double-click. */
export function caseStudyInteractive(slug: string): ReactNode | null {
  const showcase = showcases[slug]
  return showcase ? (
    <OpenOnDoubleClick href={`/projects/${slug}`}>{showcase()}</OpenOnDoubleClick>
  ) : null
}
