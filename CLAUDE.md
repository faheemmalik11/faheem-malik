# Portfolio Site — Project Memory

## What this is
A personal portfolio/resume site for Faheem, a full-stack freelance developer
(NestJS, TypeScript, PostgreSQL, AWS EC2, Flutter, plus client web/WordPress work).
Goal: one site that replaces the need to visit Upwork, LinkedIn, GitHub, or Medium separately.

## Tech stack (locked — do not deviate without asking)
- **Next.js 16** (App Router, TypeScript) — frontend, deployed on Vercel
- **Sanity.io** — headless CMS / content studio. Schema already defined in `/sanity/schemaTypes/`. DO NOT modify schema files unless explicitly asked — they were hand-designed against requirements, treat them as a contract.
- **Tailwind CSS** — styling
- **Resend** — contact form email delivery
- **Cal.com** — meeting scheduling, embedded (not self-built)
- GitHub REST API — live-fetched repo data (no DB storage, fetch + cache via ISR)
- `rss-parser` (npm) — Medium RSS feed, live-fetched + cached via ISR
- LinkedIn content is NOT live-integrated (no usable public API). It is manually cross-posted into the `post` Sanity schema with `source: "linkedin"`.

## Build phases — current phase matters
**Phase 1 (current focus): Data-only, zero design.**
The entire goal of Phase 1 is: every piece of content from Sanity renders correctly on
the live site, structurally correct, accessible, SEO-correct — using bare unstyled or
minimally-styled HTML. Do NOT spend time on visual polish, animations, custom theming,
or pixel-level layout in this phase. Use default browser styles / very basic Tailwind
utility classes only enough to make content legible and verify data flow end to end.

**Phase 2 (later, separate engagement): Design application.**
A Figma design or theme reference will be supplied. At that point we restyle the
existing data-correct pages — we do NOT rebuild data-fetching logic. Keep components
structured (separate data-fetching from markup) specifically so Phase 2 is a styling
pass, not a rewrite.

Do not pre-guess Phase 2 styling. Do not add design opinions, color schemes, or
"nice to have" visual flourishes in Phase 1 unless asked. Functional correctness only.

## Content model summary (see /sanity/schemaTypes/ for full source of truth)
- `siteSettings` — singleton. Hero text, bio, avatar, availability, resume PDF, social
  links (ordered array), GitHub username + Medium username for live integrations, default SEO.
- `project` — case studies. Structured as problem/approach/outcome (Portable Text blocks),
  not a flat description. Has `order` (manual number) and `isFeatured` (boolean) — featured
  projects go in the primary showcase, all visible projects go in a full list/grid.
- `post` — unified writing feed. `source` is either `native` (full post, has `body`) or
  `linkedin` (cross-posted, body is the pasted text, `externalUrl` points to original).
  Medium posts are NOT in this schema — they come from the live RSS fetch and get merged
  into the same UI feed at render time, not stored in Sanity.
- `testimonial`, `service`, `skill`, `qualification`, `demoVideo` — straightforward
  ordered document lists, each with `order` (number) and `isVisible` (boolean).
- `contactSubmission` — written by the contact form API route, NOT manually created in Studio.

## Ordering convention
Every orderable document type has an `order: number` field (lower = first) AND a Studio
`orderings` config sorting by it ascending. When fetching for the frontend, always sort
by `order` in the GROQ query (`order(order asc)`), don't rely on Studio's saved view alone.

## Visibility convention
Every content document has `isVisible: boolean`. ALWAYS filter `isVisible == true` in
GROQ queries used for the public site. Never show unpublished/hidden content.

## Live integrations — implementation notes
- **GitHub**: fetch from `https://api.github.com/users/{githubUsername}/repos`, sort by
  `pushed_at` or `stargazers_count` depending on what reads better, respect
  `githubPinnedRepos` override array from siteSettings if non-empty. Use Next.js ISR
  (`revalidate`) — do not fetch on every request, GitHub rate-limits unauthenticated
  requests aggressively (60/hr per IP).
- **Medium**: fetch `https://medium.com/feed/@{mediumUsername}` via `rss-parser`, same
  ISR caching approach. Strip/sanitize HTML from RSS content — show excerpt + link out,
  do not attempt to render full Medium post content (duplicate content SEO risk + their
  feed HTML is messy).
- Both integrations should fail gracefully (empty state, not a crash) if the API/feed is
  unreachable at build/request time.

## SEO requirements (apply from Phase 1, this is NOT a Phase 2 concern)
- Use Next.js Metadata API per-route, pull from each document's `seo` override field,
  falling back to `siteSettings.seo` defaults.
- Generate JSON-LD: `Person` schema on the homepage, `CreativeWork` or `Article` schema
  per project/post page.
- Generate `sitemap.xml` and `robots.txt` via Next.js conventions (`app/sitemap.ts`, `app/robots.ts`).
- Generate a static `llms.txt` at the site root summarizing who Faheem is and linking key
  pages/sections, written in plain factual language for AI crawlers/assistants.
- Server-render all content (default Next.js App Router behavior) — no client-only data
  fetching for primary content, so non-JS crawlers can read it.

## Environment variables (expect these, ask if missing)
- `NEXT_PUBLIC_SANITY_PROJECT_ID`
- `NEXT_PUBLIC_SANITY_DATASET`
- `SANITY_API_READ_TOKEN` (if dataset is private)
- `SANITY_API_WRITE_TOKEN` (server-only, used by contact form API route to write `contactSubmission` docs)
- `RESEND_API_KEY`
- `GITHUB_USERNAME` is NOT an env var — it lives in Sanity `siteSettings.integrations.githubUsername`, fetched at render/build time.

## Things to never do
- Never invent design decisions in Phase 1 — flag and ask instead.
- Never modify `/sanity/schemaTypes/*` without explicit instruction.
- Never store LinkedIn or Medium full content in the database — link out / excerpt only.
- Never skip the `isVisible` filter on public queries.
- Never fetch GitHub/Medium data on every request without caching — respect ISR.
