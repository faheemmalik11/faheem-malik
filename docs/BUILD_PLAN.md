# Portfolio Build Plan

## How to Use This Plan

Implementation happens in small, reviewable phases.

Each task should:

-   start from an up-to-date `dev`
-   use its own appropriately named branch
-   read only the relevant specifications
-   implement a bounded outcome
-   perform proportional verification
-   return a concise report
-   be reviewed before the next major task

Do not hand Claude the entire website as one implementation request.

## Phase 0 --- Repository Alignment

### Goal

Make the repository reflect the approved specification before feature
work starts.

### Work

-   establish the source-of-truth documentation
-   make `CLAUDE.md` a concise router
-   mark/remove conflicting legacy instructions
-   establish `main` and `dev` workflow
-   complete the one-time migration away from `master`
-   remove GitHub activity integration from planned scope
-   reconcile package/project metadata where necessary

### Acceptance

-   no authoritative documentation contradicts the approved product
    direction
-   `main` and `dev` roles are clear
-   Claude can identify which document to read for a task without
    loading everything

## Phase 1 --- Content Model Alignment

### Goal

Make Sanity support the approved content strategy without becoming a
page builder.

### Work

Review and adjust existing schemas.

Expected direction:

-   flexible project storytelling instead of rigid story structure
-   remove skill proficiency/scoring
-   remove testimonial ratings
-   make quotes contextual/reusable
-   treat project video as project/content media rather than a major
    standalone destination
-   keep services optional rather than architecture-defining
-   support flexible personal identity material
-   preserve visibility and ordering where useful
-   remove any GitHub activity configuration that no longer has a
    purpose
-   keep SEO conventional and lightweight

### Acceptance

-   schemas model content rather than layout
-   project stories can vary naturally
-   no self-scored skills
-   no testimonial star ratings
-   no GitHub activity integration
-   dummy content can exercise all important designs

## Phase 2 --- Content/Data Foundation

### Goal

Create the smallest reliable application-side content layer needed by
the site.

### Work

-   Sanity client/configuration
-   focused queries
-   types/data boundaries
-   native writing data
-   Medium RSS integration if retained by final implementation
-   graceful external-source behavior
-   representative dummy content

### Acceptance

-   content can be consumed cleanly by pages
-   external failure does not break core pages
-   no unnecessary repository/service abstraction
-   no GitHub activity API

## Phase 3 --- Visual Foundation

### Goal

Establish the Hex-derived design grammar before building all pages.

### Work

-   typography
-   spacing
-   grid/layout primitives
-   primary palette
-   surfaces/borders
-   link/button behavior
-   media treatment
-   core responsive rules
-   motion/reduced-motion foundation
-   navigation foundation

Do not build a giant standalone design system.

### Acceptance

-   foundation is sufficient to build real pages
-   desktop and mobile behavior are considered
-   visual language follows `docs/DESIGN.md`
-   no generic developer-template aesthetic

## Phase 4 --- Homepage

### Goal

Build the main editorial story.

### Sequence

1.  Identity
2.  Selected Work
3.  Writing
4.  Journey / Background
5.  Connection

### Requirements

-   personal hero, not fixed résumé formula
-   work appears quickly
-   editorial project presentation
-   writing preview
-   concise journey glimpse
-   connection-focused ending
-   optional scheduling CTA without sales-funnel behavior
-   Hex-like pacing and loading philosophy
-   no GitHub activity section

### Acceptance

-   page feels like a polished person, not a SaaS landing page
-   section importance controls visual space
-   mobile is intentionally composed
-   no repeated three-card-template rhythm
-   accessibility/performance basics pass

## Phase 5 --- Projects Collection

### Goal

Build `/projects` as an editorial collection.

### Requirements

-   browsable without becoming a dense dashboard
-   varied visual emphasis where appropriate
-   clear routes into project stories
-   skills/technology appear as supporting context

### Acceptance

-   collection feels systematic but not monotonous
-   content remains useful with different project counts and media
    availability
