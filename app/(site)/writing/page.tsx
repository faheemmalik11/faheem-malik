import Link from 'next/link'

import { Container } from '@/components/primitives/container'
import { Section } from '@/components/primitives/section'
import { ReturnLink } from '@/components/site/return-link'
import { WritingList, formatWritingDate, writingHref } from '@/components/site/writing-list'
import { buildMetadata } from '@/lib/seo'
import { getIdentity, getWritingItems } from '@/lib/dev-content'
import { MarkdownText } from '@/components/site/markdown-text'

export async function generateMetadata() {
  const identity = await getIdentity()
  return buildMetadata(
    {
      path: '/writing',
      title: 'Writing',
      description: 'Essays written here, alongside pieces published elsewhere.',
    },
    identity,
  )
}

const sourceLabels: Record<string, string> = {
  native: 'Essay',
  medium: 'Medium',
  linkedin: 'LinkedIn',
}

export default async function WritingPage() {
  const items = await getWritingItems()
  const [lead, ...rest] = items
  const leadHref = lead ? writingHref(lead) : null
  const leadExternal = Boolean(leadHref && !leadHref.startsWith('/'))

  return (
    <main id="main">
      <Section spacing="default" as="header">
        <Container width="wide">
          <ReturnLink href="/" label="Home" />
          <p className="label mt-6">Writing</p>
          <h1 className="mt-5 max-w-[20ch] text-h1 font-medium text-ink">
            Thinking out loud, mostly about systems.
          </h1>
          <p className="mt-6 max-w-reading text-lead text-ink-muted">
            Essays written here alongside pieces published elsewhere. Wherever something
            first appeared, that is where it still lives.
          </p>
        </Container>
      </Section>

      {lead ? (
        <Section tone="surface" spacing="default">
          <Container width="wide">
            <div className="grid grid-cols-4 gap-x-6 lg:grid-cols-12 lg:gap-x-8">
              <div className="col-span-4 lg:col-span-8 lg:col-start-3">
                <p className="flex items-baseline gap-4">
                  <span className="meta">{formatWritingDate(lead.publishedAt)}</span>
                  <span className="label">{sourceLabels[lead.source] ?? lead.source}</span>
                </p>
                <h2 className="mt-4 max-w-[26ch] text-display font-medium text-ink">
                  {leadHref ? (
                    <Link
                      href={leadHref}
                      {...(leadExternal ? { target: '_blank', rel: 'noreferrer' } : {})}
                      className="underline decoration-line/60 decoration-1 underline-offset-[0.18em] transition-colors duration-200 hover:decoration-accent"
                    >
                      {lead.title}
                    </Link>
                  ) : (
                    lead.title
                  )}
                </h2>
                {lead.excerpt ? (
                  <p className="mt-6 max-w-reading text-lead text-ink-muted"><MarkdownText text={lead.excerpt} /></p>
                ) : null}
              </div>
            </div>
          </Container>
        </Section>
      ) : null}

      <Section spacing="spacious">
        <Container width="wide">
          {rest.length ? (
            <>
              <p className="label">Everything else</p>
              <div className="mt-8">
                <WritingList items={rest} />
              </div>
            </>
          ) : lead ? null : (
            <p className="label">Nothing has been published yet.</p>
          )}
        </Container>
      </Section>
    </main>
  )
}
