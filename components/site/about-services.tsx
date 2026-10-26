import type { CSSProperties } from 'react'

import { Container } from '@/components/primitives/container'
import { Section } from '@/components/primitives/section'
import { ChapterHead } from '@/components/site/chapter-head'
import type { Service } from '@/sanity/lib/types'
import { MarkdownText } from '@/components/site/markdown-text'

export type ServiceEntry = Service & { iconUrl: string | null }

/**
 * The kinds of work I take on, in the order set in Sanity. A list with hairlines, like the
 * history above it, rather than a grid of sales cards: the descriptions carry it.
 */
export function AboutServices({ services, index }: { services: ServiceEntry[]; index: string }) {
  if (!services.length) return null

  return (
    <Section spacing="default" className="grain" aria-labelledby="about-services">
      <Container width="wide">
        <ChapterHead index={index} label="Services" id="about-services" />
        <div className="mt-10 grid grid-cols-4 gap-x-6 gap-y-10 lg:mt-14 lg:grid-cols-12 lg:gap-x-8">
          {/* Stays in view beside a long list, so the column never reads as empty space. */}
          <div className="col-span-4 lg:sticky lg:top-24 lg:col-span-4 lg:self-start">
            <p className="max-w-[14ch] text-h1 font-medium text-ink">What I can help build</p>
          </div>

          <ul className="col-span-4 lg:col-span-7 lg:col-start-6">
            {services.map((service, i) => (
              <li
                key={service._id}
                className="group grid grid-cols-[2.25rem_1fr] gap-x-5 border-t border-line py-7 first:border-t-0 first:pt-0 lg:first:border-t lg:first:pt-7"
              >
                {service.iconUrl ? <ServiceIcon url={service.iconUrl} /> : (
                  <span aria-hidden className="label pt-1.5 tabular-nums text-ink-subtle transition-colors duration-200 group-hover:text-accent">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                )}
                <div>
                  <h3 className="text-h3 font-medium text-ink">{service.title}</h3>
                  {service.description ? (
                    <p className="mt-2 max-w-reading text-body text-ink-muted"><MarkdownText text={service.description} /></p>
                  ) : null}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </Section>
  )
}

/**
 * Drawn through a mask so the uploaded SVG takes the site's ink and accent instead of its
 * own colours, and so nothing in the file can run on the page. Decorative: the title names it.
 */
function ServiceIcon({ url }: { url: string }) {
  const mask = `url("${url}") center / 1.125rem 1.125rem no-repeat`
  return (
    <span
      aria-hidden
      className="mt-0.5 grid size-9 place-items-center rounded-[4px] border border-line bg-paper transition-colors duration-200 group-hover:border-accent/40"
    >
      <span
        className="size-[1.125rem] bg-ink-muted transition-colors duration-200 group-hover:bg-accent"
        style={{ mask, WebkitMask: mask } as CSSProperties}
      />
    </span>
  )
}
