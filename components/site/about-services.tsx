import { Container } from '@/components/primitives/container'
import { Section } from '@/components/primitives/section'
import { ChapterHead } from '@/components/site/chapter-head'
import { MarkdownText } from '@/components/site/markdown-text'
import { ServiceGrid } from '@/components/site/service-grid'
import type { Service } from '@/sanity/lib/types'

export type ServiceEntry = Service & { iconUrl: string | null }

/**
 * The kinds of work I take on, in the order set in Sanity: a heading in two voices, then
 * ruled tiles that open the full description on demand.
 */
export function AboutServices({ services, index }: { services: ServiceEntry[]; index: string }) {
  if (!services.length) return null

  return (
    <Section spacing="none" className="grain pt-(--space-section-compact) pb-(--space-section)" aria-labelledby="about-services">
      <Container width="wide">
        <ChapterHead index={index} label="Services" id="about-services" />
        <p className="mt-10 max-w-[16ch] text-display font-medium text-ink lg:mt-14">
          What I can <span className="font-serif font-light italic">help build</span>
        </p>
        <div className="mt-10 lg:mt-14">
          <ServiceGrid
            services={services.map((service) => ({
              id: service._id,
              title: service.title,
              iconUrl: service.iconUrl,
              description: service.description ? <MarkdownText text={service.description} /> : null,
            }))}
          />
        </div>
      </Container>
    </Section>
  )
}
