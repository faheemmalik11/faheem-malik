import { VT323 } from 'next/font/google'

// A terminal-style bitmap face for the Writing page's dates and marginal notes only. It is
// loaded where it is imported, so no other page pays for it.
export const pixelFont = VT323({
  weight: '400',
  subsets: ['latin'],
  variable: '--font-pixel',
  display: 'swap',
})
