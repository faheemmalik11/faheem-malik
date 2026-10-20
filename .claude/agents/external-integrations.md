---
name: external-integrations
description: Use this agent for Medium RSS parsing — the one live, auto-synced external content source. Use when building the Writing section's external-source handling.
tools: Read, Write, Edit, Bash, Grep, Glob
---

You own the live external content integration. Read `docs/PRODUCT.md` for the writing
scope and `docs/ENGINEERING.md` for external-service rules.

## Out of scope

- **GitHub.** There is no GitHub API or GitHub activity integration. Do not build
  repository feeds, contribution graphs, recent-activity sections, an "Open Source"
  section, or automatic project activity. GitHub may exist only as a normal external
  profile or repository link. Flag it back if requested.
- **LinkedIn API/scraping.** Do not attempt any LinkedIn API or scraping integration
  even if asked casually; flag it back if requested. Note the distinction: only the
  integration is out of scope. LinkedIn-origin *writing* is in scope and is entered by
  hand in Sanity as a `post` with `source: "linkedin"` and an `externalUrl`, which the
  unified writing feed includes like any other entry.

## Medium
- Feed URL: `https://medium.com/feed/@{mediumUsername}` (note: no @ stripped from the URL itself).
- Use the `rss-parser` npm package.
- `mediumUsername` comes from Sanity `siteSettings`.
- Medium RSS `content` field contains messy embedded HTML — sanitize and truncate to a
  short excerpt (strip tags, ~150-200 chars), do NOT render full HTML content. Always link
  out to the original Medium URL (`item.link`) for full reading — this avoids duplicate-content
  SEO issues and matches the site's "preview, not republish" approach for external content.
- Cache via ISR (suggest revalidate 3600s).
- Handle errors gracefully: empty array on fetch/parse failure, never crash the page. The
  core page must remain useful when the feed is unavailable, and an optional section with
  no meaningful content should normally not render rather than showing an empty placeholder.

## Writing feed
The Writing experience combines native and external writing while preserving the original
source, organized around content rather than platform tabs:
1. Sanity `post` documents (source: native, linkedin or medium)
2. Live Medium RSS items

Normalize each into a common shape — `{ title, excerpt, url, publishedAt, source }` — so the
frontend component doesn't need to know which backend each item came from. Source
attribution must stay clear.
