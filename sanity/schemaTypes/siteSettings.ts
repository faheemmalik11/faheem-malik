import { defineField, defineType } from 'sanity'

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
      name: 'tagline',
      title: 'Tagline / Title',
      type: 'string',
      description: 'e.g. "Full-Stack Developer — Ideation to Deployment"',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'heroStatement',
      title: 'Hero Statement',
      type: 'text',
      rows: 3,
      description: 'The one paragraph that communicates the most with the least reading.',
    }),
    defineField({
      name: 'bio',
      title: 'Bio / About',
      type: 'array',
      of: [{ type: 'block' }],
      description: 'Rich text — the longer "about me" section.',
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
    defineField({
      name: 'integrations',
      title: 'Integrations',
      type: 'object',
      description: 'Config for live-fetched external content (GitHub repos, Medium RSS).',
      fields: [
        defineField({
          name: 'githubUsername',
          title: 'GitHub Username',
          type: 'string',
        }),
        defineField({
          name: 'githubPinnedRepos',
          title: 'GitHub Repos to Feature (optional override)',
          type: 'array',
          of: [{ type: 'string' }],
          description: 'Exact repo names. Leave empty to auto-pull all public repos sorted by recency/stars.',
        }),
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
  ],
  preview: {
    select: { title: 'name', subtitle: 'tagline' },
  },
})
