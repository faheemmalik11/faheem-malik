'use client'

import { ErrorContent } from '@/components/site/error-content'

/**
 * Catches failures in the public site's own layout (its Site Settings read), which the
 * boundary inside `(site)` cannot: a segment's error.tsx never wraps that segment's
 * layout. The site chrome is unavailable here precisely because it is what failed.
 */
export default function RootError({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string }
  unstable_retry: () => void
}) {
  return <ErrorContent error={error} retry={unstable_retry} />
}
