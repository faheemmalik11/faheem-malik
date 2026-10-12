# hex.tech — Homepage Design Audit

> **Status: external reference.** This is an observational audit of another company's
> website, kept for craft comparison. It does **not** define this project's direction —
> `docs/DESIGN.md` is the authoritative design specification, and where the two differ,
> `docs/DESIGN.md` wins. Its colours, typefaces, interface and page structure belong to
> Hex and are not to be copied; use it for compositional and craft reference only. The
> motion section is inferred from markup, not observed, so it is not a specification.

Source: https://hex.tech/ (homepage, captured October 2026)
Method: full-page desktop capture (1153 px wide) sampled pixel by pixel, plus the page's live markup.

**Confidence key**
- **[measured]** — sampled directly from the capture
- **[estimated]** — read by eye from the capture; the true value is close but may differ
- **[inferred]** — motion and behaviour deduced from the markup structure, not watched live

---

## 1. Overall character

Calm, paper-like, technical. The page reads like an engineering notebook laid out by an editorial designer.

Four ideas carry the whole look:

1. **Two-voice headlines.** Every major heading pairs a light italic serif line with a heavy geometric sans line. The serif sets the tone and the sans states the claim.
2. **Blueprint surface.** Warm off-white paper with a faint grid, hairline rules, corner tick marks and thin radiating line art. Nothing is filled in heavily.
3. **Real product as illustration.** The visuals are live, scaled-down product UI windows rather than stock art or 3D renders. They overlap, are labelled with small mono captions, and sit on soft shadows.
4. **Mono as annotation.** A monospace face is used only for small labels, captions, tags, attributions and the announcement ticker. It never carries body text or headings.

Colour is almost absent. A single muted violet does the data-viz work, and pastel tints are reserved for small tags and button fills.

---

## 2. Colour

### Surfaces [measured]

| Token | Value | Where |
|---|---|---|
| `--paper` | `#f9f8f6` | Main page background (most common pixel on the page) |
| `--paper-2` | `#f7f6f4` | Alternate section background, secondary buttons |
| `--paper-warm` | `#f7f3f2` | Full-bleed testimonial band (slightly pink-warm) |
| `--gutter` | `#f0eeef` | Outer page gutters left and right of the content frame |
| `--card` | `#fbf9fa` | Raised feature cards |
| `--card-sunk` | `#eeeced` | Integration tiles (recessed, darker than paper) |
| `--window` | `#ffffff` | Product UI windows, quote card |

The off-whites shift between warm (`f9f8f6`) and faintly lilac (`fbf9fa`, `eeeced`). Pure white appears only inside product windows, which makes them pop off the paper.

### Ink [estimated]

| Token | Value | Where |
|---|---|---|
| `--ink` | `#14111f` | Display headings. Near-black with a violet cast, never pure black |
| `--ink-2` | `#221e2b` | Card and section headings |
| `--ink-body` | `#5c5862` | Body copy (light weight, grey rather than black) |
| `--ink-muted` | `#8e8b8f` | Secondary copy, captions |
| `--ink-label` | `#a19fa1` | Mono labels and attributions |
| `--rule` | `#e6e3e4` | Hairlines, grid lines, card borders |

### Accent [measured]

| Token | Value | Where |
|---|---|---|
| `--violet` | `#6f63b7` | Primary data-viz colour, active tab, inline highlights |
| `--violet-2` | `#708bd2` | Second data-viz series (periwinkle) |
| `--violet-3` | `#a79ce0` [estimated] | Third data-viz series (lavender) |
| `--cta-fill` | `#fdf3f2` | Primary button fill (blush pink) |
| `--cta-edge` | `#2a2530` [estimated] | Primary button border |

Small decorative accents seen in diagrams: a coral-orange spark (`~#e8705a`), a teal-green node (`~#3fa88a`).

### Tag tints [measured, background / text]

Each feature card carries a small mono tag with its own pastel.

| Tag | Background | Text |
|---|---|---|
| Sage | `#eceeed` | `#6f8783` |
| Rose | `#f5ecef` | `#b8788f` |
| Sand | `#f5f0ea` | `#a3956f` |
| Lilac | `#eeedf5` | `#77769a` |

Text values are anti-aliased in the capture and read lighter than the true colour; the values above are darkened slightly to compensate.

---

## 3. Typography [estimated]

Three families. The exact commercial typefaces were not confirmed; the characteristics below are what matter.

