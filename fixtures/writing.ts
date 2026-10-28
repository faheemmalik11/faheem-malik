import type { WritingItem } from '@/lib/writing'
import type { Post, PostCard } from '@/sanity/lib/types'

import { devImage, paragraph, videoBlock } from './helpers'

// Writing stored in Sanity: native posts plus hand-recorded external articles.
// Medium cross-posts use source 'medium'; LinkedIn-origin writing uses 'linkedin'.
// Nothing here calls Medium or LinkedIn — external URLs are fictional.

/** Native long-form, featured, with a cover image and its own route. */
const migrationsCover = devImage('migrationscover')

const nativeLongForm: Post = {
  _id: 'dev-post-migrations',
  title: 'Migrations I have regretted',
  slug: 'migrations-i-have-regretted',
  source: 'native',
  excerpt:
    'Four schema changes that looked reversible on a Tuesday afternoon and were not, and what I check before running one now.',
  coverImage: migrationsCover,
  tags: ['postgres', 'migrations', 'operations'],
  publishedAt: '2025-06-12T09:00:00.000Z',
  isFeatured: true,
  body: [
    paragraph(
      'mg1',
      'Every migration I regret has the same shape: it was reversible in theory, and the rollback was never tested against a table with real volume in it.',
    ),
    videoBlock('mgvid', 'https://youtu.be/j4WS-OG8YRc', 'A walkthrough of the rollback timing described above.'),
    paragraph(
      'mg2',
      'What I do now is boring. I write the rollback first, run it against a restored copy of production, and time it. If the rollback takes longer than the deploy window, it is not a rollback.',
    ),
  ],
  seo: {
    metaTitle: 'Migrations I have regretted',
    metaDescription:
      'Four schema changes that were not as reversible as they looked, and the checks that came out of them.',
  },
}

/** Video-first: a player under the title, short commentary in the body, a transcript. */
const nativeVideo: Post = {
  _id: 'dev-post-video',
  title: 'Transcoding video without blocking the request',
  slug: 'transcoding-video-without-blocking-the-request',
  source: 'native',
  excerpt:
    'A short walkthrough of moving FFmpeg work onto a queue, and the three failure modes that made the queue worth it.',
  video: {
    videoType: 'embed',
    embedUrl: 'https://youtu.be/j4WS-OG8YRc',
    thumbnail: devImage('videothumb'),
    caption: 'Walkthrough, about eight minutes.',
  },
  transcript:
    'Uploading a video sounds simple until you have to deal with everything that happens after the upload.\n\nThe file needs to reach storage, the backend needs to know it exists, and the video needs to be processed into something browsers can stream.\n\nThe queue is what lets the request return immediately while the work continues somewhere else.',
  body: [
    paragraph(
      'vd1',
      'The video walks through the pipeline end to end. The part worth reading before you watch it: the request never waits for the transcode, and a failed job is retried without anyone noticing.',
    ),
    paragraph(
      'vd2',
      'Three things went wrong before it worked: jobs that outlived their worker, progress that was only ever approximate, and retries that duplicated output.',
    ),
  ],
  tags: ['video', 'queues'],
  publishedAt: '2025-08-20T10:00:00.000Z',
  isFeatured: false,
}

/** Native short piece. Not featured, and deliberately has no cover image. */
const nativeShort: Post = {
  _id: 'dev-post-oncall',
  title: 'The on-call notebook',
  slug: 'the-on-call-notebook',
  source: 'native',
  excerpt:
    'I keep a paper notebook during on-call weeks. It has outlasted three incident tools.',
  publishedAt: '2025-01-20T18:30:00.000Z',
  isFeatured: false,
  body: [
    paragraph(
      'oc1',
      'The value is not the notes. It is that writing by hand is slow enough to make me think about what is actually happening before I start restarting things.',
    ),
  ],
}

/** Hand-recorded Medium cross-post: source 'medium', links out, no native route. */
const mediumRecorded: Post = {
  _id: 'dev-post-queue-depth',
  title: 'Queue depth is not a health metric',
  source: 'medium',
  excerpt:
    'A queue draining to zero can mean everything is fine or that consumers are dropping work. One number cannot tell you which.',
  externalUrl: 'https://example.com/medium/@sana.rafiq/queue-depth-is-not-a-health-metric',
  tags: ['observability', 'queues'],
  publishedAt: '2025-03-04T11:15:00.000Z',
  isFeatured: false,
}

