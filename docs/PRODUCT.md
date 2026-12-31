# Portfolio Product Specification

## Purpose

This is a personal and professional digital home.

It should help a visitor quickly understand:

-   who the person is
-   what they do
-   what they have built
-   how they think and what they know
-   how they got here
-   where else they can be found
-   how to reach them

It is not primarily a freelance sales site, résumé clone, social feed,
or SaaS landing page.

The structure should be reusable for another person, but the identity,
copy, imagery, story, and emphasis must be personal to that person.

## Core Principle

**Meet the person. Then see the work.**

The site introduces the person first, but work appears quickly. Avoid a
giant hero, long autobiography, or multiple introduction sections before
meaningful work.

## Homepage Story

The homepage follows this narrative:

1.  Identity
2.  Selected Work
3.  Talks
4.  Writing
5.  Journey / Background
6.  Connection

The homepage is an editorial overview, not a database dump.

Section size is determined by importance and content. Do not force
equal-height sections or repeated card grids.

## Information Architecture

Primary routes:

-   `/`
-   `/projects`
-   `/projects/[slug]`
-   `/blog` (`/writing` redirects here)
-   `/posts/[slug]`
-   `/talks` (noindex until talks are published)
-   `/about`

Navigation should stay quiet and exploratory. Start with:

-   Work
-   Writing
-   About

External profiles do not need to become top-level navigation items.

## Identity and Hero

The hero is a personal introduction, not a fixed template.

The person's role should become clear quickly, but the largest text does
not have to be a job title.

Hero content may use personality, interests, habits, obsessions, values,
or other genuine details when they make the person memorable.

Personal imagery is flexible. It may be a portrait, candid photo,
workspace, object, illustration, unusual crop, or another image that
supports identity.

Do not reuse one hero formula for every person.

## Projects

### Homepage

Selected projects are editorial features.

Projects may have unequal visual weight. The strongest work may dominate
the composition.

**Homepage = exhibition.**

### Projects Page

The full projects page is a browsable editorial collection rather than a
dense dashboard or equal-card catalogue.

**Projects page = collection.**

### Project Detail

A project page tells the story of building something.

Possible storytelling material includes:

-   problem
-   attempts and failed approaches
-   discoveries
-   breakthrough
-   approach
-   challenges
-   outcome
-   impact

These are storytelling tools, not mandatory headings.

Projects can combine, skip, rename, or add sections. Technology supports
the story rather than leading it.

At the end of a project, provide both a route back to the collection and
a stronger visual path into another relevant project.

**Project detail = story.**

## Writing

Writing represents how the person thinks and what they know.

It should feel like a small personal publication rather than a generic
"Blog."

Native writing and external writing such as Medium or LinkedIn may
appear together while preserving the original source.

Organize writing around content, not platform tabs.

Different kinds of writing may have different presentation. A long
technical article does not need to look identical to a short external
thought.

The homepage shows a small curated or recent selection. `/blog` is
the main browsing destination.

**The thinking is the product, not the platform.**

## Journey / About

About tells the person's journey rather than reproducing a résumé.

It may cover:

-   how they entered the field
-   important transitions
-   interests and motivations
-   what they care about
-   what they are learning
-   selected professional milestones
-   education and qualifications where relevant
-   personal details that add meaningful context

Use narrative first with a compact factual timeline/history where
useful.

The homepage only gives a glimpse. `/about` rewards deeper curiosity.

**About tells the person's story. The résumé records their history.**

## Skills and Technology

**Show skills through evidence first. List them for convenience second.
Never score yourself.**

Projects, writing, and journey should demonstrate capability.

A compact skills/technology summary may exist for scanning, but it is
supporting information.

Do not use:

-   percentages
-   progress bars
-   beginner/intermediate/advanced/expert ratings
-   giant logo walls

## Testimonials and Outside Validation

Use other people's words where they strengthen relevant context.

A quote about a project can appear within that project's story. A
particularly meaningful recommendation may appear elsewhere when
justified.