### Display sans
- Geometric grotesk with a **wide stance**, flat terminals, a single-storey `a`, and tight apertures.
- Weight: heavy (700–800).
- Tracking: tight, about `-0.03em`.
- Used for the upright half of every major heading, and for card titles at a smaller size.

### Display serif italic
- Light, high-contrast, **condensed italic serif** with long elegant ascenders.
- Weight: light (300).
- Tracking: about `-0.02em`.
- Always paired with the sans; it is never used alone for a heading.
- Set at the same font size as the sans line, so it looks visually smaller and quieter.

### Text sans
- Neutral humanist sans, **light weight (300)**, grey ink.
- Line height is generous, around 1.55.

### Mono
- Clean, light monospace with slightly wide letter spacing (about `+0.04em`).
- Small sizes only (11–13 px). Used for section captions, card tags, attribution job titles, button-adjacent labels, the ticker and diagram labels.

### Scale (at ~1150 px viewport)

| Role | Size | Line height | Weight | Family |
|---|---|---|---|---|
| Hero H1 (both lines) | ~64 px | 1.0 | 300 italic / 800 | Serif + Sans |
| Section H2 | ~48 px | 1.05 | 300 italic / 800 | Serif + Sans |
| Feature H3 (left column) | ~22 px | 1.15 | 700 | Sans |
| Card title | ~20 px | 1.15 | 700 | Sans |
| Lead paragraph | ~16 px | 1.5 | 300 | Text sans |
| Body | ~13–14 px | 1.55 | 300 | Text sans |
| Button label | ~12 px | 1 | 400 | Text sans |
| Mono label / tag | ~11 px | 1.3 | 400 | Mono |

### The two-voice headline pattern

```
Line 1 — serif italic, light       "Make everyone"
Line 2 — sans, heavy               "a data person"
```

Variants seen on the page:
- Serif on top, sans below (hero, "Breaking the tradeoff…", "Instant integration…").
- Serif and sans **on the same line** ("*Loved* by the / best data teams").
- Sans on top, serif below as a quieter subtitle ("Use cases / *Get the most out of Hex*").
- All-sans, no serif, used for smaller or plainer sections ("A context platform…", "Getting started is easy.", "FAQ").

The italic word is chosen for warmth or emotion; the sans line holds the factual claim.

---

## 4. Layout and spacing

### Frame
- Page is wrapped in a **centred content frame (~1110 px)** with a visible 1 px vertical rule on each side. Outside the frame the gutter is a slightly darker, faintly hatched grey (`--gutter`).
- Inner content column: about **740–760 px** wide, centred, for most sections.
- Some product windows and diagrams break wider, up to the frame edge.

### Grid
- Hero two-column split: heading left (~55%), lead text + buttons right (~45%), baseline-aligned near the bottom of the heading.
- Feature rows: **text left (~260 px) / product window right**.
- Feature cards: **2 × 2 grid**, ~380 px each, 12–16 px gap.
- Customer stories: **4 equal columns** separated by vertical hairlines.
- Integrations: **3 × 2 grid** of sunk tiles, ~230 px each, 12 px gap.

### Vertical rhythm [estimated]
- Between major sections: **120–160 px**.
- Heading to lead paragraph: **16–24 px**.
- Lead to buttons: **24 px**.
- Card inner padding: **24 px**.
- Integration tile inner padding: **16 px**.

### Section separators
- Hairline horizontal rules spanning the frame.
- A band of **closely stacked parallel hairlines** (6–8 lines, ~3 px apart) separates the final CTA from the FAQ.
- Corner **tick marks** (small L-shaped brackets) mark the corners of the "Loved by" block, like crop marks.

---

## 5. Surface details

These are what make the page feel crafted.

| Detail | Description |
|---|---|
| Paper grain | A very fine noise / dot texture over the background, visible at full size. Keeps flat colours from looking digital. |
| Grid paper | Faint square grid behind the hero, behind the "Loved by" heading block, and inside some card illustrations. Lines ~`#ebe8ea`, cells ~40 px. |
| Radiating line art | Below the hero windows, dozens of thin curved lines fan out from a central "Organization context" node into a row of labels, then curve back. Pure 1 px strokes, no fill. |
| Isometric line drawings | Stacked isometric plates (the "Breaking the tradeoff" diagram) and isometric server/document blocks in cards. Outline only, small coloured nodes. |
| Dot halftone | Card illustrations sit on a dotted halftone field that fades towards the edges. |
| Crop marks | Small corner brackets on framed blocks and on the primary buttons (tiny circles at each button corner). |
| Mono caption tabs | Product windows have a small mono label "tab" sitting on their top-left edge ("Agentic data notebooks", "Conversational self-serve"). |
| Connector lines | Thin curved lines link the isometric diagram to floating pill labels ("Access + autonomy", "Trust + governance"). |

