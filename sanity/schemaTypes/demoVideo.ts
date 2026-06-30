import { defineField, defineType } from 'sanity'

export default defineType({
  name: 'demoVideo',
  title: 'Demo Video',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 2,
    }),
    defineField({
      name: 'videoType',
      title: 'Video Type',
      type: 'string',
      options: {
        list: [
          { title: 'Hosted File (upload)', value: 'file' },
          { title: 'YouTube/Vimeo Embed URL', value: 'embed' },
        ],
        layout: 'radio',
      },
      initialValue: 'embed',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'videoFile',
      title: 'Video File',
      type: 'file',
      options: { accept: 'video/*' },
      hidden: ({ parent }) => parent?.videoType !== 'file',
    }),
    defineField({
      name: 'embedUrl',
      title: 'Embed URL',
      type: 'url',
      description: 'Full YouTube or Vimeo URL.',
      hidden: ({ parent }) => parent?.videoType !== 'embed',
    }),
    defineField({
      name: 'thumbnail',
      title: 'Thumbnail / Poster Image',
      type: 'image',
      options: { hotspot: true },
    }),
    defineField({
      name: 'relatedProject',
      title: 'Related Project',
      type: 'reference',
      to: [{ type: 'project' }],
    }),
    defineField({
      name: 'order',
      title: 'Display Order',
      type: 'number',
      validation: (Rule) => Rule.required().integer(),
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
    select: { title: 'title', media: 'thumbnail' },
  },
})
