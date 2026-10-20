# hex.tech — Homepage Design Audit

> **Status: external reference.** This is an observational audit of another company's
> website, kept for craft comparison. It does **not** define this project's direction —
> `docs/DESIGN.md` is the authoritative design specification, and where the two differ,
> `docs/DESIGN.md` wins. Its colours, typefaces, interface and page structure belong to
> Hex and are not to be copied; use it for compositional, interaction and craft reference
> only.

Source: https://hex.tech/ (homepage only)

Method:
- **October 2026, first pass** — full-page desktop capture (1153 px wide) sampled pixel by
  pixel, plus the page's markup. Source of the colour measurements.
- **20 October 2026, live pass** — the page explored in Chrome at ~1850 px CSS width: top to
  bottom with real wheel scrolling, hovering navigation, buttons, chips, logos, rows,
  cards and tiles, opening the FAQ, and reading computed styles from the live DOM.

**Confidence key**
- **[computed]** — read from the browser's computed styles on the live page
- **[observed]** — watched happening on the live page
- **[measured]** — sampled from the first-pass capture
- **[estimated]** — read by eye; the true value is close but may differ

Mobile and tablet layouts were **not** captured — see §11.

---

## 1. Overall character

Calm, paper-like, technical — and, live, noticeably *alive*. The page reads like an
engineering notebook laid out by an editorial designer, then wired up so the product
demos actually run.

Five ideas carry the whole experience:

1. **Two-voice headlines.** Major headings pair a heavy, wide geometric sans with a light
   italic serif. The sans states the claim; the serif adds warmth.
2. **Blueprint surface.** Warm off-white paper with grain, a faint square grid, hairline
   rules, corner crop marks and thin radiating line art. Nothing is filled in heavily.
3. **Real product as illustration.** The visuals are scaled-down, working product windows —
   they scroll, type, cycle prompts and re-render — not stock art or static screenshots.
4. **Mono as annotation.** A monospace face is reserved for small labels, captions, tags,
   attributions and the ticker. It never carries body text or headings.
5. **Quiet, purposeful motion.** Things fade in, cycle and respond to hover, but over
   short distances with soft easing. Nothing bounces, spins or demands attention.

Colour is almost absent. One muted violet does the data-viz work; pastel tints are
reserved for tags and the primary button fill.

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
| `--window` | `#ffffff` | Product UI windows, quote card, nav dropdowns |

The off-whites shift between warm (`f9f8f6`) and faintly lilac (`fbf9fa`, `eeeced`). Pure
white appears only inside product windows, dropdowns and the large quote card, which
makes them lift off the paper.

### Ink

| Token | Value | Where |
|---|---|---|
| `--ink` | `#14141c` [computed] | Headings, nav, button labels. Near-black with a cool violet cast, never pure black |
| `--ink-2` | `#221e2b` [estimated] | Card and section headings |
| `--ink-body` | `#5c5862` [estimated] | Body copy (grey rather than black) |
| `--ink-muted` | `#8e8b8f` [estimated] | Secondary copy, captions |
| `--ink-label` | `#a19fa1` [estimated] | Mono labels and attributions |
| `--rule` | `#e6e3e4` [estimated] | Hairlines, grid lines, card borders |

### Accent [measured]

| Token | Value | Where |
|---|---|---|
| `--violet` | `#6f63b7` | Primary data-viz colour, active tab, inline highlights |
| `--violet-2` | `#708bd2` | Second data-viz series (periwinkle) |
| `--violet-3` | `#a79ce0` [estimated] | Third data-viz series (lavender) |
| `--cta-fill` | `#fdf3f2` | Primary button fill (blush pink) |
| `--cta-edge` | `#2a2530` [estimated] | Primary button border |
| `--spark` | `#f5c0c0` [computed] | The small pink "burst" glyph at the end of the hero headline |

Small decorative accents in diagrams and icons: coral-orange (`~#e8705a`), and a teal-green
dot (`~#3fa88a`) used as a recurring "live node" marker on line icons. The Evals demo adds
its own status colours (green pass, red fail), kept inside the product window.

### Tag tints [measured, background / text]

| Tag | Background | Text |
|---|---|---|
| Sage | `#eceeed` | `#6f8783` |
| Rose | `#f5ecef` | `#b8788f` |
| Sand | `#f5f0ea` | `#a3956f` |
| Lilac | `#eeedf5` | `#77769a` |

