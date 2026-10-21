import type { ReactNode } from 'react'

import { ImmonetzStayIllustration } from './immonetz-stay/illustration'

// A case study may replace its cover with a built visual. Keyed by slug so the Sanity
// cover still serves cards, previews and share images; any project not listed here keeps
// its cover on its own page too.
const leadVisuals: Record<string, () => ReactNode> = {
  'immonetz-stay': () => <ImmonetzStayIllustration />,
}

export function caseStudyLeadVisual(slug: string): ReactNode | null {
  return leadVisuals[slug]?.() ?? null
}
