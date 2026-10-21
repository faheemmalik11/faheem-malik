import { defineField, defineType } from 'sanity'

// Named `code` with `language` and `code` fields on purpose: that is the shape the
// Portable Text markdown converter produces for fenced code, so pasted markdown lands
// here without any mapping.
export default defineType({
  name: 'code',
  title: 'Code block',
  type: 'object',
  fields: [
    defineField({
      name: 'language',
      title: 'Language',
      type: 'string',
      description: 'For highlighting, e.g. ts, tsx, js, json, bash, sql, groq, css, html, python, yaml.',
    }),
    defineField({
      name: 'code',
      title: 'Code',
      type: 'text',
      rows: 10,
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: { code: 'code', language: 'language' },
    prepare: ({ code, language }: { code?: string; language?: string }) => ({
      title: code?.split('\n')[0] || 'Empty code block',
      subtitle: language ? `Code · ${language}` : 'Code',
    }),
  },
})
