'use server'

import { getCloudflareContext } from '@opennextjs/cloudflare'
import { headers } from 'next/headers'

import { LIMITS, type ContactState } from '@/lib/contact-schema'
import { sendContactMessage, validateContact } from '@/lib/contact'
import { getIdentity } from '@/lib/dev-content'

/** Trims and caps a field before validation, so an oversized post is cheap to reject. */
function field(data: FormData, key: string, max: number) {
  const raw = data.get(key)
  return typeof raw === 'string' ? raw.trim().slice(0, max + 1) : ''
}

type RateLimiter = { limit(options: { key: string }): Promise<{ success: boolean }> }

/**
 * Three sends per IP a minute, through the Workers rate limiting binding. Counts are kept
 * per Cloudflare location, which is enough to stop an inbox flood. Local dev has no
 * binding and no client IP, so it is not limited there.
 */
async function withinRateLimit() {
  const ip = (await headers()).get('cf-connecting-ip')
  if (!ip) return true
  let limiter: RateLimiter | undefined
  try {
    limiter = (getCloudflareContext().env as { CONTACT_RATE_LIMITER?: RateLimiter }).CONTACT_RATE_LIMITER
  } catch {
    return true
  }
  if (!limiter) return true
  const { success } = await limiter.limit({ key: ip })
  return success
}

/**
 * Handles a contact submission. Validation runs here regardless of what the browser
 * did, and the recipient comes from site settings rather than the form, so the endpoint
 * cannot be used to mail arbitrary addresses.
 */
export async function submitContact(
  _previous: ContactState,
  formData: FormData,
): Promise<ContactState> {
  // Honeypot: a field no person sees and no real submission fills in. Report success so
  // a bot gains nothing from the difference. This is the only spam measure in code;
  // request rate limiting, if ever needed, belongs at the hosting/firewall layer.
  const trap = formData.get('hp_check')
  if (typeof trap === 'string' && trap !== '') {
    console.warn('[contact] honeypot filled, message dropped')
    return { status: 'success' }
  }

  const input = {
    name: field(formData, 'name', LIMITS.name),
    email: field(formData, 'email', LIMITS.email),
    message: field(formData, 'message', LIMITS.message),
  }

  const fieldErrors = validateContact(input)
  if (Object.keys(fieldErrors).length > 0) {
    return { status: 'error', message: 'Please check the highlighted fields.', fieldErrors, values: input }
  }

  if (!(await withinRateLimit())) {
    return {
      status: 'error',
      message: 'Several messages were sent from here in the last minute. Please wait a minute and send again.',
      values: input,
    }
  }

  // The inbox is a Worker variable, not the public address in site settings: Email Service
  // only delivers to verified destinations, and the shown address is a routing alias.
  const recipient = process.env.CONTACT_TO_EMAIL || (await getIdentity())?.email
  if (!recipient) {
    console.error('[contact] no recipient: set CONTACT_TO_EMAIL or the site settings email')
    return { status: 'error', message: 'The contact form is not available right now.', values: input }
  }

  const result = await sendContactMessage(input, recipient)
  if (!result.ok) {
    return {
      status: 'error',
      message:
        result.reason === 'not-configured'
          ? 'The contact form is not available right now. Email works in the meantime.'
          : 'The message could not be sent. Please try again, or email directly.',
      values: input,
    }
  }

  return { status: 'success' }
}