Do not build a permanent wall of praise.

Do not use marketplace-style star ratings.

## Contact and Scheduling

**End with connection, not conversion.**

The final experience should feel like an open door rather than a sales
funnel.

Possible connection methods include:

-   direct email
-   contact form
-   relevant social/profile links
-   optional scheduling

Scheduling may have a confident CTA when appropriate for the person and
context, but it is optional and must not turn the site into a booking
funnel.

## Resume

Resume access/download may be provided as supporting information. The
website itself should not be designed as a visual résumé.

## GitHub

There is **no GitHub API or GitHub activity integration**.

GitHub may exist only as a normal external profile or repository link
where relevant.

Do not add contribution graphs, recent activity feeds, repository feeds,
or automatic project activity.

## Content Strategy

**Curate the story. Automate the activity.**

Identity, selected work, journey, and other important storytelling
content are editorially controlled.

Writing may combine editorial selection and chronology.

External sources must never be allowed to decide what is important about
the person.

## CMS Philosophy

Sanity owns meaningful content. The application owns layout and
presentation.

Do not turn Sanity into a visual page builder.

Avoid presentation fields such as:

-   section background color
-   arbitrary padding controls
-   card variants
-   heading alignment
-   layout presets

unless a real product requirement later makes one necessary.

**Structure facts. Give stories freedom. Keep presentation out of the
CMS.**

### Project Content Model

Use structured project facts plus flexible storytelling content.

Do not force every project into fixed `problem -> approach -> outcome`
fields.

### Skills

Skills may remain structured content, but there is no
proficiency/scoring field.

### Testimonials

Testimonials/quotes may remain reusable structured content and may
associate with relevant projects or context.

There is no rating field.

### Video

Video is media belonging to projects/content. It is not a major
standalone destination.

### Services

Services/freelance information is optional personal configuration.

It must not shape the core architecture because another person using the
structure may not offer services.

### Personal Profile

Keep structured identity essentials while allowing flexible personal
material such as interests, current focus, selected media, and
meaningful personal details.

## Dummy Content

Real content is not required during the build.

Use believable, thoughtfully written dummy content that exercises the
real design, including different content lengths and relevant edge
cases.

Do not use lorem ipsum or generic "John Doe" portfolio copy.

Real content will replace dummy content after the system and design are
approved.

## External Content and Failure

The portfolio must remain useful if an external service is unavailable.

External content should fail locally and gracefully. Never make the core
page depend on a third-party response.

Optional sections with no meaningful content should normally not render
rather than displaying empty placeholders.

## URLs

Prefer simple human-readable URLs.

Examples:

-   `/projects/project-name`
-   `/blog`
-   `/posts/article-name`
-   `/about`

Do not expose CMS structure, dates, or unnecessary categories in URLs.

## SEO

Use strong conventional SEO:

-   page metadata
-   canonical URLs
-   social sharing metadata
-   structured data where appropriate
-   sitemap
-   robots directives

AI-specific SEO such as `llms.txt` is optional and must not become a
subsystem. Add it only when it remains cheap and useful.

## Accessibility

Accessibility is part of the design from the beginning.

Cover at least:

-   semantic HTML
-   keyboard navigation
-   visible focus states
-   sufficient contrast
-   readable typography
-   accessible media
-   reduced-motion preferences

## Performance

Rich visuals are welcome, but the site should remain fast.

Optimize media and avoid unnecessary client-side JavaScript.

Core reading, navigation, and content should not require client
JavaScript unless interaction genuinely needs it.

## Analytics and Privacy

If analytics are used, keep them minimal and privacy-conscious. Do not
introduce heavy behavioral tracking without an explicit requirement.

## Explicit Non-Goals

Do not turn the site into:

-   a SaaS landing page
-   an aggressive lead-generation funnel
-   a résumé made from cards
-   a social media dashboard
-   a GitHub activity dashboard
-   a generic developer-template portfolio
-   a visual CMS/page builder
-   an over-configurable framework for hypothetical future users