---

## 6. Components

### Announcement ticker
- Full-width strip at the very top, mono 11 px, muted ink, emoji prefix per item, `→` after each.
- Items are duplicated several times in the markup → a continuous horizontal marquee [inferred].

### Navigation
- Centred. Links grouped either side of the centred wordmark: `Platform ▾ · Solutions ▾ · Enterprise · [logo] · Resources ▾ · Pricing · Log In · [Get started]`.
- Text sans ~13 px, regular weight.
- "Get started" is the primary button style at small size.

### Buttons
| Variant | Fill | Border | Notes |
|---|---|---|---|
| Primary | `--cta-fill` blush pink | 1 px dark ink | Tiny circular markers on all four corners, like selection handles |
| Secondary | transparent / `--paper-2` | 1 px `--rule` | Plain rectangle |
| Text link | none | none | Ends in `→`, underline on hover [inferred] |

- Radius: **0–2 px** (square). No pill shapes anywhere in buttons.
- Height ~32–34 px, horizontal padding ~14 px, label 12 px.

### Product window
- White, radius **~6 px**, 1 px `--rule` border.
- Shadow: soft and wide, roughly `0 12px 32px -8px rgba(30, 25, 45, 0.12)`.
- Thin title bar: small logo, title, segmented tabs (`Agent · Notebook · App`) with the active tab tinted violet, `Share` at right.
- Windows **overlap** each other (left and right windows sit slightly behind the centre one).

### Feature card
- Fill `--card`, radius **~4 px**, 1 px border, faint shadow.
- Top ~45% is an illustration panel (UI fragment or line art on halftone).
- Then: mono tag → title (sans 700) → body (light grey) → secondary button.

### Mono tag
- Mono 11 px, letter-spaced, pastel background from the tag tints, ~2 px radius, ~3 × 6 px padding.

### Quote block
- Left-column variant: a small `”` glyph, quote in body sans with the key phrase in **bold darker ink**, then logo + name in sans and job title in mono.
- Full-width band variant: two quotes side by side on `--paper-warm`, centred, split by a vertical hairline.
- Card variant: white raised card, larger quote text (~16 px), avatar + name + title.

### Use-case row
- Square icon tile (~56 px, white, soft shadow, radius ~6 px) with a tiny line icon in coral/violet.
- Title (sans 600, ~14 px), description (light grey, 12 px), a small `↗` at far right.
- Rows separated by generous space, no dividers.

### Integration tile
- Sunk tile `--card-sunk`, no border, radius ~2 px.
- Top half: partner logos plus a small black-line illustration (grid floor, pins, git branches, DAG arrows).
- Bottom half: sans 700 title + light grey description.

### FAQ
- Single narrow column (~380 px). Each question in a row separated by hairlines, `›` chevron at right.
- Accordion; answer expands below, chevron rotates [inferred].

### Footer
- Wordmark left with "Made with [emoji] on 🌎". The emoji list in the markup is long → it cycles through emojis [inferred].
- Four columns: Company, Platform, Resources, Connect. Column headings in small caps sans 700, links in text sans 12 px.
- A small LED-style digit counter at the right edge (seven-segment look, outlined box).
- Legal row centred at the bottom, 11 px muted.

### Logo strip
- "TRUSTED BY LEADING DATA COMPANIES" in mono caps, framed with `⊢ ⊣` bracket glyphs.
- Monochrome logos in a single row. Some carry a tiny `⊕` badge; those link to customer stories and reveal a quote card on hover [inferred from markup: quote text nested inside those logo links].

---

## 7. Motion [inferred]

The capture is static, so these are deduced from the page structure and should be confirmed by watching the live site.

| Element | Likely behaviour |
|---|---|
| Ticker | Continuous left-scrolling marquee, slow and linear |
| Hero windows | Tabbed demo: the three windows (Notebook, Agent, App) are interactive, with a chat that plays out message by message |
| "Thought for N seconds" | Collapsible reasoning row, chevron toggles |
| Radiating line art | Lines draw in or pulse outward from the central node |
| Isometric stack | Layers likely separate or float apart on scroll |
| Floating prompt pills | Pills appear in sequence, connected by lines drawing in |
| Codex / Claude / Slack / CLI windows | Switchable views; CLI window labelled "Terminal demo: type a command and press Enter" — a typing animation |
| Example app gallery | Each caption appears three times in the markup → a typewriter / rotating prompt effect per card |
| Logos with `⊕` | Hover reveals a quote popover |
| FAQ | Accordion expand / collapse |
| Footer emoji | Cycles through ~25 emoji |
| Section entrance | Content probably fades and rises slightly on scroll (common on this kind of build; not confirmed) |

