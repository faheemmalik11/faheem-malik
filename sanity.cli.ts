import {defineCliConfig} from 'sanity/cli'

import {dataset, projectId} from './sanity/env'

/**
 * Config for the Sanity CLI (`npx sanity ...`), e.g. `sanity schema deploy`.
 * The CLI loads .env.local automatically, so the NEXT_PUBLIC_* values resolve here.
 */
export default defineCliConfig({
  api: {projectId, dataset},
  // Studio is embedded in this Next.js app at /studio (not a standalone deploy).
  studioHost: undefined,
})
