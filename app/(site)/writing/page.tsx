import Link from 'next/link'
import type { CSSProperties } from 'react'

import { Container } from '@/components/primitives/container'
import { Section } from '@/components/primitives/section'
import { ChapterHead } from '@/components/site/chapter-head'
import { HeroGrid } from '@/components/site/hero-grid'
import { SectionNav } from '@/components/site/section-nav'
import { Arrow } from '@/components/primitives/arrow'
import { ReturnLink } from '@/components/site/return-link'
import { WritingList, formatWritingDate, writingHref } from '@/components/site/writing-list'
import { buildMetadata } from '@/lib/seo'
import { getIdentity, getWritingItems } from '@/lib/dev-content'
import type { WritingItem } from '@/lib/writing'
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

const longMonth = new Intl.DateTimeFormat('en-GB', { month: 'long', timeZone: 'UTC' })
const yearOf = (item: WritingItem) => new Date(item.publishedAt).getUTCFullYear()

/** A piece's link, with where it lives said for assistive technology when it leaves the site. */
function PieceLink({ item, className, children }: { item: WritingItem; className: string; children: React.ReactNode }) {
  const href = writingHref(item)
  if (!href) return <span className={className}>{children}</span>
  const external = !href.startsWith('/')
  return (
    <Link href={href} className={className} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>
      {children}
      {external ? <span className="sr-only"> (opens on {sourceLabels[item.source]})</span> : null}
    </Link>
  )
}

