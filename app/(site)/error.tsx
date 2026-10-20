'use client'

import { ErrorContent } from '@/components/site/error-content'

/** Page-level failures: the site header and footer stay in place around the message. */
export default function SiteError({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string }
  unstable_retry: () => void
}) {
  return <ErrorContent error={error} retry={unstable_retry} />
}
