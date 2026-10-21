/**
 * The one Sanity Studio config: embedded at the `/studio` route of this Next.js app, and
 * also built and deployed as the hosted Studio (see sanity.cli.ts).
 *
 * This file ONLY references the pre-existing, hand-authored schema and desk structure
 * (see /sanity/schemaTypes and /sanity/structure.ts) — it does not redefine them.
 *
 * NOTE: imports here are intentionally RELATIVE (not the `@/` alias) so the Sanity CLI
 * (`sanity schema deploy`, etc.), which does not resolve the tsconfig path alias, can
 * load this config as well.
 */
import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'

import {apiVersion, dataset, projectId} from './sanity/env'
import {schemaTypes} from './sanity/schemaTypes'
import {structure, SINGLETON_TYPES} from './sanity/structure'

export default defineConfig({
  name: 'default',
  title: 'Faheem Malik Portfolio',
  // /studio inside the Next.js app; the hosted Studio's build (sanity.cli.ts) sets this
  // to the root of its own domain. Next.js never inlines SANITY_STUDIO_* variables.
  basePath: process.env.SANITY_STUDIO_BASEPATH || '/studio',

  projectId,
  dataset,

  schema: {
    types: schemaTypes,
    // Hide singleton types (siteSettings) from the global "create new" menu —
    // they are reached only via the pinned item in structure.ts.
    templates: (prev) =>
      prev.filter(({schemaType}) => !SINGLETON_TYPES.has(schemaType)),
  },

  // Strip create/delete/duplicate actions from singleton documents so the one
  // siteSettings document can't be removed or cloned from the Studio UI.
  document: {
    actions: (prev, {schemaType}) =>
      SINGLETON_TYPES.has(schemaType)
        ? prev.filter(({action}) =>
            ['publish', 'discardChanges', 'restore'].includes(action ?? ''),
          )
        : prev,
  },

  plugins: [
    structureTool({structure}),
    visionTool({defaultApiVersion: apiVersion}),
  ],
})
