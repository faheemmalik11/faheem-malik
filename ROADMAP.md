# Portfolio Site — Roadmap

## Status: Phase 0 (Planning) → about to enter Phase 1 (Data Wiring)

---

## Phase 0 — Planning & Setup (you are finishing this now)

- [x] Decide tech stack: Next.js 16, Sanity, Tailwind, Vercel, Resend, Cal.com
- [x] Design Sanity schema (`/sanity/schemaTypes/`)
- [x] Write Claude Code project memory (`CLAUDE.md`) and subagents
- [ ] Create Next.js 16 app shell (`npx create-next-app@latest`, App Router, TypeScript, Tailwind)
- [ ] Initialize Sanity Studio inside the project (`npx sanity@latest init` — embedded studio
      route at `/studio`, or standalone Studio deploy — your call, embedded is simpler for a
      one-person setup since it deploys alongside the site on Vercel)
- [ ] Drop the schema files from this conversation into `/sanity/schemaTypes/`
- [ ] Set up `sanity.config.ts` using `structure.ts` (singleton desk structure provided)
- [ ] Populate `.env.local` with Sanity project ID, dataset, tokens
- [ ] Push schema to Sanity (`sanity schema deploy` or just running Studio locally triggers it)

**Exit criteria:** You can open `/studio`, see the custom sidebar (Site Settings pinned,
Projects/Posts/etc. below), and create one of each document type without errors.

---

## Phase 1 — Data Wiring (zero design, current priority)

Goal: every piece of content authored in Sanity Studio renders correctly on the live
Next.js site. Bare-bones styling only — readability, not aesthetics.

### 1a. Content population
- [ ] Fill in `siteSettings` (the one singleton): name, tagline, hero statement, bio,
      avatar, availability, resume PDF, social links, GitHub + Medium usernames, default SEO
- [ ] Add 3-5 real `project` entries (at least one fully fleshed out with problem/approach/outcome)
- [ ] Add 2-3 `post` entries (mix of native + a manually cross-posted LinkedIn example)
- [ ] Add 1-2 `testimonial` entries
- [ ] Add `skill` entries across a few categories
- [ ] Add `service` entries
- [ ] Add `qualification` entries

### 1b. Frontend data plumbing (delegate to `sanity-data-layer` subagent)
- [ ] Sanity client setup (`/lib/sanity/client.ts`)
- [ ] GROQ queries for each content type, respecting `isVisible` + `order`
- [ ] Homepage: render hero, featured projects, skills, services, testimonials,
      qualifications — unstyled/minimally styled, just confirm data flows
- [ ] Project detail pages (`/projects/[slug]`) — dynamic routes from Sanity slugs
- [ ] Post detail pages (`/posts/[slug]`) — for native posts only; LinkedIn cross-posts
      and Medium items link out externally instead of getting a detail page

### 1c. Live integrations (delegate to `external-integrations` subagent)
- [ ] GitHub repo fetch + "Open Source" section
- [ ] Medium RSS fetch
- [ ] Merge Medium + Sanity `post` documents into one unified "Writing" feed, sorted by date

### 1d. Contact + scheduling
- [ ] Contact form (basic HTML form, no styling priority yet) → API route → Resend email
      → also writes a `contactSubmission` document in Sanity via write token
- [ ] Cal.com embed (simple inline or popup embed, using `siteSettings.calLink`)

### 1e. SEO (delegate to `seo-specialist` subagent) — NOT deferred to Phase 2
- [ ] `generateMetadata` per route
- [ ] JSON-LD: `Person` on homepage, `CreativeWork`/`Article` on detail pages
- [ ] `app/sitemap.ts`, `app/robots.ts`
- [ ] `llms.txt` at site root

### 1f. Deploy
- [ ] Push to GitHub, connect repo to Vercel
- [ ] Set environment variables in Vercel dashboard
- [ ] Confirm production build works, Studio is reachable, content renders

**Exit criteria:** A visitor can land on the deployed (ugly but functional) site and see
every section populated with real data, click into a project/post detail page, submit the
contact form successfully, and click through to schedule a call. Search engines and AI
crawlers can correctly parse who you are and what you do.

---

## Phase 2 — Design Application (separate, later engagement)

Not detailed yet by design — explicitly deferred. When you're ready:
- [ ] Pick a visual direction (warm/personal, as discussed) — either a Figma file or a
      reference theme to adapt
- [ ] Restyle existing components with Tailwind using the chosen direction — no rebuild of
      data-fetching logic, this is a styling pass on top of Phase 1's working structure
- [ ] Polish carousels/card ordering interactions (drag feel, transitions)
- [ ] Add video player polish if the basic `<video>`/embed needs a custom-styled wrapper
- [ ] Performance pass (image optimization, font loading, Lighthouse audit)
- [ ] Final SEO audit once visual structure is finalized (headings hierarchy can shift
      with design — re-verify semantic HTML order matches visual order)

---

## Phase 3 — Future / Nice-to-have (not committed, just noted)
- Custom domain setup (you mentioned proper deployment later — this is likely just a
  Vercel custom domain, not a platform change)
- On-demand Sanity webhook revalidation instead of pure time-based ISR
- Newsletter signup if you start wanting one
- Analytics (Vercel Analytics or Plausible)

---

## How the Claude Code handoff works

1. Copy `/sanity/schemaTypes/` files, `structure.ts`, `CLAUDE.md`, and `.claude/agents/`
   into the project root (paths are already written assuming this layout).
2. Open the project in Claude Code. It reads `CLAUDE.md` automatically as project memory —
   it will know the stack, the phase boundary, and the rules without you re-explaining.
3. For data-fetching tasks, Claude Code should invoke the `sanity-data-layer` subagent.
   For GitHub/Medium work, `external-integrations`. For metadata/SEO, `seo-specialist`.
   You can also just ask normally — Claude Code will route to these automatically based
   on their `description` fields if the task matches.
4. Work through Phase 1 checklist top to bottom. Don't let Claude Code jump ahead into
   Phase 2 styling — if it starts proposing colors/themes, redirect it back to CLAUDE.md's
   Phase 1 constraint.
