# Portfolio Design Direction

## North Star

Hex (`hex.tech`) is the primary visual and interaction reference.

Use Hex's **design grammar and its visual system**, not its branding. Per the project
owner's direction, Hex's exact colour values (light and night), background patterns,
typographic details, line work, grain, icon style and motion are to be matched closely.
Hex's name, logo, wording and product screenshots are never used.

Borrow:

-   visual confidence
-   strong typography
-   generous whitespace
-   clear hierarchy
-   editorial pacing
-   varied section density
-   large visual moments
-   restrained navigation
-   polished interaction
-   chapter-like background shifts
-   strong storytelling through composition

Do not copy:

-   Hex branding
-   illustrations
-   product screenshots
-   wording
-   SaaS feature structure
-   customer-logo sections
-   repeated sales CTAs
-   demo funnels
-   comparison/sales sections

**Hex feels like a polished technology company. This site should feel
like a polished person.**

## Core Design Principle

**Use Hex's design grammar. Speak in the person's voice.**

Consistency means a shared design language, not repeating the same
layout.

Avoid the common pattern of every section becoming:

`heading -> paragraph -> three equal cards`

## Typography

Use a strong, expressive headline hierarchy with restrained, highly
readable body typography.

Headings may be large and confident when the content earns that scale.

Do not make typography decorative at the expense of readability.

## Hero

The opening should have Hex-like confidence, space, and impact.

Do not force a SaaS headline structure.

The hero is designed around the actual person's identity and content.

It does not need to fill the viewport merely to appear impressive.

## Grid and Width

Use a generous structured grid.

Allow:

-   wide visual moments
-   narrower reading measures
-   asymmetry where useful
-   controlled alignment across sections

Do not constrain the entire site to one narrow centered column.

Do not make everything edge-to-edge.

## Spacing and Rhythm

Use generous breathing room and clear chapter transitions.

Section height is content-driven.

A major project may consume significant space. A supporting section may
be compact.

**The importance of the content determines its space. Not consistency
for consistency's sake.**

## Section Composition

Alternate composition and density while preserving one visual language.

Pages and sections can have different structures when their content
needs them.

Avoid both extremes:

-   rigid template repetition
-   arbitrary visual novelty in every section

## Backgrounds

Use controlled changes in background tone/surface to create chapter
rhythm similar to Hex.

Do not assign a different decorative color to every section.

## Color

The palette is taken from Hex: the exact values read from hex.tech for the day theme and
from its dark pages for the night theme. All colours live as semantic tokens in
`app/globals.css`, so syncing the palette is a change to that one file; components never
hard-code colours or branch on the theme.

Keep Hex's restraint, contrast, and confidence: colour is almost absent, one muted accent
does the emphasis work, and tints are reserved for tags and small marks.

## Themes

Two themes exist: day (the default) and night. The visitor switches in the header with a
button labelled for the theme it will switch to ("Night mode" / "Day mode"). The button
belongs to the header and scrolls away with it; it is not a persistent control. The choice
is remembered, and the saved theme is applied before first paint so there is no flash.

Night mode uses the dark palette from Hex's product pages and is a full theme, not an
inversion: surfaces, windows, hairlines, grain and accents are all defined as tokens.

## Project Imagery

Projects should use large, confident visual material when available.

Screenshots, media, and product imagery can become part of the page
composition rather than living only inside small cards.

Media should support storytelling.

## Personal Imagery

Personal imagery may include:

-   portraits
-   candid photography
-   workspace
-   objects
-   interests
-   illustrations
-   meaningful details

Do not default to repeated corporate headshots.

## Cards

Cards are not the default container.

Use a card only when the content naturally behaves as a contained
object.

Allow typography, media, whitespace, and layout to create structure
without boxing everything.

## Borders, Surfaces, and Depth

Use restrained borders, surfaces, and depth.

Avoid heavy glassmorphism, excessive shadows, decorative gradients, and
effects without purpose.

## Navigation

Navigation should be quiet, restrained, and visually integrated with the
page.

It exists for wayfinding, not conversion.

The header may remain persistent or use a Hex-like scroll behavior when
that implementation best preserves the reference experience.

Do not turn the header into a row of social links and sales buttons.

## Interaction

Use small purposeful feedback for:

-   links
-   buttons
-   project previews
-   navigation
-   interactive media

Interaction should clarify affordance or add polish.

Do not animate elements simply because animation is available.

## Motion

Follow Hex's restrained motion philosophy.

Use reveals and movement when they strengthen hierarchy, transition, or
composition.

Avoid:

-   animating every element on viewport entry
-   elaborate scroll hijacking
-   motion that delays reading
-   animation as decoration alone

Always respect reduced-motion preferences.

## Loading

Follow Hex's loading philosophy rather than introducing generic
skeletons everywhere.

Priorities:

-   stable layouts
-   polished transitions
-   minimal visual disruption
-   core content that does not depend on external data

Do not use full-page loaders or decorative loading animations without a
genuine need.

## Mobile

Mobile is not the desktop layout squeezed smaller.

Preserve the same story and hierarchy while deliberately recomposing
layouts when necessary.

Every feature should be considered for desktop and mobile while it is
being designed and built.

Do not wait until the end to stack desktop sections vertically.

## Page-Specific Freedom

Projects, writing, about, and project stories share the same design
language but may use different compositions.

The design system should create family resemblance without forcing every
page through one template.

## Personalization

The reusable part of the portfolio is its structure and design
discipline.

The personal part includes:

-   copy
-   imagery
-   interests
-   hero concept
-   emphasis
-   project storytelling
-   journey
-   small surprises/details

When adapting the structure to another person, reconsider their hero and
identity expression rather than merely swapping names and photos.

## Design Review Test

Before accepting a screen, ask:

1.  Does this feel editorial rather than template-driven?
2.  Is the hierarchy obvious?
3.  Does important content receive more space?
4.  Are we using cards because they help, or because they are easy?
5.  Does the composition have Hex-like confidence without copying Hex?
6.  Does it feel like this particular person?
7.  Does mobile preserve the experience rather than merely stack it?
8.  Is motion purposeful?
9.  Can anything decorative be removed without losing meaning?
