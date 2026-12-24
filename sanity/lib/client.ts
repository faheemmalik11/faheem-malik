import { createClient, type QueryParams } from 'next-sanity'

import { stripEmDashes } from '@/lib/typography'

import { apiVersion, dataset, projectId } from '../env'

// One shared read client for public, published content.
//
// Deliberately token-free: everything this site renders is public, so content reads
// must never depend on privileged access. Drafts/preview are not part of this phase.
export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  useCdn: true,
  perspective: 'published',
})

// Content changes rarely and is edited by one person, so one shared window serves every
// query. An hour keeps cache writes within the Workers KV free-tier daily limit; a
// shorter window could exhaust it on a busy day. `cacheComponents` is off, so this is
// the fetch-options caching model rather than `use cache`.
export const CONTENT_REVALIDATE_SECONDS = 3600

/**
 * Runs a GROQ query against the shared read client.
 *
 * Errors are intentionally not caught here: the caller decides whether the content
 * is essential (let it fail) or optional (isolate it). See `content.ts`.
 */
export function sanityFetch<T>(
  query: string,
  params: QueryParams = {},
  revalidate: number = CONTENT_REVALIDATE_SECONDS,
): Promise<T> {
  return client.fetch<T>(query, params, { next: { revalidate } }).then(stripEmDashes)
}
