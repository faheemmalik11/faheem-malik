import { defineField, defineType } from 'sanity'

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
      type: 'string',
      description: 'Shown on the card before someone clicks in. Make it count.',
      validation: (Rule) => Rule.max(140),
    }),
    defineField({
      name: 'coverImage',
      title: 'Cover Image',
      type: 'image',
      options: { hotspot: true },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'gallery',
      title: 'Gallery Images',
      type: 'array',
      of: [{ type: 'image', options: { hotspot: true } }],
      description: 'Drag to reorder. Additional screenshots/visuals for the case study.',
    }),
    defineField({
      name: 'demoVideo',
      title: 'Demo Video',
      type: 'reference',
      to: [{ type: 'demoVideo' }],
    }),

    // ── Case study structure: problem → approach → outcome ──
    defineField({
      name: 'problem',
      title: 'The Problem',
      type: 'array',
      of: [{ type: 'block' }],
      description: 'What was the client/user need or pain point?',
    }),
    defineField({
      name: 'approach',
      title: 'The Approach',
      type: 'array',
      of: [{ type: 'block' }],
      description: 'How did you solve it — architecture, decisions, trade-offs.',
    }),
    defineField({
      name: 'outcome',
      title: 'The Outcome',
      type: 'array',
      of: [{ type: 'block' }],
      description: 'Results, metrics, client impact.',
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
      description: 'Lower numbers appear first. Used for manual ordering across the projects list.',
      validation: (Rule) => Rule.required().integer(),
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
