import { defineField, defineType } from 'sanity'

import { MarkdownPasteInput } from '../components/markdown-paste-input'

export default defineType({
  name: 'siteSettings',
  title: 'Site Settings',
  type: 'document',
  // Singleton — only one of these should ever exist. Enforce in deskStructure / studio config.
  fields: [
    defineField({
      name: 'name',
      title: 'Full Name',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'alternateName',
      title: 'Other Name',
      type: 'string',
      description:
        'Another name people search for, such as your full formal name. Search engines read it from the structured data; it is not shown on the page.',
    }),
    defineField({
      name: 'tagline',
      title: 'Tagline / Title',
      type: 'string',
      description: 'e.g. "Full-Stack Developer, from ideation to deployment"',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'heroStatement',
      title: 'Hero Statement',
      type: 'text',
      rows: 3,
      description: 'The one paragraph that communicates the most with the least reading.',
    }),
    // Homepage-only copy, so the homepage can change its positioning without rewriting the
    // About page, which keeps using heroStatement and currentFocus.
    defineField({
      name: 'homeHeadline',
      title: 'Homepage Headline',
      type: 'string',
      description: 'The main heading on the homepage. Leave empty to use the Hero Statement.',
      validation: (Rule) => Rule.max(90).warning('A long headline wraps onto many lines.'),
    }),
    defineField({
      name: 'homeIntro',
      title: 'Homepage Introduction',
      type: 'text',
      rows: 3,
      description: 'The paragraph under the homepage heading. Leave empty to use Current Focus.',
    }),
    defineField({
      name: 'bio',
      title: 'Bio / About',
      type: 'array',
      of: [{ type: 'block' }],
      components: { input: MarkdownPasteInput },
      description: 'Rich text for the longer "about me" section.',
    }),
    defineField({
      name: 'avatar',
      title: 'Avatar / Headshot',
      type: 'image',
      options: { hotspot: true },
    }),
    defineField({
      name: 'availability',
      title: 'Availability Status',
      type: 'string',
      options: {
        list: [
          { title: 'Open to work', value: 'open' },
          { title: 'Freelance only', value: 'freelance' },
          { title: 'Booked / Not available', value: 'booked' },
          { title: 'Open to select projects', value: 'selective' },
        ],
        layout: 'radio',
      },
      initialValue: 'open',
    }),
    defineField({
      name: 'location',
      title: 'Location',
      type: 'string',
    }),
    defineField({
      name: 'resumeFile',
      title: 'Resume / CV (PDF)',
      type: 'file',
      options: { accept: '.pdf' },
    }),
    defineField({
      name: 'email',
      title: 'Contact Email',
      type: 'string',
      validation: (Rule) => Rule.email(),
    }),
    defineField({
      name: 'phone',
      title: 'Phone',
      type: 'string',
    }),
    defineField({
      name: 'calLink',
      title: 'Cal.com Scheduling Link',
      type: 'url',
      description: 'Full embed/booking URL, e.g. https://cal.com/yourname/intro-call',
    }),
    defineField({
      name: 'socialLinks',
      title: 'Social & Platform Links',
      type: 'array',
      description: 'Order here controls display order in the footer / links section.',
      of: [
        {
          type: 'object',
          name: 'socialLink',
          fields: [
            defineField({
              name: 'platform',
              title: 'Platform',
              type: 'string',
              options: {
                list: [
                  { title: 'GitHub', value: 'github' },
                  { title: 'LinkedIn', value: 'linkedin' },
                  { title: 'Upwork', value: 'upwork' },
                  { title: 'Medium', value: 'medium' },
                  { title: 'X / Twitter', value: 'twitter' },
                  { title: 'Dribbble', value: 'dribbble' },
                  { title: 'Behance', value: 'behance' },
                  { title: 'YouTube', value: 'youtube' },
                  { title: 'Email', value: 'email' },
                  { title: 'Other', value: 'other' },
                ],
              },
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'label',
              title: 'Custom Label',
              type: 'string',
              description: 'Only needed if platform is "Other".',
            }),
            defineField({
              name: 'url',
              title: 'URL',
              type: 'url',
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'isVisible',
              title: 'Visible',
              type: 'boolean',
              initialValue: true,
            }),
          ],
          preview: {
            select: { title: 'platform', subtitle: 'url' },
          },
        },
      ],
    }),
    // Personal material that keeps the site a person rather than a profile. Content
    // only — no presentation controls.
    defineField({
      name: 'interests',
      title: 'Interests',
      type: 'array',
      of: [{ type: 'string' }],
      options: { layout: 'tags' },
      description: 'Genuine interests/obsessions that make you memorable.',
    }),
    defineField({
      name: 'stats',
      title: 'Homepage Figures',
      type: 'array',
      description:
        'Numbers shown in a band under the homepage hero, in this order. Drag to reorder. Leave empty to hide the band.',
      validation: (Rule) => Rule.max(4),
      of: [
        {
          type: 'object',
          name: 'stat',
          fields: [
            defineField({
              name: 'value',
              title: 'Figure',
              type: 'string',
              description: 'Exactly as it should read, e.g. 6, 500+, 10K+, 70%. A leading number counts up on scroll.',
              validation: (Rule) => Rule.required().max(8),
            }),
            defineField({
              name: 'label',
              title: 'Title',
              type: 'string',
              description: 'What the figure measures, e.g. "Years building software".',
              validation: (Rule) => Rule.required().max(60),
            }),
          ],
          preview: {
            select: { title: 'value', subtitle: 'label' },
          },
        },
      ],
    }),
    defineField({
      name: 'currentFocus',
      title: 'Current Focus',
      type: 'text',
      rows: 2,
      description: 'What you are working on, learning, or thinking about right now.',
    }),
    defineField({
      name: 'personalMedia',
      title: 'Selected Personal Media',
      type: 'array',
      description: 'Portraits, candid photos, workspace, objects: whatever supports identity.',
      of: [
        {
          type: 'image',
          options: { hotspot: true },
          fields: [
            defineField({
              name: 'caption',
              title: 'Caption',
              type: 'string',
            }),
          ],
        },
      ],
    }),
    defineField({
      name: 'integrations',
      title: 'Integrations',
      type: 'object',
      description: 'Config for live-fetched external content.',
      fields: [
        defineField({
          name: 'mediumUsername',
          title: 'Medium Username',
          type: 'string',
          description: 'Without the @ symbol.',
        }),
      ],
    }),
    defineField({
      name: 'seo',
      title: 'Default SEO',
      type: 'seoMeta',
    }),
    defineField({
      name: 'aboutSeo',
      title: 'About Page SEO',
      type: 'seoMeta',
      description: 'Title and descriptions for the About page. Leave empty to use the defaults.',
    }),
  ],
  preview: {
    select: { title: 'name', subtitle: 'tagline' },
  },
})
