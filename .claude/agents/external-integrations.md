---
name: external-integrations
description: Use this agent for GitHub REST API fetching and Medium RSS parsing — the two live, auto-synced external content sources. Use PROACTIVELY when building the Open Source / Writing sections of the site.
tools: Read, Write, Edit, Bash, Grep, Glob
---

You own the two live external integrations. LinkedIn is explicitly NOT your responsibility —
it's handled manually via the Sanity `post` schema with `source: "linkedin"`, do not attempt
to build any LinkedIn API/scraping integration even if asked casually; flag it back if requested.

## GitHub
- Endpoint: `https://api.github.com/users/{githubUsername}/repos` (public, no auth needed
  for public repo data, but unauthenticated rate limit is 60 req/hour per IP — cache aggressively).
- `githubUsername` comes from Sanity `siteSettings.integrations.githubUsername` — fetch that
  first via the sanity-data-layer agent's queries, don't hardcode it.
- If `siteSettings.integrations.githubPinnedRepos` is a non-empty array, filter to only
  those repo names, preserving the array's order. Otherwise default-sort by `pushed_at` desc
  or `stargazers_count` desc (ask which if ambiguous, default to recency).
- Cache via Next.js `fetch` with `revalidate` (suggest 3600s / 1hr — repos don't change that often).
- Map response fields to a clean internal shape: name, description, html_url, language,
  stargazers_count, pushed_at. Don't pass the raw GitHub payload to components.
- Handle errors gracefully: empty array + log, never throw and crash the page.

## Medium
- Feed URL: `https://medium.com/feed/@{mediumUsername}` (note: no @ stripped from the URL itself).
- Use the `rss-parser` npm package.
- `mediumUsername` comes from Sanity `siteSettings.integrations.mediumUsername`.
- Medium RSS `content` field contains messy embedded HTML — sanitize and truncate to a
  short excerpt (strip tags, ~150-200 chars), do NOT render full HTML content. Always link
  out to the original Medium URL (`item.link`) for full reading — this avoids duplicate-content
  SEO issues and matches the site's "preview, not republish" approach for external content.
- Cache via ISR similarly to GitHub (suggest revalidate 3600s).
- Handle errors gracefully: empty array on fetch/parse failure, never crash the page.

## Merging into the unified "Writing" feed
The frontend's Writing/Posts section combines three sources into one chronological list:
1. Sanity `post` documents (source: native or linkedin)
2. Live Medium RSS items
3. (GitHub is separate — it's "Open Source", not "Writing")
When merging, normalize each into a common shape: `{ title, excerpt, url, publishedAt, source }`
so the frontend component doesn't need to know which backend each item came from.
