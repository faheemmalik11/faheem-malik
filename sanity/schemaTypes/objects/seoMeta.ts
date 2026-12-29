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
      name: 'ogTitle',
      title: 'Social Share Title',
      type: 'string',
      description: 'The title on LinkedIn, X and other sharing cards. Leave empty to use the Meta Title.',
      validation: (Rule) => Rule.max(70).warning('Longer titles may be cut off on sharing cards.'),
    }),
    defineField({
      name: 'ogDescription',
      title: 'Social Share Description',
      type: 'text',
      rows: 2,
      description: 'The description on sharing cards. Leave empty to use the Meta Description.',
      validation: (Rule) => Rule.max(200).warning('Longer descriptions may be cut off on sharing cards.'),
    }),
    defineField({
      name: 'ogImage',
      title: 'Social Share Image (OG Image)',
      type: 'image',
      description: 'Shown when this page is shared on LinkedIn, Twitter, etc. 1200x630 recommended.',
    }),
    defineField({
      name: 'noIndex',
      title: 'Hide from search engines',
      type: 'boolean',
      initialValue: false,
    }),
  ],
})
