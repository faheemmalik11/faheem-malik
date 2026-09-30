# Roadmap — Superseded

**This file is no longer authoritative.**

The planning content that previously lived here (a Phase 0/1/2/3 plan
covering data wiring, live external integrations, and a deferred design
pass) has been replaced by the source-of-truth documentation:

-   product/content/feature behavior → `docs/PRODUCT.md`
-   visual/interaction/responsive direction → `docs/DESIGN.md`
-   coding, architecture, quality, token, Git rules → `docs/ENGINEERING.md`
-   implementation order/phases → `docs/BUILD_PLAN.md`

Start from `CLAUDE.md`, which routes to the correct document.

## Instructions from the old roadmap that are now obsolete

-   **GitHub API/activity integration.** The old "GitHub repo fetch +
    Open Source section" task, the `githubUsername` /
    `githubPinnedRepos` configuration, and any repository/activity feed
    are removed from scope. GitHub may appear only as an ordinary
    external profile or repository link. See the GitHub section of
    `docs/PRODUCT.md`.
-   **The old phase numbering.** The current implementation sequence is
    `docs/BUILD_PLAN.md` Phase 0–13. The old Phase 1 "Data Wiring" /
    Phase 2 "Design Application" split no longer applies.
-   **Deferring design.** Design is not a later styling pass over
    unstyled markup. `docs/BUILD_PLAN.md` establishes a visual
    foundation (Phase 3) before page work, and `docs/DESIGN.md` sets
    Hex (`hex.tech`) as the design north star — not the previously
    noted "warm/personal" direction chosen later.
-   **Unstyled/bare-bones-first build order.** Superseded by the phase
    sequence in `docs/BUILD_PLAN.md`.
-   **SEO from Phase 1.** Conventional SEO is `docs/BUILD_PLAN.md`
    Phase 10, and `llms.txt` is optional rather than required.
-   **Schema assumptions.** Skill proficiency/scoring, testimonial
    ratings, rigid `problem -> approach -> outcome` project fields, and
    GitHub activity configuration are removed by
    `docs/BUILD_PLAN.md` Phase 1 and `docs/PRODUCT.md`.

Real content is not required during the build; believable dummy content
is used until the system and design are approved.
