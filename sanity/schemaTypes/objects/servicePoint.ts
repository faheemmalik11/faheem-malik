import { defineField, defineType } from 'sanity'

export default defineType({
  name: 'servicePoint',
  title: 'Point',
  type: 'object',
  fields: [
    defineField({ name: 'title', title: 'Short title', type: 'string', validation: (Rule) => Rule.required() }),
    defineField({ name: 'text', title: 'Explanation', type: 'text', rows: 3, validation: (Rule) => Rule.required() }),
  ],
  preview: { select: { title: 'title', subtitle: 'text' } },
})
