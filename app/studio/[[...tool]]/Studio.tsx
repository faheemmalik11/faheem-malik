'use client'

/**
 * Client boundary for the embedded Studio.
 *
 * `NextStudio` uses React hooks, so it must render inside a Client Component, and the
 * Sanity `config` (which contains functions / React components) is imported HERE rather
 * than passed down from the server page — non-serializable props can't cross the
 * server→client boundary.
 */
import {NextStudio} from 'next-sanity/studio'

import config from '@/sanity.config'

export default function Studio() {
  return <NextStudio config={config} />
}
