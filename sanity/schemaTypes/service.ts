import { defineField, defineType } from 'sanity'

export default defineType({
  name: 'service',
  title: 'Service',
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
      title: 'Page address',
      type: 'slug',
      description: 'Used in the address of this service page. Leave empty to use the title.',
      options: { source: 'title', maxLength: 96 },
    }),
    defineField({
      name: 'category',
      title: 'Category',
      type: 'string',
      options: {
        list: [
          { title: 'Web Development', value: 'web-dev' },
          { title: 'Mobile Development', value: 'mobile-dev' },
          { title: 'Backend / API', value: 'backend' },
          { title: 'UI/UX Design', value: 'design' },
          { title: 'Consulting', value: 'consulting' },
          { title: 'Maintenance / Support', value: 'maintenance' },
          { title: 'Other', value: 'other' },
        ],
      },
    }),
    defineField({
      name: 'icon',
      title: 'Icon',
      type: 'image',
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 3,
    }),
    defineField({
      name: 'painPoints',
      title: 'Problems clients come with',
      description: 'What is going wrong for the client. One short title and one or two plain sentences each.',
      type: 'array',
      of: [{ type: 'servicePoint' }],
    }),
    defineField({
      name: 'fixes',
      title: 'What I fix',
      description: 'How you solve each problem, written as what the client gets.',
      type: 'array',
      of: [{ type: 'servicePoint' }],
    }),
    defineField({
      name: 'risks',
      title: 'Issues you may face if you wait',
      description: 'What can go wrong if the problem is left alone.',
      type: 'array',
      of: [{ type: 'servicePoint' }],
    }),
    defineField({
      name: 'caseStudy',
      title: 'Case Study',
      type: 'reference',
      to: [{ type: 'project' }],
      description: 'A project that shows this service in practice. Both pages link to each other.',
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
    select: { title: 'title', subtitle: 'category' },
  },
})
