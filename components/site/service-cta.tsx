import Link from 'next/link'

import { Arrow } from '@/components/primitives/arrow'
import { Container } from '@/components/primitives/container'
import { Section } from '@/components/primitives/section'
import { CalendlyButton } from '@/components/site/calendly-button'

export function ServiceCta({ tone }: { tone: 'paper' | 'surface' | 'strong' }) {
  const calendlyUrl = process.env.NEXT_PUBLIC_CALENDLY_URL

  return (
    <Section tone={tone} spacing="compact" aria-labelledby="service-cta">
      <Container width="wide">
        <h2 id="service-cta" className="max-w-[20ch] text-display font-medium text-ink">
          Not sure what you need?
        </h2>
        <p className="mt-5 max-w-reading text-lead text-ink-muted">
          Tell me what is slowing your team down. I will tell you honestly if I can help.
        </p>
        <p className="mt-8 flex flex-wrap items-center gap-4">
          {calendlyUrl ? (
            <CalendlyButton url={calendlyUrl} className="btn" cue>
              Book a free call
              <span className="sr-only"> (opens the scheduling page)</span>
              <Arrow direction="up-right" />
            </CalendlyButton>
          ) : null}
          <Link href="/#contact" className="btn">
            Send a message
            <Arrow />
          </Link>
        </p>
      </Container>
    </Section>
  )
}
