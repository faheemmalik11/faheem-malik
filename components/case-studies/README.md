# Case-study showcases

A project page can open with a small working product instead of its cover image. The
behaviour lives in `showcase/`; each project supplies only a config.

## Adding one

1. Create `components/case-studies/<slug>/` with:
   - `data.ts`: fictional records that agree with each other (an ID, amount or file name in
     one panel should match the record it belongs to in the next).
   - `showcase.tsx` (`'use client'`): a `ShowcaseConfig`, plus a small wrapper that renders
     `<Showcase config={…} />`.
2. Register the wrapper under the project's slug in `lead-visual.tsx`.

The project page, the projects listing and the homepage pick it up from there; on the
listing and homepage it stays interactive and a double-click opens the case study. Share images
keep using the Sanity cover.

## What a config decides

- `window`: title, an optional context chip (tenant, academy) and a status.
- `theme.accent`: the project's colour. Shared meanings (`positive`, `warning`, `danger`,
  `muted`) stay fixed so they read the same everywhere.
- `stages`: three or four, each with a command, a one-line summary, the engineering detail
  shown on hover/focus/selection, and an icon from `showcase/icons.tsx`.
- `panels`: one per stage. Use `rows` for lists, `view` for content of its own and `detail`
  for the box at the foot. Rows that share a `thread` light up together when any is chosen.
- `trace`: the selected thread followed through every stage.

Build `view` and `detail` from `showcase/primitives.tsx` (`DetailList`, `Checks`, `Meter`,
`Stats`, `Bars`, `Note`) before writing anything new.

A project that is not a staged flow can supply its own component instead of a config. MBE does: a deal board with an automation chain, built on the same frame and primitives.
