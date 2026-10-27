import { defineField, defineType } from 'sanity'

import { MarkdownPasteInput } from '../components/markdown-paste-input'

// Writing stored in Sanity. Covers native long-form posts written here, plus writing
// first published elsewhere (LinkedIn, Medium) and recorded by hand with a link back to
// the original — neither has a usable write API, so both are manual.
//
// Medium is additionally read live via RSS (see lib/medium.ts). A hand-recorded entry
// takes precedence over the feed copy of the same article.
export default defineType({
  name: 'post',
  title: 'Post',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: { source: 'title', maxLength: 96 },
      description: 'Only required for native long-form posts that get their own page.',
      // Native posts are served at /posts/<slug>; without one they would have no page.
      validation: (Rule) =>
        Rule.custom((value, context) => {
          const source = (context.parent as { source?: string } | undefined)?.source ?? 'native'
          if (source === 'native' && !value?.current?.trim()) {
            return 'A slug is required for native posts.'
          }
          return true
        }),
    }),
    defineField({
      name: 'source',
      title: 'Source',
      type: 'string',
      options: {
        list: [
          { title: 'Native (written here)', value: 'native' },
          { title: 'Cross-posted from LinkedIn', value: 'linkedin' },
          { title: 'Cross-posted from Medium', value: 'medium' },
        ],
        layout: 'radio',
      },
      initialValue: 'native',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'excerpt',
      title: 'Excerpt / Preview Text',
      type: 'text',
      rows: 3,
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'video',
      title: 'Video',
      type: 'videoMedia',
      description:
        'Optional. For a video-first post: the player sits under the title and the body below becomes the commentary. YouTube and Vimeo links play on the site. The thumbnail is shown beside the post on the Writing page.',
    }),
    defineField({
      name: 'body',
      title: 'Body',
      type: 'array',
      of: [
        { type: 'block' },
        { type: 'code' },
        // A video placed between paragraphs, for an article that needs one mid-text.
        { type: 'videoMedia' },
        {
          type: 'image',
          options: { hotspot: true },
          fields: [
            defineField({
              name: 'alt',
              title: 'Alt text',
              type: 'string',
              description: 'Describe what the image shows. Leave blank only if it is purely decorative.',
            }),
          ],
        },
      ],
      components: { input: MarkdownPasteInput },
      description:
        'Full content for native posts. For LinkedIn cross-posts, paste the text here too. Pasted markdown keeps its headings, lists, inline code and code blocks.',
    }),
    defineField({
      name: 'transcript',
      title: 'Transcript',
      type: 'text',
      rows: 12,
      description: 'Optional. Shown collapsed under the article. Separate paragraphs with a blank line.',
    }),
    defineField({
      name: 'coverImage',
      title: 'Cover Image',
      type: 'image',
      options: { hotspot: true },
    }),
    defineField({
      name: 'externalUrl',
      title: 'External URL',
      type: 'url',
      description: 'Link to the original post. Required for any non-native source.',
      validation: (Rule) =>
        Rule.custom((value, context) => {
          const source = (context.parent as { source?: string } | undefined)?.source
          if (source && source !== 'native' && !value) {
            return 'External URL is required when the source is not native.'
          }
          return true
        }),
    }),
    defineField({
      name: 'tags',
      title: 'Tags',
      type: 'array',
      of: [{ type: 'string' }],
      options: { layout: 'tags' },
    }),
    defineField({
      name: 'publishedAt',
      title: 'Published At',
      type: 'datetime',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'isFeatured',
      title: 'Featured',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'isVisible',
      title: 'Visible on Site',
      type: 'boolean',
      initialValue: true,
    }),
    defineField({
      name: 'seo',
      title: 'SEO Override',
      type: 'seoMeta',
    }),
  ],
  orderings: [
    {
      title: 'Published Date, New First',
      name: 'publishedAtDesc',
      by: [{ field: 'publishedAt', direction: 'desc' }],
    },
  ],
  preview: {
    select: { title: 'title', subtitle: 'source', media: 'coverImage' },
  },
})
