'use client'

import { useActionState, useEffect, useId, useRef } from 'react'
import { useFormStatus } from 'react-dom'

import { submitContact } from '@/app/(site)/contact-action'
import { Arrow } from '@/components/primitives/arrow'
import { LIMITS, type ContactState } from '@/lib/contact-schema'

const initialState: ContactState = { status: 'idle' }

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <button type="submit" disabled={pending} data-pending={pending} className="btn btn-solid">
      {pending ? 'Sending…' : 'Send message'}
      <Arrow />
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
    <p className="group/field block">
      <label
        htmlFor={id}
        className="label block transition-colors duration-150 group-focus-within/field:text-accent-strong"
      >
        {label}
      </label>
      <span className="mt-2 block">
        {children({ id, name, describedBy: error ? errorId : undefined, invalid: Boolean(error) })}
      </span>
      {error ? (
        <span id={errorId} className="meta mt-2 flex items-baseline gap-2 text-accent-strong">
          <span aria-hidden className="relative -top-px size-1.5 shrink-0 rotate-45 bg-accent-strong" />
          {error}
        </span>
      ) : null}
    </p>
  )
}

// Square like the button, white so the field reads as a place to write on paper. Focus
// keeps the site's outline and adds a soft accent wash; an invalid field keeps a firm
// edge in the error tone until it is corrected.
const inputClass =
  'w-full rounded-[2px] border border-line-strong bg-white px-3.5 py-3 text-body text-ink transition-[border-color,box-shadow] duration-200 placeholder:text-ink-subtle hover:border-ink-subtle focus:border-accent focus:shadow-[0_0_0_4px_color-mix(in_oklab,var(--color-accent)_10%,transparent)] focus-visible:outline-offset-1 aria-[invalid=true]:border-accent-strong'

/**
 * The contact form. Progressive by construction: a plain form posting to a server
 * action, so submission works before hydration.
 *
 * Results are announced by moving focus rather than by live-region text alone: a
 * repeated, identical error is not re-read by most screen readers, and a region that
 * mounts with its content (the success panel) often is not read at all.
 */
export function ContactForm() {
  const [state, formAction] = useActionState(submitContact, initialState)
  const base = useId()
  const errors = state.status === 'error' ? state.fieldErrors : undefined
  const formRef = useRef<HTMLFormElement>(null)
  const messageRef = useRef<HTMLParagraphElement>(null)
  const successRef = useRef<HTMLDivElement>(null)

  // Every submission returns a new state object, so this runs once per result.
  useEffect(() => {
    if (state.status === 'success') {
      successRef.current?.focus()
    } else if (state.status === 'error') {
      const firstInvalid = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')
      ;(firstInvalid ?? messageRef.current)?.focus()
    }
  }, [state])

  if (state.status === 'success') {
    return (
      <div
        ref={successRef}
        role="status"
        tabIndex={-1}
        className="crop border border-line-strong bg-white p-6 [--crop-color:var(--color-accent)]"
      >
        <p className="label flex items-center gap-2.5 text-accent-strong">
          <svg aria-hidden width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M2 6.5 4.75 9 10 3" />
          </svg>
          Message sent
        </p>
        <p className="mt-3 max-w-reading text-body text-ink">
          Thank you. I read everything that arrives and will reply when I can.
        </p>
      </div>
    )
  }

  return (
    <form ref={formRef} action={formAction} noValidate className="max-w-reading">
      {/* Honeypot, hidden from sight and from assistive technology. Its name and label must
          not look like a profile field: browser autofill fills hidden inputs it recognises
          (it filled "company"), which silently discarded real messages. */}
      <div aria-hidden className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label htmlFor={`${base}-hp`}>Leave this empty</label>
        <input id={`${base}-hp`} name="hp_check" type="text" tabIndex={-1} autoComplete="off" />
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
        <p
          ref={messageRef}
          role="status"
          tabIndex={-1}
          className="meta text-accent-strong"
        >
          {state.status === 'error' ? state.message : ''}
        </p>
      </div>
    </form>
  )
}