export default async function WritingPage() {
  const items = await getWritingItems()
  const [lead, ...others] = items
  // The next few get a row of their own; everything older is the archive, grouped by year.
  const recent = others.slice(0, 3)
  const archive = others.slice(3)
  const byYear = archive.reduce<Array<{ year: number; items: WritingItem[] }>>((groups, item) => {
    const year = yearOf(item)
    const group = groups.find((g) => g.year === year)
    if (group) group.items.push(item)
    else groups.push({ year, items: [item] })
    return groups
  }, [])

  const sourceCounts = Object.entries(
    items.reduce<Record<string, number>>((acc, item) => ({ ...acc, [item.source]: (acc[item.source] ?? 0) + 1 }), {}),
  )
  const firstYear = items.length ? Math.min(...items.map(yearOf)) : null

  const chapters = [
    { id: 'writing-intro', label: 'Introduction', show: true },
    { id: 'writing-latest', label: 'Latest', show: Boolean(lead) },
    { id: 'writing-recent', label: 'Recent', show: recent.length > 0 },
    { id: 'writing-archive', label: 'Archive', show: archive.length > 0 },
  ]
    .filter((chapter) => chapter.show)
    .map((chapter, i) => ({ ...chapter, index: String(i + 1).padStart(2, '0') }))
  const number = (id: string) => chapters.find((chapter) => chapter.id === id)?.index ?? ''

  return (
    <>
      {chapters.length > 2 ? <SectionNav sections={chapters} /> : null}
      <main id="main">
        {/* INTRODUCTION: the same blueprint opening as the homepage, with the page's own
            numbers hung beside the statement. */}
        <Section spacing="none" as="header" className="grain relative overflow-hidden pt-(--space-section-compact)">
          <HeroGrid className="inset-0" />
          <Container width="wide" className="relative">
            <div className="grid grid-cols-4 gap-x-6 gap-y-12 lg:grid-cols-12 lg:gap-x-8">
              <div className="col-span-4 lg:col-span-8">
                <ReturnLink href="/" label="Home" />
                <p id="writing-intro" className="label enter mt-8">
                  <span aria-hidden className="mr-3 text-ink-subtle">01</span>
                  Writing
                </p>
                <h1 className="enter mt-6 max-w-[14ch] text-hero font-medium text-ink" style={{ '--i': 1 } as CSSProperties}>
                  Thinking out loud, mostly about systems.
                </h1>
                <p className="enter mt-8 max-w-reading text-lead text-ink-muted lg:mt-10" style={{ '--i': 2 } as CSSProperties}>
                  Essays written here alongside pieces published elsewhere. Wherever something
                  first appeared, that is where it still lives.
                </p>
              </div>

              {items.length ? (
                <dl className="enter col-span-4 space-y-6 self-end lg:col-span-3 lg:col-start-10 lg:rule-v lg:pl-6" style={{ '--i': 3 } as CSSProperties}>
                  <div>
                    <dt className="label">Pieces</dt>
                    <dd className="mt-1.5 font-serif text-h1 font-light italic leading-none text-ink">
                      {String(items.length).padStart(2, '0')}
                    </dd>
                  </div>
                  {firstYear ? (
                    <div>
                      <dt className="label">Since</dt>
                      <dd className="meta mt-1.5 text-ink">{firstYear}</dd>
                    </div>
                  ) : null}
                  <div>
                    <dt className="label">Where it lives</dt>
                    <dd className="meta mt-1.5 text-ink">
                      {sourceCounts.map(([source, count]) => `${sourceLabels[source] ?? source} ${count}`).join(' · ')}
                    </dd>
                  </div>
                </dl>
              ) : null}
            </div>
          </Container>
          <div aria-hidden className="ruler mt-(--space-section-compact)" />
        </Section>

        {!lead ? (
          <Section spacing="spacious">
            <Container width="wide">
              <p className="label">Nothing has been published yet.</p>
            </Container>
          </Section>
        ) : null}

        {/* LATEST: one piece given the room of an exhibit, its month set large like a plate number. */}
        {lead ? (
          <Section tone="surface" spacing="default" className="grain" aria-labelledby="writing-latest">
            <Container width="wide">
              <ChapterHead index={number('writing-latest')} label="Latest" id="writing-latest" />
              <article className="group relative mt-12 grid grid-cols-4 gap-x-6 gap-y-8 lg:mt-16 lg:grid-cols-12 lg:gap-x-8">
                <p className="col-span-4 lg:col-span-3" aria-label={formatWritingDate(lead.publishedAt)}>
                  <span aria-hidden className="block font-serif text-h1 font-light italic leading-none text-ink-subtle transition-colors duration-200 group-hover:text-accent">
                    {longMonth.format(new Date(lead.publishedAt))}
                  </span>
                  <span aria-hidden className="mt-2 block font-serif text-hero font-light italic leading-[0.9] text-ink">
                    {yearOf(lead)}
                  </span>
                </p>
                <div className="col-span-4 lg:col-span-8 lg:col-start-5">
                  <p className="label">{sourceLabels[lead.source] ?? lead.source}</p>
                  <h2 className="mt-4 max-w-[22ch] text-display font-medium text-ink">
                    <PieceLink
                      item={lead}
                      className="underline decoration-line/60 decoration-1 underline-offset-[0.18em] transition-colors duration-200 after:absolute after:inset-0 group-hover:decoration-accent"
                    >
                      {lead.title}
                    </PieceLink>
                  </h2>
                  {lead.excerpt ? (
                    <p className="mt-6 max-w-reading text-lead text-ink-muted">
                      <MarkdownText text={lead.excerpt} />
                    </p>
                  ) : null}
                  <p className="label mt-8 inline-flex items-center gap-3 text-ink">
                    {writingHref(lead)?.startsWith('/') ? 'Read the essay' : `Read on ${sourceLabels[lead.source] ?? 'the original site'}`}
                    <Arrow
                      direction={writingHref(lead)?.startsWith('/') ? 'right' : 'up-right'}
                      className="group-arrow text-accent"
                    />
                  </p>
                </div>
              </article>
            </Container>
          </Section>
        ) : null}

        {/* RECENT: a row of columns divided by hairlines, so the next few read side by side
            before the list begins. */}
        {recent.length ? (
          <Section spacing="default" aria-labelledby="writing-recent">
            <Container width="wide">
              <ChapterHead index={number('writing-recent')} label="Recent" id="writing-recent" />
              <ul className="mt-10 grid gap-y-12 lg:mt-14 lg:grid-cols-3">
                {recent.map((item) => (
                  <li
                    key={item.id}
                    className="group relative border-t border-line pt-6 transition-colors duration-200 hover:border-accent lg:border-t-0 lg:border-l lg:px-8 lg:pt-0 lg:first:border-l-0 lg:first:pl-0 lg:last:pr-0"
                  >
                    <p className="flex items-baseline justify-between gap-4">
                      <span className="meta">{formatWritingDate(item.publishedAt)}</span>
                      <span className="label">{sourceLabels[item.source] ?? item.source}</span>
                    </p>
                    <h3 className="mt-5 max-w-[20ch] text-h2 font-medium text-ink">
                      <PieceLink
                        item={item}
                        className="block underline decoration-transparent decoration-1 underline-offset-[0.18em] transition-[translate,text-decoration-color] duration-300 ease-(--ease-out) after:absolute after:inset-0 group-hover:translate-x-1 group-hover:decoration-accent"
                      >
                        {item.title}
                      </PieceLink>
                    </h3>
                    {item.excerpt ? (
                      <p className="mt-4 line-clamp-4 max-w-reading text-body text-ink-muted">
                        <MarkdownText text={item.excerpt} />
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </Container>
          </Section>
        ) : null}

        {/* ARCHIVE: the full index, a year at a time, with the year held in view beside its rows. */}
        {archive.length ? (
          <Section tone="strong" spacing="spacious" className="grain" aria-labelledby="writing-archive">
            <Container width="wide">
              <ChapterHead index={number('writing-archive')} label="Archive" id="writing-archive" />
              <div className="mt-10 lg:mt-14">
                {byYear.map((group) => (
                  <section
                    key={group.year}
                    aria-label={String(group.year)}
                    className="grid grid-cols-4 gap-x-6 gap-y-4 pb-12 last:pb-0 lg:grid-cols-12 lg:gap-x-8 lg:pb-16"
                  >
                    <p
                      aria-hidden
                      className="col-span-4 font-serif text-display font-light italic leading-none text-ink-subtle lg:sticky lg:top-24 lg:col-span-3 lg:self-start"
                    >
                      {group.year}
                    </p>
                    <div className="col-span-4 lg:col-span-9">
                      <WritingList items={group.items} />
                    </div>
                  </section>
                ))}
              </div>
            </Container>
          </Section>
        ) : null}
      </main>
    </>
  )
}
