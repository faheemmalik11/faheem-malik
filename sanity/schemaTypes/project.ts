import { defineField, defineType } from 'sanity'

// Optional so existing images stay valid; the site falls back to the project title.
const altField = defineField({
  name: 'alt',
  title: 'Alt text',
  type: 'string',
  description: 'Describe what the image shows, for people who cannot see it.',
})

export default defineType({
  name: 'project',
  title: 'Project',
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
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'tagline',
      title: 'One-line Summary',
      type: 'text',
      rows: 3,
      description: 'Shown on the card before someone clicks in. Make it count.',
      validation: (Rule) => Rule.max(500),
    }),
    defineField({
      name: 'coverImage',
      title: 'Cover Image',
      type: 'image',
      options: { hotspot: true },
      fields: [altField],
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'gallery',
      title: 'Gallery Images',
      type: 'array',
      of: [
        {
          type: 'image',
          options: { hotspot: true },
          fields: [altField],
        },
      ],
      description: 'Drag to reorder. Additional screenshots/visuals for the case study.',
    }),
    defineField({
      name: 'video',
      title: 'Video',
      type: 'videoMedia',
    }),

    // Story structure is per-project, not a fixed template. Sections carry their own
    // headings so a project can tell whatever story it actually has.
    defineField({
      name: 'storySections',
      title: 'Story',
      type: 'array',
      of: [{ type: 'storySection' }],
      description:
        'Tell this project’s story in as many sections as it needs. Headings are yours to choose, and projects do not have to share a structure.',
    }),

    defineField({
      name: 'role',
      title: 'Your Role',
      type: 'string',
      description: 'e.g. "End-to-end: ideation, backend, deployment"',
    }),
    defineField({
      name: 'techStack',
      title: 'Tech Stack',
      type: 'array',
      of: [{ type: 'string' }],
      options: { layout: 'tags' },
    }),
    defineField({
      name: 'tags',
      title: 'Tags',
      type: 'array',
      of: [{ type: 'string' }],
      options: { layout: 'tags' },
      description: 'Free-form categorization, e.g. "Full-Stack", "Client Work", "WordPress".',
    }),
    defineField({
      name: 'liveUrl',
      title: 'Live URL',
      type: 'url',
    }),
    defineField({
      name: 'repoUrl',
      title: 'Repository URL',
      type: 'url',
      description: 'Leave blank for private/client work.',
    }),
    defineField({
      name: 'isClientWork',
      title: 'Client Work (NDA-sensitive)',
      type: 'boolean',
      initialValue: false,
      description: 'If true, consider omitting repoUrl/liveUrl or generalizing details.',
    }),
    defineField({
      name: 'completedAt',
      title: 'Completion Date',
      type: 'date',
    }),
    defineField({
      name: 'isFeatured',
      title: 'Featured',
      type: 'boolean',
      initialValue: false,
      description: 'Featured projects appear in the primary showcase carousel.',
    }),
    defineField({
      name: 'order',
      title: 'Display Order',
      type: 'number',
      description: 'Optional. Lower numbers appear first when set.',
      validation: (Rule) => Rule.integer(),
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
      title: 'Display Order',
      name: 'orderAsc',
      by: [{ field: 'order', direction: 'asc' }],
    },
  ],
  preview: {
    select: { title: 'title', subtitle: 'tagline', media: 'coverImage' },
  },
})
