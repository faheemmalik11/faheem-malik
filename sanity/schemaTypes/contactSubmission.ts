import { defineField, defineType } from 'sanity'

// Written by the live site's contact-form API route via a Sanity write token.
// You read these in Studio as a simple inbox. Consider also wiring Resend for email notifications
// in addition to storing here, so you don't have to keep checking Studio.
export default defineType({
  name: 'contactSubmission',
  title: 'Contact Submissions',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
      readOnly: true,
    }),
    defineField({
      name: 'email',
      title: 'Email',
      type: 'string',
      readOnly: true,
    }),
    defineField({
      name: 'subject',
      title: 'Subject',
      type: 'string',
      readOnly: true,
    }),
    defineField({
      name: 'message',
      title: 'Message',
      type: 'text',
      rows: 5,
      readOnly: true,
    }),
    defineField({
      name: 'isRead',
      title: 'Read',
      type: 'boolean',
      initialValue: false,
      description: 'Toggle once you have actioned this. The only field meant to be edited in Studio.',
    }),
    defineField({
      name: 'submittedAt',
      title: 'Submitted At',
      type: 'datetime',
      readOnly: true,
    }),
  ],
  orderings: [
    {
      title: 'Newest First',
      name: 'submittedAtDesc',
      by: [{ field: 'submittedAt', direction: 'desc' }],
    },
  ],
  preview: {
    select: { title: 'name', subtitle: 'subject' },
  },
})
