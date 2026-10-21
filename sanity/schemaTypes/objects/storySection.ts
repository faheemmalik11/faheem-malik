import { defineField, defineType } from 'sanity'

import { MarkdownPasteInput } from '../../components/markdown-paste-input'

// One section of a project story. Heading is deliberately free text: projects tell
// different stories, and a predefined vocabulary would prescribe their structure.
// Intentionally has no layout/variant/alignment controls: presentation is the app's job.
export default defineType({
  name: 'storySection',
  title: 'Story Section',
  type: 'object',
  fields: [
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'body',
      title: 'Body',
      type: 'array',
      of: [{ type: 'block' }, { type: 'code' }],
      components: { input: MarkdownPasteInput },
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: { title: 'heading' },
  },
})