-   responsive composition is intentional

## Phase 6 --- Project Story

### Goal

Build `/projects/[slug]` as a flexible storytelling experience.

### Requirements

Support different narratives using material such as:

-   problem
-   attempts/failures
-   discoveries
-   approach
-   challenges
-   outcome
-   impact

Do not require all projects to use identical headings or section counts.

End with:

-   a route back to projects
-   a stronger visual route to another relevant project

### Acceptance

-   at least multiple dummy projects can produce meaningfully different
    stories
-   technology supports the story rather than dominating it
-   media works at different sizes/aspect ratios
-   layout does not depend on one fixed story template

## Phase 7 --- Writing

### Goal

Build the personal publication experience.

### Work

-   `/writing`
-   `/posts/[slug]` for native content
-   presentation of external writing while preserving source

### Requirements

-   featured/editorial material plus chronological browsing where useful
-   organize around content, not platform tabs
-   different writing formats may receive different treatment

### Acceptance

-   writing feels like thinking/knowledge, not a generic blog
-   external-source failure degrades gracefully
-   source attribution/navigation is clear

## Phase 8 --- About / Journey

### Goal

Build `/about` around narrative plus supporting history.

### Requirements

-   journey first
-   compact factual timeline/history where useful
-   education, qualifications, experience, interests, and personal
    details support the narrative
-   avoid résumé-page composition

### Acceptance

-   page rewards curiosity
-   content can adapt to a different person's journey
-   no giant skills/progress-bar section

## Phase 9 --- Contact and Connection

### Goal

Complete the open-door ending and contact behavior.

### Work

-   direct contact paths
-   contact form
-   email delivery through Cloudflare Email Service
-   validation and failure states
-   optional Cal.com scheduling
-   relevant external profile links
-   resume access

### Acceptance

-   contact failure has a human recovery path
-   scheduling is useful but optional
-   CTA behavior does not turn the site into a conversion funnel
-   spam/security considerations are handled proportionally

## Phase 10 --- SEO and Site Infrastructure

### Goal

Complete conventional discoverability and site-level metadata.

### Work

-   metadata
-   canonical URLs
-   social previews
-   structured data where useful
-   sitemap
-   robots
-   not-found/error handling
-   optional `llms.txt` only if it remains trivial and useful

### Acceptance

-   important pages have correct metadata
-   URLs remain human-readable
-   no unnecessary AI-SEO subsystem

## Phase 11 --- Full Experience Review

### Goal

Review the site as one product rather than isolated pages.

### Review

-   homepage narrative
-   cross-page consistency
-   project storytelling
-   writing experience
-   journey
-   contact
-   navigation
-   mobile recomposition
-   motion/reduced motion
-   loading behavior
-   accessibility
-   performance
-   empty/error states
-   dummy-content realism

### Acceptance

-   follows Hex's design grammar without copying Hex
-   feels personal rather than templated
-   no stale GitHub activity concepts remain
-   no obvious over-engineering
-   no unnecessary client JavaScript
-   external failures do not compromise the core experience

## Phase 12 --- Real Content Replacement

### Goal

Replace approved dummy content with Faheem's real material.

### Work

-   identity copy
-   imagery
-   projects
-   project stories
-   writing
-   journey
-   skills
-   testimonials/quotes
-   contact/profile details
-   resume
-   SEO copy

### Acceptance

-   replacement does not require redesigning the system
-   personal content improves the experience rather than being forced
    into placeholder assumptions

## Phase 13 --- Release

### Goal

Prepare validated `dev` for production.

### Work

-   final relevant checks
-   production environment configuration
-   domain configuration
-   move approved release to `main` through a pull request
-   the `main` workflow deploys to Vercel (see Release Flow in
    `docs/ENGINEERING.md`)
-   production smoke review

### Acceptance

-   production reflects the approved release
-   secrets/configuration are correct
-   core pages and contact paths work
-   no development-only dummy content remains unless intentionally
    retained
