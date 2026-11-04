import { HeroGrid } from '@/components/site/hero-grid'
import { Container } from '@/components/primitives/container'
import { Section } from '@/components/primitives/section'
import { BlogEntry } from '@/components/site/blog-entry'
import { ReturnLink } from '@/components/site/return-link'
import { buildMetadata } from '@/lib/seo'
import { getIdentity, getWritingItems } from '@/lib/dev-content'
import { getWritingThumbs } from '@/lib/writing-thumbs'

export async function generateMetadata() {
  const identity = await getIdentity()
  return buildMetadata(
    {
      path: '/writing',
      title: 'Blogs',
      description: 'Blog posts about building software, written here and on other sites.',
    },
    identity,
  )
}

export default async function WritingPage() {
  const items = await getWritingItems()
  const thumbs = await getWritingThumbs(items)

  return (
    <main id="main">
      <Section spacing="none" as="header" className="grain relative overflow-hidden pt-8 lg:pt-8">
        <HeroGrid className="inset-0" />
        <Container width="wide" className="relative">
          <ReturnLink href="/" label="Home" />
          <div className="mt-7 lg:max-w-[calc(10/12*100%)]">
            <h1 className="enter max-w-[20ch] text-display font-medium text-ink">
              Blog posts{' '}
              <span className="font-serif font-light italic">about building software.</span>
            </h1>
            <p className="enter mt-4 max-w-reading text-lead text-ink-muted" style={{ '--i': 1 } as React.CSSProperties}>
              Some posts are written here. Others were first published on other sites, and they open there.
            </p>
          </div>
        </Container>
        <div aria-hidden className="ruler mt-8 lg:mt-10" />
      </Section>

      <Section tone="surface" spacing="none" className="pt-10 pb-16 lg:pt-14 lg:pb-24">
        <Container width="wide">
          {items.length ? (
            <ul className="border-b border-line-strong">
              {items.map((item) => (
                <BlogEntry key={item.id} item={item} thumbUrl={thumbs[item.id]} heading="h2" />
              ))}
            </ul>
          ) : (
            <p className="py-12 text-lead text-ink-muted">There are no blog posts yet. Please check again soon.</p>
          )}
        </Container>
      </Section>
    </main>
  )
}
