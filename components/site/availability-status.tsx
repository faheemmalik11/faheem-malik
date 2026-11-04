import { availabilityLabel } from '@/lib/availability'
import type { SiteSettings } from '@/sanity/lib/types'

/** Whether the site's owner is taking work, as a small live-signal beside the call to action. */
export function AvailabilityStatus({ availability }: { availability?: SiteSettings['availability'] }) {
  if (!availability) return null
  const taking = availability !== 'booked'

  return (
    <p className="label flex items-center gap-2.5 text-ink">
      <span aria-hidden className="relative grid size-2 place-items-center">
        {taking ? <span className="status-pulse absolute inset-0 rounded-full bg-positive" /> : null}
        <span className={`relative size-2 rounded-full ${taking ? 'bg-positive' : 'bg-line-strong'}`} />
      </span>
      {availabilityLabel[availability]}
    </p>
  )
}
