# Development fixtures

Fictional content used to build and review the portfolio before real material exists.

**This is not Faheem's real content.** The persona, projects, employment history,
quotes and achievements are invented for development purposes. Nothing here should be
published or read as a statement of fact. Real content replaces it in the dedicated
phase of `docs/BUILD_PLAN.md`.

## Isolation

These fixtures are imported explicitly, by development and review code only.

- `sanity/lib/content.ts` and `lib/writing.ts` do **not** import this directory.
- There is no fallback to fixtures when Sanity is unavailable. A Sanity outage must
  surface as an error, not as invented content.
- Nothing here is reachable from a production route.

If a development-only switch becomes genuinely necessary for page work, it should be
proposed and agreed rather than added quietly.

## Known limitation: images

Sanity image fields cannot be represented honestly without real uploaded assets.

`@sanity/image-url` only accepts an asset **reference**; a plain URL or an
`{ asset: { url } }` stub makes `urlForImage()` throw. So for the one required image
field — `ProjectCard.coverImage` — `devImage()` in `helpers.ts` produces a
structurally valid but fictional reference. It builds a `cdn.sanity.io` URL without
throwing, but **no such asset exists, so that URL returns 404.**

Consequences:

- Layout and composition can be built against real image *shapes* and aspect ratios.
- Images will not actually render from fixtures.
- Optional image fields are left absent instead of faked: `avatar`, `personalMedia`,
  `authorAvatar`, service `icon`, `ogImage`, and one post's `coverImage`. This also
  exercises the missing-media path the design has to handle.
- Video uses an `embed` URL on an example domain, so no media file is fabricated.
- The unified writing feed includes one item with an `external` image URL, which is the
  one image kind that needs no Sanity asset.

Resolving this needs a decision: upload a few genuine placeholder assets to the dataset,
or accept that fixture-driven pages show no imagery until real content lands.
