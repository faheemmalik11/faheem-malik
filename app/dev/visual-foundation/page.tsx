import { notFound } from 'next/navigation'

import { DevMediaPlaceholder } from '@/components/dev/dev-media-placeholder'
import { Container } from '@/components/primitives/container'
import { MediaFrame } from '@/components/primitives/media-frame'
import { Prose } from '@/components/primitives/prose'
import { Section } from '@/components/primitives/section'
import { devProjectsBySlug, devSiteSettings, devWritingFeed } from '@/fixtures'

/**
 * DEVELOPMENT ONLY — a visual direction study, not the real homepage.
 *
 * Three compositions share one idea: a 12-column grid with an asymmetric spine. Main
 * content sits left of centre; a narrow margin rail carries mono metadata against a
 * hairline, the way an exhibition catalogue annotates a plate. That gives hierarchy
 * (huge display type against small technical metadata) and asymmetry from the grid
 * itself rather than from decoration.
 *
 * Compositions are built inline on purpose: they are a direction to review, not
 * reusable components. Returns 404 in a production build.
 */
export const metadata = { title: 'Visual direction study (dev)', robots: { index: false } }

const monthYear = new Intl.DateTimeFormat('en-GB', { month: 'short', year: 'numeric' })
const formatDate = (iso: string) => monthYear.format(new Date(iso))

const sourceLabels: Record<string, string> = {
  native: 'Essay',
  medium: 'Medium',
  linkedin: 'LinkedIn',
}