---

## 3. Typography

### Families [computed]

| Role | Family | Notes |
|---|---|---|
| Display sans | **PP Formula SemiExtended** | Wide geometric grotesk, flat terminals, single-storey `a`. Weight 700 |
| Display serif | **PP Editorial New** | Light, high-contrast italic serif with long ascenders. Weight 200, italic |
| Text sans | **Cinetype** | Body, nav, buttons, lead text. 14 px base |
| Mono | **Cinetype Mono** | Ticker, labels, tags, attributions, window caption tabs. 12 px |

IBM Plex Sans / Mono are also loaded, apparently for the embedded product UI rather than
the marketing page itself. Lato appears in the font list but was not seen in use.

### Scale (live, ~1850 px CSS viewport)

| Role | Size | Line height | Weight | Family |
|---|---|---|---|---|
| Hero H1, sans line | 74 px [computed] | 1.2 | 700 | PP Formula SemiExtended |
| Hero H1, serif line | 96 px [computed] | 0.75 | 200 italic | PP Editorial New |
| Section H2 | ~56–60 px [estimated] | ~1.05 | 700 / 200 italic | Sans + Serif |
| Feature heading (left column) | ~32 px [estimated] | ~1.1 | 700 | Sans |
| Card title | ~28 px [estimated] | ~1.15 | 700 | Sans |
| Lead / chip sentence | ~20 px [estimated] | ~1.6 | 400 | Cinetype |
| Body | 14 px [computed] | ~1.57 | 400 | Cinetype |
| Nav link | 14 px [computed] | 1 | 400 | Cinetype |
| Ticker / mono label | 12 px [computed] | ~1.57 | 400 | Cinetype Mono |

Display tracking is tight: `-1.85px` at 74 px, i.e. **about `-0.025em`** [computed]. The
serif carries the same absolute tracking.

### The two-voice headline pattern

```
Line 1 — sans, heavy, wide         "The Analytics platform"
Line 2 — serif italic, light       "for humans and agents"
```

The serif line is set **larger** than the sans (96 px vs 74 px) with very tight leading
(0.75), so it occupies similar visual weight while reading lighter. It tucks up under the
sans line rather than floating below it.

Variants seen on the live page:
- **Sans above, larger serif below** — the hero.
- **Serif above, sans below** — "*Instant integration* / with the whole stack".
- **Serif and sans on one line** — "*Loved* by the / best data teams".
- **Sans above, serif as a quieter subtitle beside a list** — "Use cases / *Get the most
  out of Hex*".
- **All-sans** for plainer or more functional sections — "A different approach to
  Analytics and BI", the feature-row headings, "Getting started is easy.", "FAQ".

The serif is used sparingly — perhaps four times on the whole page — which is why it keeps
its effect.

---

## 4. Layout and spacing

### Frame
- Content sits in a **centred frame** with a visible 1 px vertical rule on each side.
  Outside it, the gutter is a slightly darker, faintly hatched grey (`--gutter`).
- Most text content is held to a narrower centred column; product windows and diagrams
  break wider, up to the frame.
- Dotted vertical **guide lines** run alongside some product windows, like layout guides
  left visible.

### Grids actually used
- **Hero:** fully centred — headline, chip sentence and buttons stacked on the centre axis.
- **Feature rows:** narrow text column (icon glyph → heading → button → hairline → quote)
  beside a wide product visual. Rows **alternate sides** down the page.
- **Example-app gallery:** 2 × 2 grid of product cards with prompt pills overlapping
  their bottom edges.
- **Feature cards:** two wide cards side by side (illustration top, text below).
- **Testimonial band:** full-bleed, two quotes split by a vertical hairline.
- **Use cases:** heading block left, three stacked rows right.
- **Customer stories:** four equal columns separated by vertical hairlines, inside a
  crop-marked frame.
- **Proof row:** G2 badge card (narrow) beside a large white quote card (wide).
- **Integrations:** 3 × 2 grid of sunk tiles.
- **Final CTA:** two columns split by a vertical hairline (start / plans).
- **FAQ:** single narrow centred column.

### Vertical rhythm [estimated]
- Between major sections: generous, **~140–200 px**; sections breathe rather than stack.
- Heading to lead: **16–24 px**. Lead to buttons: **~32 px**.
- Card inner padding: **~24–32 px**.

