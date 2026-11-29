# ADR 0010: Typed, validated content with release state kept apart from copy

- Status: accepted (work package A04, 2026-11-29)

## Context

Until A04 the site's facts were written into pages and `site.ts`: milestone blurbs, FAQ answers, the track list, and
a hand-set `alphaAvailable` flag. Nothing tied a sentence to a source, and "There is no downloadable build" would
have stayed on the page after a build existed. A04 asks for a content foundation that makes the site unable to
claim more than is true.

## Decision

- **Astro content collections over YAML files** (`src/content/<collection>/*.yaml`, Zod 4 via `astro/zod`, glob
  loader). Eleven collections: sources, copy, worlds, tracks, drivers, karts, features, releases, roadmap, media, faqs.
  YAML because editors need comments and multi-line text; the `yaml` package is a pinned dev dependency (it was
  already in the lockfile) for tests and scripts.
  **Drivers are Markdown** (front matter for the fields, body for the text, `src/lib/content/markdown.ts`): long text
  is easier to write there. The body is merged into the entry as `summary`, so schemas and rules are unchanged, and it
  is plain paragraphs only: Markdown syntax is rejected (`markdown-syntax`) because pages do not render it. Other
  collections stay YAML.
- **Schemas and rules are pure TypeScript** (`src/lib/content/schemas.ts`, `rules.ts`) so that the build, Vitest,
  Playwright and scripts share one definition. Schemas are strict. References are plain ids checked by the rules
  (Astro's `reference()` was not used: its object form would differ between the build and the tests).
- **Cross-entry rules run on every build** (`src/lib/content/index.ts` loads everything, validates, and throws),
  so invalid content cannot be rendered. The same rules run in `pnpm run test`.
- **Two YAML loaders, one meaning.** Astro's loader turns an unquoted `2026-11-29` into a `Date`; the `yaml`
  package keeps a string. The date schema accepts both and normalises, and a test pins it.
- **Release state is a record, not wording.** `releases` carries state (draft, upcoming, available, archived),
  version, build id, a date that needs a source, platforms with verified links, and evidence. `isAlphaAvailable()`
  is derived from it and replaces the old flag. Availability sentences are generated (`{{release:alpha}}`), and hand-written
  "not yet" or "play now" fail validation.
- **"Unconfirmed" is bound to the register.** Text that says Steam, a browser version or dates are unconfirmed must
  list the matching blocked source in `blockedBy`. Changing that source's status makes every such text fail, so stale
  negatives get rewritten.
- **Features keep stage and availability apart:** planned, in-development or built is development progress; "in a public
  build" additionally needs an available release.
- **Published means sourced.** Every published entry needs at least one verified source; planned and blocked sources
  cannot back public content. Entries cannot depend on drafts. Images need the owner's approval record, and the
  tests fail on any shipped image that has no media entry.
- **Fixtures live in `tests/` only.** The rules reject fixture ids and text inside `src/content`.
- **Content routes.** `/worlds/[world]/` is one registry entry that generates a page per published world. Pages,
  breadcrumbs and active state follow the content; `listPublicPages()` is the single source for tests and for a future
  sitemap or feed.
- **Not built:** drivers, karts and features have schemas but no entries and no pages (nothing is approved). No sitemap
  or feed yet. No translations: the structure is locale-neutral, nothing is localised.

## Consequences

- Facts change by editing YAML and running `pnpm run content:check`; components hold no facts.
- A new kind of page (drivers, tracks, media, changelog) still needs a route and a page, built on the content API.
- The register is a snapshot. `pnpm run content:stale` is the release-gate reminder to re-verify.
- The home page title now comes from the registry ("A fast arcade racing game | Riff Racers") instead of a hard-coded string.
