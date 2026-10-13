import Link from 'next/link'

import { Container } from '@/components/primitives/container'

// Three destinations is few enough to show them all at every width, so there is no
// menu to open: no hamburger, no overlay, no client JavaScript. Wayfinding only — no
// contact CTA lives up here.
const links = [
  { href: '/projects', label: 'Work' },
  { href: '/writing', label: 'Writing' },
  { href: '/about', label: 'About' },
]

export function SiteHeader({ name }: { name: string }) {
  return (
    <header className="relative z-20 py-6 lg:py-8">
      <Container width="wide">
        <nav aria-label="Primary" className="flex items-baseline justify-between gap-6">
          <Link
            href="/"
            className="group text-[15px] font-medium tracking-tight text-ink transition-colors duration-150 hover:text-accent lg:text-base"
          >
            {name}
          </Link>

          <ul className="flex items-baseline gap-5 sm:gap-7">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="group relative inline-block py-1 text-[14px] text-ink-muted transition-colors duration-150 hover:text-ink active:text-accent lg:text-[15px]"
                >
                  {link.label}
                  {/*
                    The underline grows from the left on hover and focus. Scale rather
                    than width so it costs no layout, and it is driven by the group so
                    the whole hit area responds — touch devices get the active colour
                    shift above instead.
                  */}
                  <span
                    aria-hidden
                    className="absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-accent transition-transform duration-200 ease-out group-hover:scale-x-100 group-focus-visible:scale-x-100"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Container>
    </header>
  )
}
