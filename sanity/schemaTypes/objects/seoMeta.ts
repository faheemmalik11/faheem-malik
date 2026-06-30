import { defineField, defineType } from 'sanity'

// Reusable object — embedded in siteSettings and per-document (project, post) for page-level SEO overrides.
export default defineType({
  name: 'seoMeta',
  title: 'SEO',
  type: 'object',
  fields: [
    defineField({
      name: 'metaTitle',
      title: 'Meta Title',
      type: 'string',
      validation: (Rule) => Rule.max(60).warning('Longer titles may be truncated in search results.'),
    }),
    defineField({
      name: 'metaDescription',
      title: 'Meta Description',
      type: 'text',
      rows: 2,
      validation: (Rule) => Rule.max(160).warning('Longer descriptions may be truncated.'),
    }),
    defineField({
      name: 'keywords',
      title: 'Keywords',
      type: 'array',
      of: [{ type: 'string' }],
      options: { layout: 'tags' },
    }),
    defineField({
      name: 'ogImage',
      title: 'Social Share Image (OG Image)',
      type: 'image',
      description: 'Shown when this page is shared on LinkedIn, Twitter, etc. 1200x630 recommended.',
    }),
    defineField({
      name: 'aiSummary',
      title: 'AI / LLM Summary',
      type: 'text',
      rows: 3,
      description:
        'A plain-language summary aimed at AI crawlers and assistants (used in llms.txt / structured data). State facts plainly: who you are, what this page is, why it matters.',
    }),
    defineField({
      name: 'noIndex',
      title: 'Hide from search engines',
      type: 'boolean',
      initialValue: false,
    }),
  ],
})