### Section separators
- Hairline horizontal rules spanning the frame.
- A band of **closely stacked parallel hairlines** (6–8 lines) between the final CTA and
  the FAQ.
- **Crop marks** (small L-shaped corner brackets) on the "Loved by" frame and on the sticky
  nav bar.

---

## 5. Surface details

These are what make the page feel crafted.

| Detail | Description |
|---|---|
| Paper grain | Very fine noise over the background. Keeps flat colour from looking digital. |
| Grid paper | Faint square grid behind the hero (fading out downward) and behind the "Loved by" heading. |
| Orbit lines | Behind "A different approach…", large thin arcs sweep across the section with small round icon nodes (product logos, chat glyphs) and grey `?` marks scattered along them, as if questions orbit the platform. |
| Halftone fields | Dotted halftone fills inside circular diagrams, the nav dropdown's feature tile, and card illustrations. |
| Line-art icons | Small outline icons with a single teal "live" dot (feature-row glyphs, use-case tiles, context-cycle nodes). |
| Circular diagram | "Compounding context": a halftone disc with three white node badges whose labels run around their rims in mono caps ("BUILD APPS + ASK QUESTIONS", "SHARPEN THE CONTEXT", "AUTO-DETECT GAPS"), linked by thin arrowed arcs. |
| Isometric drawings | Outline-only isometric blocks, padlocks and plates in feature cards; grid floors, pins and DAGs in integration tiles. |
| Crop marks | Corner brackets on framed blocks and the sticky nav; small circular handles on the primary button's corners. |
| Mono caption tabs | Product windows carry a small mono label tab on their top edge ("Chat with the Hex Agent", "Agent observability", "Evals"). |
| Inline icon chips | The hero sentence embeds rounded chips (icon + word) directly in running text. |

---

## 6. Components

### Announcement ticker
- Full-width strip at the very top. Cinetype Mono 12 px, ink colour, emoji prefix per item,
  `→` after each.
- **Scrolls continuously leftward** at a slow, linear pace [observed].

### Navigation
- Centred: `Platform ▾ · Solutions ▾ · Enterprise · [wordmark] · Resources ▾ · Pricing ·
  Log In · [Get started]`. Cinetype 14 px.
- **Sticky** [observed]. Once scrolled, it becomes a full-width bar on paper with crop
  marks at its four corners and a soft lower edge; the content scrolls beneath it.
- **Dropdowns open on hover** [observed]. The hovered trigger gets a soft grey fill. Panels
  are white with a hairline border and soft shadow:
  - *Platform*: two columns, "Products" and "Capabilities", headed by small mono labels;
    each item is an outline icon + title + one muted line of description; a full-width
    feature tile with a halftone pattern sits at the bottom.
  - *Solutions*: a highlighted "Explore all solutions" tile, then a mono "BY TEAM" label
    and role-based items.
  - *Resources*: "Get started" and "Inspiration" columns; external links marked `↗`; a
    "Download" feature tile at the bottom.

### Buttons [observed]
| Variant | Rest | Hover |
|---|---|---|
| Primary | Blush-pink fill, 1 px dark border, **small circular handles on all four corners** | Fill lightens, handles disappear |
| Secondary | Transparent / paper fill, 1 px `--rule` border | Fill darkens to a soft grey-lilac **and the corner handles appear on it** |

- The selection handles behave like a cursor: they mark whichever button is "active" —
  the primary at rest, whichever one is hovered otherwise.
- Square: radius **0–2 px**. No pills.
- Height ~40 px at the hero, ~34 px in the nav; label Cinetype 14 px.

### Inline chip
- Rounded pill (fully rounded), white-ish fill, hairline border, small coloured icon tile at
  left, text in the lead size.
- Sits inline in a sentence ("Rethinking [BI] [Conversational analytics] and [Context
  management] for the agentic era.").

### Product window
- White, radius ~6 px, 1 px rule border, soft wide shadow.
- Title bar: Hex logo, document title, segmented tabs (`Agent · Notebook · App`) with the
  active one tinted, `Share` at right. Mac-style dots on secondary windows (Claude/Codex,
  Slack, CLI).
- **Genuinely interactive** [observed]: windows scroll internally and capture the mouse
  wheel; the CLI shows a blinking cursor; tabs ("Claude · Codex") switch the view.
- Windows overlap; the composition is staggered rather than aligned.

### Feature row
- Left/right text column: a small line-art glyph with a teal dot → all-sans heading
  (~32 px, 700) → primary button → hairline → quote.
