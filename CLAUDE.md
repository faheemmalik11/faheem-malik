# Claude Project Router

## Read This First

This repository contains the authoritative project specifications.

Do not infer product requirements from old code, stale roadmap notes, or
common portfolio conventions when they conflict with the documents
below.

## Source of Truth

Read only what the current task requires:

-   Product/content/feature behavior → `docs/PRODUCT.md`
-   Visual/interaction/responsive direction → `docs/DESIGN.md`
-   Coding, architecture, quality, token, Git rules →
    `docs/ENGINEERING.md`
-   Implementation order/phases → `docs/BUILD_PLAN.md`

For implementation tasks, always follow `docs/ENGINEERING.md`. Load the
other documents only when relevant.

## Core Product Direction

This is a personal/professional digital home.

It is not primarily a freelance sales site, résumé clone, SaaS landing
page, or GitHub activity dashboard.

Hex (`hex.tech`) is the visual/design north star. Borrow its design
grammar, not its branding or SaaS sales structure.

There is **no GitHub API/activity integration**. GitHub may only appear
as an ordinary external link where relevant.

## Working Rule

**Claude owns implementation decisions. The specification owns product
decisions.**

Choose the simplest good implementation inside the approved
specification.

Stop and ask only when a missing decision would materially change
product behavior, scope, experience, design direction, or approved
technology.

## Writing Rule

All writing for this site goes through the `faheem-homepage` and
`no-ai-slop` skills. Invoke both before drafting or editing any copy,
including case studies, showcase text, metadata and Sanity content.

## Context Rule

**Read the smallest authoritative source needed for the current task.**

Do not repeatedly rediscover decisions already recorded in the
repository.

Prompts describe the delta. The repository carries persistent context.

Keep plans and completion reports concise.

## Engineering Direction

-   no speculative architecture
-   no premature abstractions
-   server-first; client JavaScript only when needed
-   strong practical TypeScript
-   comments explain non-obvious why, not obvious what
-   no essay-style JSDoc
-   no unnecessary dependencies
-   accessibility and responsive behavior are part of implementation
-   verification is proportional to the change
-   do not perform unrelated cleanup/refactors

See `docs/ENGINEERING.md` for the full rules.

## Git

Permanent branches:

-   `main` --- release/deployment
-   `dev` --- integration

Task branches start from updated `dev` and use names such as:

-   `feat/project-pages`
-   `fix/mobile-nav`

Use Conventional Commit-style messages such as:

-   `feat(projects): add project detail page`
-   `fix(nav): restore mobile focus state`

These rules always apply, without being asked:

-   Commit messages are a single line, with no body.
-   Never add `Co-authored-by: Claude`, AI attribution, or generated-by
    metadata.
-   When told to push, push directly to `main`, without a task branch or
    PR. Never push unprompted.

The project owner handles GitHub PR creation/merging and other external
GitHub actions unless explicitly requested otherwise.

## Current Implementation Sequence

Follow `docs/BUILD_PLAN.md`.

Do not skip ahead into unrelated phases unless the current task
explicitly requires it.

## Legacy Instructions

Any older roadmap, plan, comment, or instruction that conflicts with
these source-of-truth documents is superseded.

In particular, older plans for GitHub activity/repository integration
are obsolete.
