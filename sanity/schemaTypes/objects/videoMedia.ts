import { defineField, defineType } from 'sanity'

// Supporting video media for the content that owns it. Replaces the former standalone
// `demoVideo` document type — video is project/content media, not its own destination.
export default defineType({
  name: 'videoMedia',
  title: 'Video',
  type: 'object',
  fields: [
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
      name: 'caption',
      title: 'Caption',
      type: 'string',
    }),
  ],
  preview: {
    select: { title: 'caption', media: 'thumbnail' },
    prepare: ({ title, media }) => ({ title: title || 'Video', media }),
  },
})
