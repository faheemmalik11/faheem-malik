/**
 * Contact form validation and delivery.
 *
 * Server-only by construction: this module is imported solely by a `'use server'`
 * action, reads credentials from the server environment, and refuses to run in a
 * browser. Resend is called through its documented HTTP endpoint rather than its SDK —
 * one request does not justify a dependency.
 */
if (typeof window !== 'undefined') {
  throw new Error('lib/contact.ts is server-only and must not be imported by client code')
}

const RESEND_ENDPOINT = 'https://api.resend.com/emails'
const SEND_TIMEOUT_MS = 10_000

/** Payload limits, so the form cannot be used to push arbitrary volume at the inbox. */
export const LIMITS = { name: 100, email: 200, message: 4000 } as const

export type ContactFieldErrors = Partial<Record<'name' | 'email' | 'message', string>>

export type ContactState =
  | { status: 'idle' }
  | { status: 'success' }
  | { status: 'error'; message: string; fieldErrors?: ContactFieldErrors }

export type ContactInput = { name: string; email: string; message: string }

// Deliberately permissive: the only real test of an address is sending to it, and a
// strict pattern rejects valid addresses.
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateContact(input: ContactInput): ContactFieldErrors {
  const errors: ContactFieldErrors = {}

  if (!input.name) errors.name = 'Please add your name.'
  else if (input.name.length > LIMITS.name) errors.name = `Please keep this under ${LIMITS.name} characters.`

  if (!input.email) errors.email = 'Please add an email address so I can reply.'
  else if (input.email.length > LIMITS.email) errors.email = `Please keep this under ${LIMITS.email} characters.`
  else if (!emailPattern.test(input.email)) errors.email = 'That does not look like an email address.'

  if (!input.message) errors.message = 'Please add a message.'
  else if (input.message.length < 10) errors.message = 'A little more detail would help.'
  else if (input.message.length > LIMITS.message)
    errors.message = `Please keep this under ${LIMITS.message} characters.`

  return errors
}

export function isContactConfigured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.CONTACT_FROM_EMAIL)
}

/** True when the form should be offered at all. */
export function canAcceptMessages(recipient?: string) {
  return Boolean(recipient) && (isContactConfigured() || process.env.CONTACT_PREVIEW === 'log')
}

/**
 * Delivers the message, returning a plain result rather than throwing so the form can
 * show a useful state. The underlying error is logged for the operator.
 *
 * CONTACT_PREVIEW=log writes the message to the server log instead of sending, so the
 * whole path can be exercised locally without credentials. It is reported as previewed,
 * never as delivered.
 */
export async function sendContactMessage(
  input: ContactInput,
  to: string,
): Promise<{ ok: true; previewed: boolean } | { ok: false; reason: 'not-configured' | 'send-failed' }> {
  const subject = `Portfolio enquiry from ${input.name}`
  const text = `From: ${input.name} <${input.email}>\n\n${input.message}`

  if (process.env.CONTACT_PREVIEW === 'log') {
    console.info(`[contact] preview mode, nothing sent\nTo: ${to}\nSubject: ${subject}\n\n${text}`)
    return { ok: true, previewed: true }
  }

  if (!isContactConfigured()) {
    console.error('[contact] RESEND_API_KEY or CONTACT_FROM_EMAIL is not set')
    return { ok: false, reason: 'not-configured' }
  }

  try {
    const response = await fetch(RESEND_ENDPOINT, {
      method: 'POST',
      headers: {
        authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM_EMAIL,
        to: [to],
        reply_to: input.email,
        subject,
        text,
      }),
      signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
      cache: 'no-store',
    })

    if (!response.ok) {
      console.error(`[contact] Resend returned ${response.status}: ${await response.text()}`)
      return { ok: false, reason: 'send-failed' }
    }

    return { ok: true, previewed: false }
  } catch (error) {
    console.error('[contact] could not reach Resend:', error)
    return { ok: false, reason: 'send-failed' }
  }
}
