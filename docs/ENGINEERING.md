# Engineering Rules

## Prime Directive

**Claude owns implementation decisions. The specification owns product
decisions.**

When several technically valid implementations satisfy the
specification, choose the simplest good solution.

If a missing decision would materially change the user experience,
scope, product behavior, or approved design, stop and ask rather than
inventing a feature.

## Architecture

Use the simplest architecture that cleanly supports current
requirements.

Do not create infrastructure for hypothetical future needs.

Avoid speculative:

-   repository/service layers
-   generic CMS frameworks
-   universal renderers
-   configuration engines
-   oversized variant systems
-   wrappers around simple APIs
-   abstractions justified only by "we may need this later"

**Evidence before abstraction. Requirements before infrastructure.**

## Components

Create components when they:

-   represent a meaningful UI concept
-   repeat with a clear shared pattern
-   improve readability
-   establish a useful design primitive

Do not turn every small markup fragment into a component.

Do not allow pages to become unreadable monoliths either.

## Reuse

Do not pursue zero duplication at any cost.

Small duplication is preferable to a premature abstraction.

Refactor when repetition demonstrates a stable common pattern.

## TypeScript

Use strong, practical typing.

Prioritize clear types at:

-   CMS/data boundaries
-   external inputs
-   component APIs
-   transformations
-   public utilities

Avoid `any` when a meaningful type is reasonably available.

Also avoid type-level cleverness that makes ordinary code difficult to
understand.

## Server and Client Boundaries

Prefer server-first implementation.

Use client components only when actual browser state, effects, or
interaction requires them.

Do not add `"use client"` simply for convenience.

Core reading, navigation, and content should not depend on unnecessary
client JavaScript.

## Styling and Design Foundation

Do not build a giant design system before real pages exist.

Establish a small foundation for:

-   typography
-   spacing
-   layout/grid
-   surfaces
-   basic interaction primitives

Allow reusable patterns to emerge while implementing real screens.

Follow `docs/DESIGN.md`.

## Responsive Development

Consider desktop and mobile during each feature.

Do not finish the entire desktop site and postpone responsive behavior.

Mobile may deliberately recompose layouts rather than simply stacking
them.

## Comments and JSDoc

Code should explain itself through naming and structure.

Comments are appropriate for:

-   non-obvious reasoning
-   important constraints
-   workarounds
-   external-service quirks
-   decisions that would otherwise be easy to "fix" incorrectly

Do not add long JSDoc descriptions to obvious functions, components,
props, or types.

Do not narrate the code.

## Dependencies

Use the existing platform and stack first.

Add a dependency only when it solves a real requirement materially
better than a small local solution.

Before adding one, consider:

-   whether the platform already provides the capability
-   maintenance cost
-   bundle/runtime cost
-   whether the dependency is disproportionate to the problem

Do not replace an approved technology without explicit approval.

## External Services

Do not connect to MCPs, external tools, or third-party services unless
explicitly requested for the current task.

Actions that can be performed manually by the project owner should
remain manual when that avoids unnecessary tooling/context cost.

There is no GitHub activity API integration.

## CMS

Sanity is the content source, not a page builder.

Keep presentation concerns in the application.

Public content queries must respect visibility rules established by the
project.

Keep the Sanity access layer straightforward. Do not add
repository/service abstractions around it without a demonstrated need.

## Error Handling

Prefer local failure.

A failure in an optional integration or media item should not take down
an otherwise useful page.

Give human recovery paths for meaningful failures.

Do not silently swallow errors that indicate broken core behavior.

## Accessibility

Accessibility is a build requirement, not a cleanup phase.

Check relevant work for:

-   semantics
-   keyboard access
-   focus visibility
-   contrast
-   labels
-   media alternatives
-   reduced motion

## Performance

Visual ambition is allowed. Fragility is not.

Optimize images/media appropriately.

Avoid unnecessary JavaScript and client hydration.

Do not sacrifice the intended experience solely to chase synthetic
scores, but do not accept avoidable performance problems.

## Testing

Test important behavior and transformations.

Do not create tests solely to inflate coverage.

Use the appropriate verification for the change. Visual/responsive
behavior should be reviewed as visual/responsive behavior rather than
replaced by meaningless unit tests.

## Quality Gate

Before declaring a scoped task complete, perform the checks relevant to
that task.

Depending on the change, these may include:

-   type checking
-   linting
-   targeted tests
-   build verification
-   key runtime states
-   responsive review
-   accessibility basics
-   obvious console/runtime errors

Do **not** mechanically rerun expensive or irrelevant checks already
proven by the current workflow.

Verification must be proportional to the change.

## Scope Discipline

Implement the requested scope.

Small necessary adjacent fixes are acceptable.

Do not perform unrelated refactors, add features, redesign other areas,
or "clean up" large portions of the repository without approval.

