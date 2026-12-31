/**
 * Shapes and limits shared by the contact form and the server that validates it.
 *
 * Deliberately free of any delivery logic or credentials: the client component imports
 * this, never lib/contact.ts, so nothing server-only is pulled into the browser bundle.
 */

/** Payload limits, so the form cannot be used to push arbitrary volume at the inbox. */
export const LIMITS = { name: 100, email: 200, message: 4000 } as const

export type ContactFieldErrors = Partial<Record<'name' | 'email' | 'message', string>>

export type ContactInput = { name: string; email: string; message: string }

export type ContactState =
  | { status: 'idle' }
  | { status: 'success' }
  // values come back with every error: React resets the form after an action, and the
  // fields refill from them so nothing the visitor wrote is lost.
  | { status: 'error'; message: string; fieldErrors?: ContactFieldErrors; values?: ContactInput }
