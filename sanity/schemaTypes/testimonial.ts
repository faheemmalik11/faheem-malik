import { defineField, defineType } from 'sanity'

export default defineType({
  name: 'testimonial',
  title: 'Testimonial',
  type: 'document',
  fields: [
    defineField({
      name: 'authorName',
      title: 'Author Name',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'authorTitle',
      title: 'Author Title / Role',
      type: 'string',
    }),
    defineField({
      name: 'company',
      title: 'Company',
      type: 'string',
    }),
    defineField({
      name: 'authorAvatar',
      title: 'Author Avatar',
      type: 'image',
      options: { hotspot: true },
    }),
    defineField({
      name: 'content',
      title: 'Testimonial Text',
      type: 'text',
      rows: 4,
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'relatedProject',
      title: 'Related Project',
      type: 'reference',
      to: [{ type: 'project' }],
    }),
    defineField({
      name: 'sourcePlatform',
      title: 'Source',
      type: 'string',
      options: {
        list: [
          { title: 'Upwork', value: 'upwork' },
          { title: 'LinkedIn', value: 'linkedin' },
          { title: 'Email', value: 'email' },
          { title: 'Direct', value: 'direct' },
          { title: 'Other', value: 'other' },
        ],
      },
    }),
    defineField({
      name: 'sourceUrl',
      title: 'Source URL',
      type: 'url',
      description: 'Where the review can be read in full, such as the Upwork job or LinkedIn recommendation.',
      validation: (Rule) => Rule.uri({ scheme: ['http', 'https'] }),
    }),
    defineField({
      name: 'rating',
      title: 'Rating',
      type: 'number',
      description: 'Out of 5, as given on the source. Leave empty when the source has no rating.',
      validation: (Rule) => Rule.min(1).max(5).precision(1),
    }),
    defineField({
      name: 'reviewDate',
      title: 'Review Date',
      type: 'date',
      options: { dateFormat: 'MMM YYYY' },
    }),
    defineField({
      name: 'order',
      title: 'Display Order',
      type: 'number',
      validation: (Rule) => Rule.integer(),
    }),
    defineField({
      name: 'isVisible',
      title: 'Visible on Site',
      type: 'boolean',
      initialValue: true,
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
    select: { title: 'authorName', subtitle: 'company', media: 'authorAvatar' },
  },
})
