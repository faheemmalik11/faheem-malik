import { DevMediaPlaceholder } from './dev-media-placeholder'
import { DevSlottingConsole, DevSlottingMobile } from './dev-slotting-interface'

/**
 * DEVELOPMENT ONLY — stand-in media for fixture projects.
 *
 * Fixture cover images are fictional Sanity references that resolve to nothing, so
 * nothing here tries to load them. The logistics console belongs to exactly one
 * fictional project and is keyed by its slug; it is not a template, and any other
 * project gets the neutral placeholder instead. Real Sanity projects never reach this
 * file — the page only consults it when fixture mode is explicitly enabled.
 */
const projectStudies = new Set(['warehouse-slotting-rewrite'])

export function DevProjectMedia({ slug, label }: { slug: string; label: string }) {
  if (!projectStudies.has(slug)) {
    // DevMediaPlaceholder fills its container absolutely, so it needs a positioned box
    // with a real height — without one it collapses and paints over the page.
    return (
      <div className="relative aspect-[16/10]">
        <DevMediaPlaceholder label={label} />
      </div>
    )
  }

  // The console and the mobile arrangement are separate compositions, not one scaled
  // down: each is shown at the width it was designed for.
  return (
    <>
      <div className="hidden lg:block">
        <DevSlottingConsole />
      </div>
      <div className="lg:hidden">
        <DevSlottingMobile />
      </div>
    </>
  )
}
