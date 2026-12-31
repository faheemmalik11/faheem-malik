/**
 * Contact form validation and delivery.
 *
 * Server-only by construction: this module is imported solely by a `'use server'`
 * action and refuses to run in a browser. Messages go out through the Worker's
 * Cloudflare Email Service binding, so there is no API key to manage.
 */
if (typeof window !== 'undefined') {
  throw new Error('lib/contact.ts is server-only and must not be imported by client code')
}

import { getCloudflareContext } from '@opennextjs/cloudflare'

import {
  LIMITS,
  type ContactFieldErrors,
  type ContactInput,
} from '@/lib/contact-schema'

export type { ContactFieldErrors, ContactInput, ContactState } from '@/lib/contact-schema'

// Must stay in step with allowed_sender_addresses in wrangler.jsonc.
const FROM_ADDRESS = 'contact@faheemmalik.com'

type EmailBinding = {
  send(message: { to: string; from: { email: string; name: string }; replyTo: string; subject: string; text: string }): Promise<unknown>
}

/** The send_email binding, absent under `next dev`, which runs outside the Worker. */
function emailBinding() {
  try {
    return (getCloudflareContext().env as { EMAIL?: EmailBinding }).EMAIL
  } catch {
    return undefined
  }
}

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

// Preview can never apply to a production build (Vercel previews included), so a stray
// CONTACT_PREVIEW there cannot turn a dropped message into a "sent" confirmation.
function isPreviewMode() {
  return process.env.NODE_ENV !== 'production' && process.env.CONTACT_PREVIEW === 'log'
}

/**
 * True when the form should be offered at all. Deliberately independent of the email
 * binding: the home page is prerendered at build time, outside the Worker, so checking
 * it here would bake a missing form into the cached page. Sending checks per request.
 */
export function canAcceptMessages(recipient?: string) {
  return Boolean(recipient)
}

/**
 * Delivers the message, returning a plain result rather than throwing so the form can
 * show a useful state. The underlying error is logged for the operator.
 *
 * CONTACT_PREVIEW=log writes the message to the server log instead of sending, so the
 * whole path can be exercised locally without credentials. It is ignored in production
 * and reported as previewed, never as delivered.
 */
export async function sendContactMessage(
  input: ContactInput,
  to: string,
): Promise<{ ok: true; previewed: boolean } | { ok: false; reason: 'not-configured' | 'send-failed' }> {
  // Line breaks would end the Subject and From headers early.
  const name = input.name.replace(/[\r\n]+/g, ' ')
  const subject = `Portfolio enquiry from ${name}`
  const text = `From: ${input.name} <${input.email}>\n\n${input.message}`

  if (isPreviewMode()) {
    console.info(`[contact] preview mode, nothing sent\nTo: ${to}\nSubject: ${subject}\n\n${text}`)
    return { ok: true, previewed: true }
  }

  const email = emailBinding()
  if (!email) {
    console.error('[contact] the EMAIL send_email binding is not available')
    return { ok: false, reason: 'not-configured' }
  }

  try {
    await email.send({
      to,
      // The inbox row shows who wrote, while the address stays the site's own.
      from: { email: FROM_ADDRESS, name: `${name} via faheemmalik.com` },
      replyTo: input.email,
      subject,
      text,
    })
    return { ok: true, previewed: false }
  } catch (error) {
    // Email Service errors carry a code, e.g. E_SENDER_DOMAIN_NOT_AVAILABLE.
    console.error('[contact] send failed:', (error as { code?: string }).code ?? error)
    return { ok: false, reason: 'send-failed' }
  }
}
