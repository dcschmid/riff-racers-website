# Architecture

Status: A01 baseline. Tier 1 layout (small site); grows only when a work package needs it.

## Project type

`Type: game marketing site · Rendering: static · Hosting: static host (undecided) · Astro 7.4.13 · TypeScript 6.0.3 strict`

## Repository boundaries

| Project                   | Location                                                | Relationship                                                        |
| ------------------------- | ------------------------------------------------------- | ------------------------------------------------------------------- |
| This site                 | `riff-racers-website`                                   | Owns everything under this repo.                                    |
| Riff Racers game (Defold) | separate repo                                           | Source of approved assets and facts. Never modified from here.      |
| Brimframe Studio / devlog | `https://brimframe.de/`, `https://brimframe.de/devlog/` | The studio is linked; the Riff Racers posts live here (`/devlog/`). |

Sibling repositories exist next to this one on the author's machine, but their contents were
**not inspected** in A01 (no authorisation was given). See `docs/inventory.md`.

## Layout

```
src/
  config/       site.ts (identity, release phase, verified external links), routes.ts (route registry)
  layouts/      Base.astro: document shell (head metadata, skip link, header, main, footer)
  pages/        routes only; thin. styleguide/ is internal and gated (see design-system.md)
  components/site SiteHeader (popover menu), SiteFooter, Breadcrumbs, AnalyticsConsent (only with a site ID)
  components/ui design-system primitives (Heading, Button, StatusLabel, WaveRule, MediaFrame, FeatureBlock)
  content/      YAML (drivers: Markdown) content: sources, copy, worlds, tracks, drivers, karts, features, releases, roadmap, media, faqs
  assets/       fonts/ (Lato, OFL), brand/ (logo, banner), media/ (captures); all with provenance in docs/brand-audit.md
  styles/       tokens.css, worlds.css, base.css, global.css (+ worlds.fixture.css, style guide only)
  content.config.ts  Astro collections (schemas shared with tests)
  lib/content/  schemas, rules, rich-text tokens, release sentences, public-page derivation, register (see docs/content.md)
  lib/          pure helpers: tokens.ts (contrast), navigation.ts (active state, breadcrumbs, action), meta.ts, analytics-consent.ts
public/         files served as-is (currently none)
scripts/        check-dist.mjs: post-build gate
tests/          Vitest unit tests; e2e/ holds Playwright (Firefox) + axe specs
docs/           documentation, ADRs, design references, work package reports
```

## Rules

- Pages are thin: compose layout and components, read from `src/config` or content collections.
- Site facts (URL, release phase, links) live in `src/config/site.ts` only. No literals elsewhere.
- Design tokens are CSS custom properties in `src/styles` (ADR 0006). Components use semantic
  tokens only; a world changes only the accent. See `docs/design-system.md`.
- A `client:*` directive or `<script>` needs a written reason in the PR.
- English only (ADR 0002). Public content must be verified (ADR 0004).

## Hosting strategy

Static files from `dist/`, hosted on a **Render static site**, like BrimFrame (owner decision, 2026-11-29).
Response headers come from the Render blueprint, not from Astro; the plan, the header set and the Fathom
analytics approach are in `docs/hosting-and-analytics.md`. Nothing is deployed yet.

Static files from `dist/`. Any static host works; the choice is open (`docs/open-decisions.md`).
Because a static build cannot set response headers, security headers come from the host config or
Astro's built-in CSP (`security.csp`, available since Astro 6.0 per the skillset version table;
not yet enabled, to be verified against the docs when enabled).
