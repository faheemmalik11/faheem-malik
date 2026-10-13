'use client'

import { useActionState, useId } from 'react'
import { useFormStatus } from 'react-dom'

import { submitContact } from '@/app/(site)/contact-action'
import { LIMITS, type ContactState } from '@/lib/contact-schema'

const initialState: ContactState = { status: 'idle' }

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending}
      className="meta border border-line-strong px-5 py-2.5 text-ink transition-colors duration-150 hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:border-line disabled:text-ink-subtle"
    >
      {pending ? 'Sending…' : 'Send message'}
    </button>
  )
}

function Field({
  id,
  name,
  label,
  error,
  children,
}: {
  id: string
  name: string
  label: string
  error?: string
  children: (props: { id: string; name: string; describedBy?: string; invalid: boolean }) => React.ReactNode
}) {
  const errorId = `${id}-error`
  return (
    <p className="block">
      <label htmlFor={id} className="label block">
        {label}
      </label>
      <span className="mt-2 block">
        {children({ id, name, describedBy: error ? errorId : undefined, invalid: Boolean(error) })}
      </span>
      {error ? (
        <span id={errorId} className="meta mt-2 block text-accent-strong">
          {error}
        </span>
      ) : null}
    </p>
  )
}

const inputClass =
  'w-full border border-line bg-white px-3 py-2.5 text-body text-ink transition-colors duration-150 placeholder:text-ink-subtle hover:border-line-strong focus:border-accent focus:outline-none aria-[invalid=true]:border-accent-strong'

/**
 * The contact form. Progressive by construction: a plain form posting to a server
 * action, so submission works before hydration, and the result is announced in a live
 * region for assistive technology.
 */
export function ContactForm() {
  const [state, formAction] = useActionState(submitContact, initialState)
  const base = useId()
  const errors = state.status === 'error' ? state.fieldErrors : undefined

  if (state.status === 'success') {
    return (
      <div role="status" className="border border-line-strong bg-white p-6">
        <p className="label">Message sent</p>
        <p className="mt-3 max-w-reading text-body text-ink">
          Thank you — I read everything that arrives and will reply when I can.
        </p>
      </div>
    )
  }

  return (
    <form action={formAction} noValidate className="max-w-reading">
      {/* Honeypot. Hidden from sight and from assistive technology, never auto-filled. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={`${base}-company`}>Company</label>
        <input id={`${base}-company`} name="company" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="space-y-6">
        <Field id={`${base}-name`} name="name" label="Name" error={errors?.name}>
          {({ id, name, describedBy, invalid }) => (
            <input
              id={id}
              name={name}
              type="text"
              required
              autoComplete="name"
              maxLength={LIMITS.name}
              aria-invalid={invalid}
              aria-describedby={describedBy}
              className={inputClass}
            />
          )}
        </Field>

        <Field id={`${base}-email`} name="email" label="Email" error={errors?.email}>
          {({ id, name, describedBy, invalid }) => (
            <input
              id={id}
              name={name}
              type="email"
              required
              autoComplete="email"
              maxLength={LIMITS.email}
              aria-invalid={invalid}
              aria-describedby={describedBy}
              className={inputClass}
            />
          )}
        </Field>

        <Field id={`${base}-message`} name="message" label="Message" error={errors?.message}>
          {({ id, name, describedBy, invalid }) => (
            <textarea
              id={id}
              name={name}
              required
              rows={6}
              maxLength={LIMITS.message}
              aria-invalid={invalid}
              aria-describedby={describedBy}
              className={`${inputClass} resize-y`}
            />
          )}
        </Field>
      </div>

      <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
        <SubmitButton />
        <span role="status" aria-live="polite" className="meta text-accent-strong">
          {state.status === 'error' ? state.message : ''}
        </span>
      </div>
    </form>
  )
}