- The opposite side holds the product visual. Sides alternate down the page.

### Quote (three variants)
- **Inline** (feature rows): a small `”` glyph, quote in body sans, then customer logo +
  name in sans + job title in **mono**.
- **Band**: two centred quotes on `--paper-warm`, split by a vertical hairline; the key
  phrase in **bold darker ink**; name in sans, title in mono.
- **Card**: large white raised card, logo, quote at ~22 px with a hairline left rule,
  avatar + name + role at the bottom.

### Example-app card
- White card holding a live mini-app (map, KPI with sparkline, forecast chart, account
  table), mono caption in caps at the top.
- A **prompt pill** overlaps the bottom edge ("Show demand as a heatmap ⏎").
- The prompts **cycle**, and the app **re-renders to match** — e.g. "Style this like an
  editorial business report" turns the revenue card into a warm, cream editorial layout
  [observed].

### Feature card
- Fill `--card`, radius ~4 px, hairline border, faint shadow.
- Top: illustration panel on halftone. Then: mono tag in a pastel tint → title (sans 700,
  ~28 px) → body paragraphs or a short bullet list → primary button.

### Use-case row
- Square white icon tile (~84 px, radius ~6 px, soft shadow) with a line icon.
- Title (sans 700, ~20 px), one or two lines of muted description, a small `↗` at far
  right. Rows separated by hairlines.
- **Hover** [observed]: a soft grey tinted panel slides under the whole row and the `↗`
  darkens. The tint stays on the last-hovered row.

### Customer-story column
- Logo → title (sans 700) → short muted description, columns divided by hairlines.
- **Hover** [observed]: the column lightens and a mono "READ MORE →" appears at its bottom
  right.

### Integration tile
- Sunk tile `--card-sunk`, no border, radius ~2 px.
- Top: partner logos plus a black line illustration (grid floor with logo pins, dbt
  document, oAuth pins, git branches, DAG, a Hex/API bundle of curves).
- Bottom: sans 700 title + muted description.
- **Hover** [observed]: a subtle lightening; nothing moves.

### FAQ
- Single centred column, questions in hairline-separated rows, `›` chevron at right.
- **Hover**: the row fills with a soft grey-lilac tint.
- **Open** [observed]: expands immediately (well under 300 ms), chevron rotates to point
  down, the open row keeps its tint, the answer is set small (~12–13 px) in muted ink.
- A centred line below: "Can't find your answer here? Get in touch." with an underlined link.

### Footer
- **Light**, on paper — not a dark band.
- Wordmark with ® at left and "Made with [emoji] on 🌎." The emoji **cycles** [observed].
- Four link columns (Platform, Resources, Company, Connect). Headings in small caps sans
  700 with letter-spacing; links in Cinetype ~13 px.
- A small **seven-segment digit counter** in an outlined box at the right.
- Legal row centred at the bottom in muted ink, including "Opt out of tracking".

### Logo strip
- "TRUSTED BY LEADING DATA COMPANIES" in mono caps, bracketed with `⊣ ⊢` glyphs.
- Two rows of monochrome logos. Some carry a tiny `⊕` badge, which marks a linked
  customer story.

---

## 7. Motion and interaction

| Element | Behaviour | Confidence |
|---|---|---|
| Page load | The hero is blank for a moment, then the content fades in | [observed] |
| Ticker | Continuous, slow, linear leftward marquee | [observed] |
| Sticky nav | Becomes a framed bar with crop marks once the page scrolls | [observed] |
| Nav dropdowns | Open on hover, no click needed; trigger gets a grey fill | [observed] |
| Buttons | Fill shift; the corner "selection handles" move to the hovered button | [observed] |
| Section entrance | Cards are translucent as they enter the viewport and settle to full opacity within ~1–2 s | [observed] |
| Product windows | Scroll internally; CLI cursor blinks; tabs switch views | [observed] |
| Example apps | Prompt pills cycle and each app re-renders to the new prompt | [observed] |
| Use-case rows | Tinted panel follows the hovered row | [observed] |
| Story columns | "READ MORE →" reveals on hover | [observed] |
| FAQ | Fast accordion; chevron rotates | [observed] |
| Footer emoji | Cycles | [observed] |
| Reduced motion | The stylesheets contain **24** `prefers-reduced-motion` rules | [computed] |