export default function VisualDirectionStudy() {
  if (process.env.NODE_ENV === 'production') notFound()

  const project = devProjectsBySlug['warehouse-slotting-rewrite']
  const [lead, ...rest] = devWritingFeed
  const story = project.storySections?.[2]

  return (
    <>
      {/* Development chrome — deliberately not part of the composition. */}
      <div className="border-b border-line-strong bg-surface-strong">
        <Container width="wide">
          <p className="label py-2">
            Development preview · visual direction study · fictional content
          </p>
        </Container>
      </div>

      <main>
        {/*
          1. IDENTITY
          The statement holds columns 1–8 and the portrait follows immediately at 9–12,
          so the two read as one composition instead of sitting at opposite edges. The
          asymmetry now comes from the 8/4 split and from the portrait dropping below
          the statement's first line, not from empty columns in between.
        */}
        <Section spacing="spacious" as="header">
          <Container width="wide">
            <div className="grid grid-cols-4 gap-x-6 gap-y-12 lg:grid-cols-12 lg:gap-x-8">
              <div className="col-span-4 lg:col-span-8">
                <p className="label">{devSiteSettings.tagline}</p>
                {/* Measure tuned in `ch` so the statement breaks into three confident
                    lines on desktop and stays unclipped at narrow widths. */}
                <h1 className="mt-6 max-w-[15ch] text-hero font-medium text-ink lg:mt-8">
                  I build the unglamorous parts of software.
                </h1>
                <p className="mt-8 max-w-reading text-lead text-ink-muted lg:mt-10">
                  Queues, migrations, the job that runs at 3am — and I like it when they
                  stop being interesting.
                </p>

                {/*
                  Interests as a quiet mono row along the foot of the statement:
                  personal character without a decorative widget.
                */}
                <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2 border-t border-line pt-5 lg:mt-14">
                  {devSiteSettings.interests?.map((interest) => (
                    <li key={interest} className="meta">
                      {interest}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Portrait sits adjacent to the statement and drops to meet its body copy. */}
              <div className="col-span-4 lg:col-span-4 lg:col-start-9 lg:mt-14">
                <MediaFrame ratio="portrait">
                  <DevMediaPlaceholder label="Portrait" note="3:4" />
                </MediaFrame>

                {/*
                  Margin rail. Hairline and single column on desktop; on mobile it stays
                  one column too, because readable rows matter more than fitting
                  metadata into narrow halves.
                */}
                <dl className="mt-7 space-y-5 lg:rule-v lg:pl-6">
                  <div>
                    <dt className="label">Based in</dt>
                    <dd className="meta mt-1.5 text-ink">{devSiteSettings.location}</dd>
                  </div>
                  <div>
                    <dt className="label">Available</dt>
                    <dd className="meta mt-1.5 text-ink">Select projects</dd>
                  </div>
                  <div>
                    <dt className="label">Currently</dt>
                    <dd className="meta mt-1.5 max-w-[38ch]">{devSiteSettings.currentFocus}</dd>
                  </div>
                </dl>
              </div>
            </div>
          </Container>
        </Section>

        {/*
          2. FEATURED PROJECT — exhibition piece
          One tonal shift marks the chapter. The plate is the dominant element and runs
          wider than the text column, bleeding to the screen edge on mobile. Metadata
          hangs in the rail at left so the eye reads facts, then image, then story.
        */}
        <Section tone="surface" spacing="spacious">
          <Container width="wide">
            <div className="grid grid-cols-4 gap-x-6 lg:grid-cols-12 lg:gap-x-8">
              <p className="label col-span-4 lg:col-span-12">Selected work — 01</p>
            </div>
          </Container>

          {/* The plate. Full-bleed on mobile; inset and offset right on desktop. */}
          <div className="group mt-8 lg:mt-12">
            <Container width="wide" className="max-lg:px-0">
              <div className="grid grid-cols-4 gap-x-6 lg:grid-cols-12 lg:gap-x-8">
                <div className="col-span-4 lg:col-span-9 lg:col-start-4">
                  <MediaFrame
                    ratio="wide"
                    className="max-lg:rounded-none max-lg:border-x-0 transition-transform duration-500 ease-out group-hover:scale-[1.004]"
                  >
                    <DevMediaPlaceholder label="Project cover" note="16:9" />
                  </MediaFrame>
                </div>
              </div>
            </Container>

            <Container width="wide" className="mt-8 lg:mt-10">
              <div className="grid grid-cols-4 gap-x-6 gap-y-8 lg:grid-cols-12 lg:gap-x-8">
                {/* Rail: the catalogue entry's technical facts. */}
                <dl className="col-span-4 space-y-5 lg:col-span-3">
                  <div>
                    <dt className="label">Year</dt>
                    <dd className="meta mt-1.5 text-ink">
                      {new Date(project.completedAt ?? '').getFullYear()}
                    </dd>
                  </div>
                  <div>
                    <dt className="label">Engagement</dt>
                    <dd className="meta mt-1.5 text-ink">Client</dd>
                  </div>
                  <div>
                    <dt className="label">Role</dt>
                    <dd className="meta mt-1.5 max-w-[32ch]">{project.role}</dd>
                  </div>
                  <div>
                    <dt className="label">Built with</dt>
                    <dd className="meta mt-1.5">{project.techStack?.join(' · ')}</dd>
                  </div>
                </dl>

                {/* Title and tagline carry the weight, offset from the rail. */}
                <div className="col-span-4 lg:col-span-8 lg:col-start-5">
                  <h2 className="max-w-[20ch] text-display font-medium text-ink">
                    <span className="decoration-line/60 underline decoration-1 underline-offset-[0.18em] transition-colors duration-200 group-hover:decoration-accent">
                      {project.title}
                    </span>
                  </h2>
                  <p className="mt-6 max-w-reading text-lead text-ink-muted">
                    {project.tagline}
                  </p>
                </div>
              </div>
            </Container>
          </div>

          {/* Two supporting plates at an uneven 7/5 split, not equal thirds. */}
          <Container width="wide" className="mt-14 lg:mt-20">
            <div className="grid grid-cols-4 gap-6 lg:grid-cols-12 lg:gap-8">
              <div className="col-span-4 lg:col-span-7 lg:col-start-4">
                <MediaFrame ratio="photo">
                  <DevMediaPlaceholder label="Gallery" note="4:3" />
                </MediaFrame>
              </div>
              <div className="col-span-4 lg:col-span-3">
                <MediaFrame ratio="portrait">
                  <DevMediaPlaceholder label="Gallery" note="3:4" />
                </MediaFrame>
                <p className="meta mt-3 max-w-[28ch]">
                  A pick route before and after re-slotting.
                </p>
              </div>
            </div>
          </Container>
        </Section>

        {/*
          3. WRITING — quiet editorial index
          Deliberate contrast with the project chapter: no images, denser, type only.
          Rows separated by hairlines rather than boxed into cards, with the lead piece
          given more space so density varies inside one list.
        */}
        <Section spacing="spacious">
          <Container width="wide">
            <div className="grid grid-cols-4 gap-x-6 lg:grid-cols-12 lg:gap-x-8">
              <p className="label col-span-4 lg:col-span-3">Writing</p>

              <div className="col-span-4 mt-6 lg:col-span-9 lg:col-start-4 lg:mt-0">
                {/* Lead piece: larger, keeps its excerpt. */}
                <a
                  href="#writing"
                  className="group block"
                >
                  <div className="flex items-baseline gap-4">
                    <span className="meta shrink-0">{formatDate(lead.publishedAt)}</span>
                    <span className="label">{sourceLabels[lead.source]}</span>
                  </div>
                  <h3 className="mt-3 max-w-[26ch] text-h2 font-medium text-ink">
                    <span className="underline decoration-transparent decoration-1 underline-offset-[0.18em] transition-colors duration-200 group-hover:decoration-accent">
                      {lead.title}
                    </span>
                  </h3>
                  <p className="mt-4 max-w-reading text-body text-ink-muted">{lead.excerpt}</p>
                </a>

                {/* Remaining pieces: compact single-line rows. */}
                <ul className="mt-12">
                  {rest.map((item) => (
                    <li key={item.id}>
                      <a
                        href="#writing"
                        className="group grid grid-cols-[auto_1fr] items-baseline gap-x-5 gap-y-1 border-t border-line py-5 sm:grid-cols-[7rem_1fr_auto]"
                      >
                        <span className="meta">{formatDate(item.publishedAt)}</span>
                        <span className="text-h3 font-medium text-ink">
                          <span className="underline decoration-transparent decoration-1 underline-offset-[0.18em] transition-colors duration-200 group-hover:decoration-accent">
                            {item.title}
                          </span>
                        </span>
                        <span className="label col-start-2 sm:col-start-3 sm:text-right">
                          {sourceLabels[item.source]}
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </Container>
        </Section>

        {/*
          Reading treatment, shown at the measure a project story actually uses and
          offset into the grid so it keeps the same spine rather than centring.
        */}
        <Section tone="surface" spacing="default">
          <Container width="wide">
            <div className="grid grid-cols-4 gap-x-6 lg:grid-cols-12 lg:gap-x-8">
              <p className="label col-span-4 lg:col-span-3">Reading treatment</p>
              <div className="col-span-4 mt-6 lg:col-span-7 lg:col-start-4 lg:mt-0">
                <h2 className="max-w-[24ch] text-h2 font-medium text-ink">{story?.heading}</h2>
                <Prose className="mt-6">
                  {story?.body.map((block) => (
                    <p key={block._key}>
                      {(block.children as { _key: string; text: string }[] | undefined)
                        ?.map((child) => child.text)
                        .join('')}
                    </p>
                  ))}
                </Prose>
              </div>
            </div>
          </Container>
        </Section>
      </main>
    </>
  )
}