/** LinkedIn-origin writing, kept manually. Short, no cover image, links out. */
const linkedInNote: Post = {
  _id: 'dev-post-hiring-note',
  title: 'What I ask in a systems interview',
  source: 'linkedin',
  excerpt:
    'One question, asked four ways: tell me about something you built that you later had to operate.',
  externalUrl: 'https://example.com/linkedin/posts/sana-rafiq-systems-interview',
  publishedAt: '2024-09-18T07:45:00.000Z',
  isFeatured: false,
}

export const devPosts: Post[] = [nativeVideo, nativeLongForm, nativeShort, mediumRecorded, linkedInNote]

export const devPostsBySlug: Record<string, Post> = Object.fromEntries(
  devPosts
    .filter((post): post is Post & { slug: string } => Boolean(post.slug))
    .map((post) => [post.slug, post]),
)

export const devPostCards: PostCard[] = devPosts.map(
  ({ _id, title, slug, source, excerpt, coverImage, externalUrl, tags, publishedAt, isFeatured }) => ({
    _id,
    title,
    slug,
    source,
    excerpt,
    coverImage,
    externalUrl,
    tags,
    publishedAt,
    isFeatured,
  }),
)

/**
 * An item shaped the way the Medium RSS reader produces them: namespaced id, external
 * image URL rather than a Sanity reference, never featured. Included so the unified
 * feed can be exercised without calling Medium.
 */
const mediumFromFeed: WritingItem = {
  id: 'medium:dev-fixture-slow-test-suite',
  title: 'Our test suite got slow on purpose',
  excerpt:
    'We added waits to the integration tests to stop them flaking. It worked, and then it cost us twenty minutes a build.',
  publishedAt: '2025-05-02T08:00:00.000Z',
  source: 'medium',
  url: 'https://example.com/medium/@sana.rafiq/our-test-suite-got-slow-on-purpose',
  image: { kind: 'external', url: 'https://example.com/dev-fixtures/test-suite.png' },
  tags: ['testing'],
  isFeatured: false,
}

/**
 * The unified feed as `getWritingFeed()` would return it: Sanity records plus one
 * feed-only Medium article, newest first. Mixed sources, dates, image kinds and
 * featured states; one item has no image and one has no tags.
 */
export const devWritingFeed: WritingItem[] = [
  {
    id: nativeVideo._id,
    title: nativeVideo.title,
    excerpt: nativeVideo.excerpt,
    publishedAt: nativeVideo.publishedAt,
    source: 'native',
    slug: nativeVideo.slug,
    tags: nativeVideo.tags,
    isFeatured: false,
    hasVideo: true,
    thumbnail: nativeVideo.video?.thumbnail,
    video: nativeVideo.video,
  },
  {
    id: nativeLongForm._id,
    title: nativeLongForm.title,
    excerpt: nativeLongForm.excerpt,
    publishedAt: nativeLongForm.publishedAt,
    source: 'native',
    slug: nativeLongForm.slug,
    image: { kind: 'sanity', image: migrationsCover },
    tags: nativeLongForm.tags,
    isFeatured: true,
  },
  mediumFromFeed,
  {
    id: mediumRecorded._id,
    title: mediumRecorded.title,
    excerpt: mediumRecorded.excerpt,
    publishedAt: mediumRecorded.publishedAt,
    source: 'medium',
    url: mediumRecorded.externalUrl,
    tags: mediumRecorded.tags,
    isFeatured: false,
  },
  {
    id: nativeShort._id,
    title: nativeShort.title,
    excerpt: nativeShort.excerpt,
    publishedAt: nativeShort.publishedAt,
    source: 'native',
    slug: nativeShort.slug,
    isFeatured: false,
  },
  {
    id: linkedInNote._id,
    title: linkedInNote.title,
    excerpt: linkedInNote.excerpt,
    publishedAt: linkedInNote.publishedAt,
    source: 'linkedin',
    url: linkedInNote.externalUrl,
    isFeatured: false,
  },
]