## Token and Context Discipline

Token efficiency is a project requirement.

**Do not spend tokens proving what the repository already knows. Read
the smallest authoritative source needed for the current task.**

Rules:

-   repository documents carry persistent context
-   task prompts describe the delta, not the whole project
-   do not repeat established project history in completion reports
-   do not rediscover decisions already recorded in authoritative docs
-   read only the specs relevant to the current task
-   use focused subagents/skills when they genuinely reduce main-context
    use
-   do not spawn subagents for trivial work
-   do not dump entire files unless requested
-   keep plans and reports concise
-   do not repeatedly perform broad repository audits after every
    feature

## Task Workflow

For a non-trivial task:

1.  Read the smallest relevant source-of-truth documents and affected
    code.
2.  Inspect existing local patterns before introducing new ones.
3.  Form a short implementation plan.
4.  Implement only the requested scope.
5.  Perform relevant verification.
6.  Return a concise completion report.

Do not produce a long architecture essay before ordinary implementation.

## Completion Report

Return only useful review information:

-   what changed
-   important implementation decisions, if any
-   verification performed
-   unresolved issues or decisions, if any

Avoid tutorials, large file dumps, repeated specification text, and
line-by-line narration.

## Git Rules

### Branches

Permanent branches:

-   `main` --- release/deployment line
-   `dev` --- integration line

Work branches originate from an up-to-date `dev`.

Naming examples:

-   `feat/project-pages`
-   `feat/writing-hub`
-   `fix/mobile-navigation`
-   `fix/contact-validation`
-   `refactor/sanity-queries`
-   `docs/product-spec`

Use `<type>/<short-descriptive-name>`.

`master` is not part of the permanent workflow once the one-time
repository migration is complete.

### Commits

Use Conventional Commit-style messages.

Examples:

-   `feat(projects): add project detail layout`
-   `fix(nav): correct mobile focus behavior`
-   `refactor(sanity): simplify project query`
-   `docs(spec): update content rules`
-   `test(contact): cover validation behavior`
-   `chore(deps): update sanity packages`

Use a scope when it adds useful information. It may be omitted when
unnecessary.

Never add:

-   `Co-authored-by: Claude`
-   AI attribution
-   generated-by metadata
-   similar AI authorship trailers

### Integration Flow

Normal feature cycle:

1.  update local `dev`
2.  create a task branch from `dev`
3.  implement and verify the scoped task
4.  review changes
5.  commit and push the task branch
6.  project owner opens the GitHub PR
7.  PR is reviewed/merged into `dev`
8.  pull updated `dev`
9.  create the next task branch

Claude must not assume it should open/merge PRs or perform external
GitHub actions.

### Release Flow

Approved work accumulates on `dev`.

When a release is ready, validated work moves from `dev` to `main` through a pull
request.

Pull requests into `dev` and `main` run `.github/workflows/ci.yml`: typecheck, lint
and build. CI never deploys.

Every push to `main` runs `.github/workflows/deploy-production.yml`: typecheck, lint,
an OpenNext build, then `npm run cf:deploy` to the `faheem-malik` Cloudflare Worker,
served at faheemmalik.com. Production changes only when that deployment succeeds.
Nothing else deploys the website, and `dev` and feature branches are never deployed.

The workflow needs two repository secrets, `CLOUDFLARE_API_TOKEN` and
`CLOUDFLARE_ACCOUNT_ID`. The public build values (`NEXT_PUBLIC_SANITY_PROJECT_ID`,
`NEXT_PUBLIC_SANITY_DATASET` and `NEXT_PUBLIC_SITE_URL`) are set in the workflow itself.

Bindings (incremental cache, revalidation queue, images, the contact rate limiter and
the email sender) are declared in `wrangler.jsonc`. Runtime variables and secrets live
on the Worker in the Cloudflare dashboard, not in the repository, and deploys keep them:

-   `CONTACT_TO_EMAIL` --- the inbox for contact messages, which must be a verified
    Email Routing destination

`PORTFOLIO_FIXTURES` and `CONTACT_PREVIEW` must never be set in production.

Content and code release independently:

-   Publishing in Sanity needs no Git change or redeploy; the website picks it up
    within its revalidation window.
-   Studio or schema changes need `npm run studio:deploy` after they merge.
-   Website changes reach production only through the `main` workflow above.

## Product/Design Escalation Examples

Stop and ask rather than inventing an answer when a task unexpectedly
requires decisions such as:

-   adding a new user-facing feature
-   introducing a new CTA
-   changing information architecture
-   removing meaningful mobile content
-   adding filters/search not in the specification
-   changing the approved content model philosophy
-   changing the technology stack
-   introducing a new external service
-   materially departing from the Hex-derived design direction

Do not ask for approval for routine implementation choices that stay
inside the specification.