Character: restrained. Movement is opacity and colour far more than position; distances
are short; timing is quick for direct responses (hover, accordion) and slow for ambient
loops (ticker, cycling prompts). Nothing bounces, spins or parallaxes.

The single most effective idea is that **the illustrations are the product working** —
the page demonstrates rather than describes.

---

## 8. Section map (top to bottom)

1. Announcement ticker (marquee)
2. Nav (becomes sticky)
3. Hero — centred two-voice H1 (sans above, larger serif below) with a small pink spark
   glyph, inline-chip sentence, primary + secondary buttons, on fading grid paper
4. Logo strip — two rows, mono bracketed caption
5. "A different approach to Analytics and BI" — centred all-sans H2 and lead, orbit lines
   with floating icon nodes and `?` marks
6. Feature row: "Ask a question, get a trusted answer" — text left (row of tool icons,
   heading, button, LangChain quote); Hex Agent chat window centre; Claude/Codex, Slack and
   Hex CLI windows stacked right
7. Feature row: "Ground every answer in your organization's context" — "Compounding
   context" circular diagram left, text + Zoe quote right
8. Feature row: "Share insights with generative dashboards and data apps" — text + Figma
   quote left, 2 × 2 live example-app gallery right
9. Feature row: "See what people are asking, and whether the answers are right" —
   Context Studio + Evals windows left, text + Chime quote right
10. Two feature cards — "Flexible by design" and "Control without compromise"
11. Full-bleed testimonial band — Mercor and Algolia quotes
12. "Use cases / *Get the most out of Hex*" — heading left, three hoverable rows right
13. "*Loved* by the best data teams" — grid-paper framed heading with crop marks, four
    customer-story columns, then G2 badge card + large Notion quote card
14. "*Instant integration* with the whole stack" — 3 × 2 integration tiles
15. "Getting started is easy." — CTA left, plans right, split by a hairline
16. Stacked-hairline separator
17. FAQ accordion
18. Footer (light)

---

## 9. What makes the experience good

Observations worth carrying into our own craft, translated into principles rather than
copied surfaces:

- **Restraint gives the expressive moments their power.** The italic serif appears a
  handful of times; the accent colour is almost absent; so each instance lands.
- **Evidence over claims.** Every product claim is followed by the thing working and a
  named person vouching for it, in that order.
- **Annotation as a second voice.** Mono labels, caption tabs and attributions add a
  quiet technical layer without competing with headings.
- **Hover rewards curiosity without being required.** Hover reveals secondary detail
  (read-more, row highlight, handles) but no essential content is hidden behind it.
- **Consistent hover grammar.** Rows, FAQ items and nav triggers all respond the same way —
  a soft tinted fill — so the page feels like one system.
- **Generous, uneven pacing.** Sections vary in size by importance; long quiet stretches
  of paper separate dense product moments.
- **Motion is ambient or responsive, never decorative.** Loops run slowly in the
  background; direct interactions respond instantly; reduced-motion is honoured.
- **Craft at the edges.** Crop marks, grain, guide lines and the footer counter are tiny,
  but they make the page feel made rather than assembled.

---

## 10. CSS reference tokens

Hex's values, recorded for comparison only — not for reuse.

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
  --ink: #14141c;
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
  --spark: #f5c0c0;

  /* type */
  --font-display: "PP Formula SemiExtended";
  --font-serif: "PP Editorial New";
  --font-text: "Cinetype";
  --font-mono: "Cinetype Mono";

  --fs-h1-sans: 74px;   --lh-h1-sans: 1.2;
  --fs-h1-serif: 96px;  --lh-h1-serif: 0.75;
  --fs-body: 14px;      --lh-body: 1.57;
  --fs-label: 12px;
  --track-display: -0.025em;

  /* shape */
  --radius-btn: 2px;
  --radius-card: 4px;
  --radius-window: 6px;
  --shadow-window: 0 12px 32px -8px rgba(30, 25, 45, 0.12);
}
```

---

## 11. Not captured

- **Mobile and tablet layouts.** The live pass was desktop only; how the hero, the
  overlapping product windows, the alternating feature rows and the hover-dependent
  details recompose at small widths is unknown.
- Exact animation durations and easing curves (behaviour was watched, not timed).
- Keyboard focus styles.
- Measured colour values for ink and rules beyond the computed heading ink.
- Pages other than the homepage, and the destinations of the menus and links.