General motion character to expect: restrained, short distances, soft easing. Nothing bounces or spins.

---

## 8. Section map (top to bottom)

1. Announcement ticker
2. Nav
3. Hero — two-voice H1 left, lead + two buttons right
4. Hero visual — three overlapping product windows over grid paper, radiating line art below converging on an "Organization context" node with six labels, "Use Hex from anywhere" row of round icon buttons
5. Logo strip (two rows)
6. "Breaking the tradeoff between AI analytics and trust" — centred two-voice H2, body left, isometric stacked diagram right with floating pills
7. Feature row: "Get trusted answers from agents, anywhere" — text + quote left, chat window centre, Codex/Claude, Slack and CLI windows stacked right
8. Feature row: "From a prompt to data apps…" — 2 × 2 gallery of example apps with typed captions, text + quote right
9. "A context platform that gets smarter the more you use it" — centred all-sans H2 + button
10. Feature row: "Intelligent observability…" — text + quote left, Evals and observability windows right
11. 2 × 2 feature cards (Self-learning, Easy to set up, Flexible by design, Control without compromise)
12. Full-width testimonial band (two quotes)
13. "Use cases / Get the most out of Hex" — heading left, three icon rows right
14. "Loved by the best data teams" — grid-paper framed heading with crop marks, four customer-story columns, G2 badge card + Notion quote card
15. "Instant integration with the whole stack" — 3 × 2 integration tiles
16. "Getting started is easy." — CTA left, plans link right
17. Stacked-hairline separator
18. FAQ accordion
19. Footer

---

## 9. CSS starter tokens

```css
:root {
  /* surfaces */
  --paper: #f9f8f6;
  --paper-2: #f7f6f4;
  --paper-warm: #f7f3f2;
  --gutter: #f0eeef;
  --card: #fbf9fa;
  --card-sunk: #eeeced;
  --window: #ffffff;

  /* ink */
  --ink: #14111f;
  --ink-2: #221e2b;
  --ink-body: #5c5862;
  --ink-muted: #8e8b8f;
  --ink-label: #a19fa1;
  --rule: #e6e3e4;

  /* accent */
  --violet: #6f63b7;
  --violet-2: #708bd2;
  --violet-3: #a79ce0;
  --cta-fill: #fdf3f2;
  --cta-edge: #2a2530;

  /* tags */
  --tag-sage-bg: #eceeed;  --tag-sage-fg: #6f8783;
  --tag-rose-bg: #f5ecef;  --tag-rose-fg: #b8788f;
  --tag-sand-bg: #f5f0ea;  --tag-sand-fg: #a3956f;
  --tag-lilac-bg: #eeedf5; --tag-lilac-fg: #77769a;

  /* type */
  --font-display: /* wide geometric grotesk */ ;
  --font-serif:   /* light condensed italic serif */ ;
  --font-text:    /* neutral humanist sans */ ;
  --font-mono:    /* light monospace */ ;

  --fs-h1: 64px;   --lh-h1: 1.0;
  --fs-h2: 48px;   --lh-h2: 1.05;
  --fs-h3: 22px;   --lh-h3: 1.15;
  --fs-lead: 16px; --lh-lead: 1.5;
  --fs-body: 14px; --lh-body: 1.55;
  --fs-label: 11px;
  --track-display: -0.03em;
  --track-mono: 0.04em;

  /* shape */
  --radius-btn: 2px;
  --radius-card: 4px;
  --radius-window: 6px;
  --shadow-window: 0 12px 32px -8px rgba(30, 25, 45, 0.12);
  --shadow-card: 0 1px 2px rgba(30, 25, 45, 0.04), 0 6px 16px -6px rgba(30, 25, 45, 0.08);

  /* layout */
  --frame: 1110px;
  --column: 760px;
  --section-gap: 140px;
}
```

---

## 10. Not captured

- Exact typeface names (the files could not be fetched from this environment).
- Live animation timings and easing curves.
- Hover and focus states, except where the markup implies them.
- Mobile and tablet layouts (the capture is desktop only).
