'use server'

import { LIMITS, type ContactState } from '@/lib/contact-schema'
import { sendContactMessage, validateContact } from '@/lib/contact'
import { getIdentity } from '@/lib/dev-content'

/** Trims and caps a field before validation, so an oversized post is cheap to reject. */
function field(data: FormData, key: string, max: number) {
  const raw = data.get(key)
  return typeof raw === 'string' ? raw.trim().slice(0, max + 1) : ''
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
    return { status: 'error', message: 'Please check the highlighted fields.', fieldErrors }
  }

  const identity = await getIdentity()
  const recipient = identity?.email
  if (!recipient) {
    console.error('[contact] no recipient address in site settings')
    return { status: 'error', message: 'The contact form is not available right now.' }
  }

  const result = await sendContactMessage(input, recipient)
  if (!result.ok) {
    return {
      status: 'error',
      message:
        result.reason === 'not-configured'
          ? 'The contact form is not available right now. Email works in the meantime.'
          : 'The message could not be sent. Please try again, or email directly.',
    }
  }

  return { status: 'success' }
}
