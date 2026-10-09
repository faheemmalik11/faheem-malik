import { notFound } from 'next/navigation'

import { DevMediaPlaceholder } from '@/components/dev/dev-media-placeholder'
import { Container } from '@/components/primitives/container'
import { MediaFrame } from '@/components/primitives/media-frame'
import { Prose } from '@/components/primitives/prose'
import { Section } from '@/components/primitives/section'
import { devProjectsBySlug } from '@/fixtures'

/**
 * DEVELOPMENT ONLY — a specimen sheet for reviewing the visual foundation.
 *
 * This is not a portfolio page and must not become one: it exists to inspect type
 * scale, colour, spacing, primitives and interaction states in isolation. It returns
 * 404 in a production build, so fictional fixture content cannot reach a real visitor.
 */
export const metadata = { title: 'Visual foundation (dev)', robots: { index: false } }

const swatches = [
  ['paper', 'bg-paper'],
  ['surface', 'bg-surface'],
  ['surface-strong', 'bg-surface-strong'],
  ['line', 'bg-line'],
  ['line-strong', 'bg-line-strong'],
  ['accent', 'bg-accent'],
  ['accent-strong', 'bg-accent-strong'],
] as const

export default function VisualFoundationPreview() {
  if (process.env.NODE_ENV === 'production') notFound()

  // One fixture story, used only to judge long-form reading treatment.
  const story = devProjectsBySlug['warehouse-slotting-rewrite']

  return (
    <main>
      <Section tone="strong" spacing="compact">
        <Container>
          <p className="label">Development preview — not a portfolio page</p>
          <h1 className="mt-3 text-h1">Visual foundation</h1>
          <p className="mt-4 max-w-text text-lead text-ink-muted">
            Type scale, colour, spacing and primitives for review. Content below is
            fictional fixture material and imagery is a placeholder treatment.
          </p>
        </Container>
      </Section>

      <Section>
        <Container>
          <p className="label">Type scale</p>
          <div className="mt-6 space-y-6 border-t border-line pt-6">
            <p className="text-display">Display</p>
            <p className="text-h1">Heading one</p>
            <p className="text-h2">Heading two</p>
            <p className="text-h3">Heading three</p>
            <p className="max-w-text text-lead text-ink-muted">
              Lead paragraph, used to carry a section opening without becoming a
              heading. It should stay comfortable at any viewport width.
            </p>
            <p className="max-w-reading text-body">
              Body copy at the reading measure. The line length is constrained so a
              wide screen does not produce unreadably long lines.
            </p>
            <p className="text-small text-ink-muted">Small supporting text.</p>
            <p className="label">Label / metadata</p>
          </div>
        </Container>
      </Section>

      <Section tone="surface">
        <Container>
          <p className="label">Colour and surfaces</p>
          <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
            {swatches.map(([name, cls]) => (
              <li key={name}>
                <div className={`h-20 rounded-sm border border-line ${cls}`} />
                <p className="label mt-2">{name}</p>
              </li>
            ))}
          </ul>
          <p className="mt-8 max-w-text text-small text-ink-muted">
            Text tones: <span className="text-ink">ink</span>,{' '}
            <span className="text-ink-muted">ink-muted</span>,{' '}
            <span className="text-ink-subtle">ink-subtle</span>. All three meet WCAG AA
            against paper and surface.
          </p>
        </Container>
      </Section>

      <Section>
        <Container>
          <p className="label">Interaction</p>
          <p className="mt-6 max-w-text text-body">
            A <a className="link" href="#interaction">restrained link</a> shifts colour
            and underline on hover. Tab to it to see the focus ring. Transitions are
            short and disabled entirely under reduced-motion.
          </p>
        </Container>
      </Section>

      <Section tone="surface">
        <Container>
          <p className="label">Media frame — development placeholder</p>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <MediaFrame ratio="wide">
              <DevMediaPlaceholder label="Cover" note="16:9" />
            </MediaFrame>
            <MediaFrame ratio="portrait">
              <DevMediaPlaceholder label="Gallery" note="3:4" />
            </MediaFrame>
            <MediaFrame ratio="square">
              <DevMediaPlaceholder label="Portrait" note="1:1" />
            </MediaFrame>
          </div>
        </Container>
      </Section>

      <Section>
        <Container width="wide">
          <p className="label">Reading treatment — fictional fixture content</p>
          <h2 className="mt-3 text-h2">{story.storySections?.[0]?.heading}</h2>
          <Prose className="mt-6">
            {story.storySections?.[0]?.body.map((block) => (
              <p key={block._key}>
                {(block.children as { _key: string; text: string }[] | undefined)
                  ?.map((child) => child.text)
                  .join('')}
              </p>
            ))}
          </Prose>
        </Container>
      </Section>

      <Section tone="strong" spacing="compact">
        <Container>
          <p className="label">Section tones above: strong / paper / surface / paper / surface / paper / strong</p>
        </Container>
      </Section>
    </main>
  )
}
