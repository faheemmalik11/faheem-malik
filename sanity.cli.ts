import {defineCliConfig} from 'sanity/cli'

import {apiVersion, dataset, projectId} from './sanity/env'

/**
 * Config for the Sanity CLI (`npx sanity ...`), e.g. `sanity schema deploy`, and for the
 * hosted Studio (`npm run studio:deploy`) — the same sanity.config.ts the Next.js app
 * embeds at /studio, built by Sanity and served from the root of its own domain.
 * The CLI loads .env.local automatically, so the NEXT_PUBLIC_* values resolve here.
 */
export default defineCliConfig({
  api: {projectId, dataset},
  project: {basePath: '/'},
  // The hosted Studio at https://faheem-portfolio.sanity.studio. Not a secret.
  deployment: {appId: 'ns58sowiwjk0opzp820okqu9'},
  vite: (config) => ({
    ...config,
    define: {
      ...config.define,
      // Sanity's build only exposes SANITY_STUDIO_* variables to the browser, while
      // sanity/env.ts reads the NEXT_PUBLIC_* names the website uses. Passing the
      // resolved values through keeps the hosted Studio on the same project and dataset.
      'process.env.NEXT_PUBLIC_SANITY_PROJECT_ID': JSON.stringify(projectId),
      'process.env.NEXT_PUBLIC_SANITY_DATASET': JSON.stringify(dataset),
      'process.env.NEXT_PUBLIC_SANITY_API_VERSION': JSON.stringify(apiVersion),
      'process.env.SANITY_STUDIO_BASEPATH': JSON.stringify('/'),
    },
  }),
})
