# faheem-malik

Personal portfolio site — a personal and professional digital home, not a
freelance sales site, résumé clone, or SaaS landing page.

## Stack

-   Next.js 16 (App Router) + React 19
-   TypeScript
-   Tailwind CSS 4
-   Sanity (embedded Studio at `/studio`)
-   Deployment target: Vercel

## Documentation

`CLAUDE.md` is the router. The authoritative specifications live in `docs/`:

| Document | Covers |
| --- | --- |
| [`docs/PRODUCT.md`](docs/PRODUCT.md) | product, content, feature behavior |
| [`docs/DESIGN.md`](docs/DESIGN.md) | visual, interaction, responsive direction |
| [`docs/ENGINEERING.md`](docs/ENGINEERING.md) | coding, architecture, quality, Git rules |
| [`docs/BUILD_PLAN.md`](docs/BUILD_PLAN.md) | implementation order and phases |

These documents are the source of truth. Where older notes or code conflict
with them, the documents win.

## Local development

Requires Node.js and a `.env.local`. Only the Sanity values are needed to run the
site; the rest enable specific features and are safe to omit.

```
# Content (required)
NEXT_PUBLIC_SANITY_PROJECT_ID=
NEXT_PUBLIC_SANITY_DATASET=

# Absolute origin, used for canonical URLs, sharing images and the sitemap.
# Defaults to http://localhost:3000; set this in production.
NEXT_PUBLIC_SITE_URL=

# Contact form delivery, read at request time (a runtime secret on Cloudflare, never
# a build variable). Without both, the form still shows but a submission explains that
# it cannot be sent and points to the email address in the Connection section.
RESEND_API_KEY=
CONTACT_FROM_EMAIL=

# Calendly scheduling link (e.g. https://calendly.com/your-name/intro). Without it,
# every call button, including the one in the header, is hidden.
NEXT_PUBLIC_CALENDLY_URL=

# Development only: log contact submissions instead of sending them.
# Ignored in production builds, including Vercel previews.
# CONTACT_PREVIEW=log
```

Spam protection in code is a honeypot field only. If the form attracts abuse, add a
rate limit for the contact action at the hosting layer (e.g. a Vercel Firewall rule)
rather than in the application.

Messages are sent to the email address in Sanity site settings, and scheduling uses the
Cal.com link stored there — neither is configured through the environment. Never commit
real values; `.env*` is already ignored.

```bash
npm install
npm run dev     # dev server at http://localhost:3000 (Studio at /studio)
npm run build   # production build
npm run start   # serve a production build
npm run lint    # eslint
```

To review pages without a configured Sanity dataset, opt in to the development
fixtures in [`fixtures/`](fixtures/README.md):

```bash
PORTFOLIO_FIXTURES=on npm run dev
```

The content is fictional and the page labels itself as a development preview. The flag
is ignored in production builds, so fixtures can never reach a real visitor, and with
the flag off a Sanity failure surfaces as an error rather than being replaced by
invented content.

## Hosted Studio

The same Studio config (`sanity.config.ts`, schemas in `sanity/schemaTypes`) is embedded
at `/studio` and deployed on Sanity's hosting at https://faheem-portfolio.sanity.studio.
Both, and the website, use the project and dataset from `.env.local`.

```bash
npx sanity login        # once per machine
npm run studio:deploy   # build and deploy the hosted Studio
```

-   Published content is shared immediately through the dataset; the website shows it
    after its revalidation window (about a minute).
-   Studio or schema changes need a new `npm run studio:deploy` after they merge.
-   Website changes follow the normal Git workflow and deploy from `main` (see Release
    Flow in [`docs/ENGINEERING.md`](docs/ENGINEERING.md), which also lists the
    production environment variables). Vercel must use the same
    `NEXT_PUBLIC_SANITY_PROJECT_ID` and `NEXT_PUBLIC_SANITY_DATASET`.

## Branch workflow

-   `main` — release/deployment line
-   `dev` — integration line
-   task branches start from an up-to-date `dev` and use
    `<type>/<short-descriptive-name>`, e.g. `feat/homepage`, `fix/mobile-nav`

Commits follow Conventional Commit style. See
[`docs/ENGINEERING.md`](docs/ENGINEERING.md) for the full Git rules.
