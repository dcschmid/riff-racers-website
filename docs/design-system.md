# Design system

Direction: **Tempo Grid**, aligned to the existing brand (ADR 0005, ADR 0007, `docs/brand-audit.md`).
Source of truth: `src/styles/tokens.css`, `worlds.css`, `base.css`, and `src/components/ui/`. The live
reference is the internal style guide: run `pnpm dev` and open `/styleguide/`. It is not part of
production builds (see "Style guide gating").

## Principles

1. The core identity is genre-neutral. A world adds an accent; it never restyles the site.
2. The brand comes from its sources: the logo, the game's Core tokens, the itch.io page. Nothing is
   invented where a source exists, and logo and key art are used unchanged.
3. Components use semantic tokens only. A primitive or raw hex in a component fails a test.
4. Meaning is never carried by colour alone (underlined links, status shapes, hatched disabled).
5. One focus ring for everything: 3px solid amber, 3px offset.
6. Authentic assets only. If there is no approved capture, there is no image.
7. Dark only, like the game UI and the itch.io page.

## Tokens

Three tiers: **primitives** (`--p-*`), **semantic** (`--color-*`), **world** (`--world-*`).

| Group      | Tokens                                                                                                                                   | Notes                                                                       |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Surfaces   | `--color-bg` `#0B0B12` (page), `-surface` `#17141F` (the column), `-raised` `#2E2B36`                                                    | From the itch.io theme.                                                     |
| Text       | `--color-text` `#F2F2F5`, `-text-muted` `#B3B1BD`                                                                                        |                                                                             |
| Lines      | `--color-border` `#3A344A` (decorative), `-border-strong` `#8A849C` (control boundaries, 3:1)                                            |                                                                             |
| Accent     | `--color-accent`, `-on-accent`, `-accent-text`                                                                                           | Core = game action cyan `#5DE4FF`. The only tokens a world may change.      |
| Focus      | `--color-focus` `#FFD166` (the game's focus amber), `--focus-width`, `--focus-offset`                                                    | 3px, 3px.                                                                   |
| Status     | `--color-status-ok`, `-info`, `-stop`                                                                                                    | Markers only; label text stays `--color-text`.                              |
| Roadmap    | `--color-roadmap-planned`, `-todo`, `-in-development`, `-testing`, `-release-ready`, `-released`, `-on-hold`, `-postponed`, `-cancelled` | Status markers of `ReleaseStatus` only, 3:1 on every surface (tokens test). |
| Brand trio | `--color-brand-cyan`, `-pink`, `-orange`                                                                                                 | From the game's brand tokens. Decorative (waveform); never meaning.         |
| Type       | `--font-display-stack`, `--font-body-stack`, `--step--1` to `--step-4`, `--leading-*`, `--measure`                                       | Lato, fluid `clamp()` scale.                                                |
| Spacing    | `--space-1` to `--space-9`                                                                                                               | 4px base: 4, 8, 12, 16, 24, 32, 48, 64, 96.                                 |
| Layout     | `--layout-max` 64rem, `--layout-gutter`, `--layout-rail` 9rem                                                                            |                                                                             |
| Shape      | `--radius-control` 0.125rem, `--border-width` 2px, `--edge-width` 4px, `--target-min` 2.75rem, `--shadow-lift`                           | The 4px edge mirrors the game's accent edge.                                |
| Motion     | `--motion-fast` 120ms, `--motion-base` 200ms, `--motion-slow` 1600ms, `--ease-out`                                                       | All durations become 0ms under `prefers-reduced-motion`.                    |

Surfaces: the page (`bg`) is the darkest layer; content sits in a `surface` column; `raised` is for
chips and anything lifted above the column. No shadows are used for elevation.

### Breakpoints

Only two: **40rem** (label rail appears) and **64rem** (copy beside media). They cannot be custom
properties, so they are literals, and `tests/tokens.test.ts` rejects any other `@media` or
`@container` width. Components use container queries where they can (FeatureBlock).

## Typography

Lato only, as in the game UI and on itch.io. 900 italic uppercase for display and button labels, 700
for emphasis and the lead, 400 for text. Labels are small uppercase with +0.14em tracking.

| Step        | Role         | Size (min to max)     |
| ----------- | ------------ | --------------------- |
| `--step-4`  | display (h1) | 2.75rem to 4.75rem    |
| `--step-3`  | xl           | 2.25rem to 3.25rem    |
| `--step-2`  | lg (h2)      | 1.625rem to 2.25rem   |
| `--step-1`  | md, lead     | 1.25rem to 1.5rem     |
| `--step-0`  | body         | 1rem to 1.125rem      |
| `--step--1` | label        | 0.875rem to 0.9375rem |

Sizes use `rem`, so user text scaling and zoom are respected.

## Contrast (WCAG 2.2 AA)

Measured by `tests/tokens.test.ts` from the shipped CSS: every text, boundary, focus and marker rule
on page, surface and raised, and the accent rules again inside every world. Selected results:

| Pair                                 | Ratio         | Needs |
| ------------------------------------ | ------------- | ----- |
| Text on page / on raised             | 17.55 / 12.41 | 4.5   |
| Muted text on raised                 | 6.56          | 4.5   |
| Accent (cyan) text on page           | 13.08         | 4.5   |
| Page-coloured text on the cyan fill  | 13.08         | 4.5   |
| Control border on raised             | 3.87          | 3     |
| Focus ring on raised                 | 9.61          | 3     |
| Metal accent text on page / surface  | 5.44 / 5.04   | 4.5   |
| Page-coloured text on the Metal fill | 5.44          | 4.5   |

The full table is in the style guide. The itch.io page's own white-on-coral buttons are 3.05:1, so
that pairing is not reused: the coral fill carries ink text.

## Components (`src/components/ui/`)

| Component                                                                             | Purpose                              | Notes                                                                                                                                                                                                                                                              |
| ------------------------------------------------------------------------------------- | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Heading`                                                                             | h1 to h6                             | `level` (outline) and `size` (rank) are separate.                                                                                                                                                                                                                  |
| `Button`                                                                              | link or button                       | `primary` (cyan fill, lifts on hover) and `secondary` (inverts). `disabled` only on real buttons; unavailable destinations use `StatusLabel`. Min 44px target.                                                                                                     |
| `StatusLabel`                                                                         | how firm a fact is                   | Reuses `FactStatus`. Text plus marker shape (circle, diamond, triangle).                                                                                                                                                                                           |
| `ReleaseStatus`                                                                       | development status of a roadmap item | `components/roadmap/`. Nine statuses (`STATUS_META` in `lib/content/roadmap.ts`): label plus a distinct mask-drawn shape per status.                                                                                                                               |
| `ReleaseOverview`, `RoadmapScope`, `RoadmapTimeline`, `RoadmapPhase`, `RoadmapSprint` | the roadmap                          | `components/roadmap/`. Phases use native `<details>`; the expand/collapse script is an enhancement. `ReleaseOverview variant="compact"` is the start page's development overview. Repeated blocks use block-prefixed global styles to stay within the HTML budget. |
| `PostList`                                                                            | devlog posts as rows                 | `components/post/`. Lead image, date, title, teaser. The devlog page shows all posts, the start page the newest three.                                                                                                                                             |
| `WaveRule`                                                                            | signature divider                    | Decorative waveform in the brand trio; `animated` pulses the bars and stops under reduced motion.                                                                                                                                                                  |
| `MediaFrame`                                                                          | approved media                       | Needs a real `alt` on the slotted image; `credit` records provenance; `placeholder` makes a missing asset visible (never for public pages).                                                                                                                        |
| `FeatureBlock`                                                                        | a "bar" of the page                  | Label rail plus content, optional media slot, optional `world`. Not a card.                                                                                                                                                                                        |

Links are plain `<a>`: always underlined with an accent-coloured underline, thicker on hover.
Forms are not built; nothing collects input yet.

## States

Verified in a real browser (`tests/e2e/states.spec.ts`):

| State              | Primary button                                            | Secondary button          | Link                     |
| ------------------ | --------------------------------------------------------- | ------------------------- | ------------------------ |
| Rest               | cyan fill, light border                                   | transparent, light border | underlined               |
| Hover              | lifts 2px with hard shadow                                | inverts                   | underline thickens       |
| Active             | returns to rest position, no shadow                       | inverted and pressed 2px  | underline in text colour |
| Focus-visible      | 3px amber ring, 3px offset                                | same                      | same                     |
| Disabled (buttons) | hatched, dashed border, muted text, inert, skipped by Tab | same                      | n/a                      |

## Worlds

A world is a block of CSS in `src/styles/worlds.css`:

```css
[data-world='example'] {
  --world-accent: #aabbcc; /* fill */
  --world-on-accent: #0b0b12; /* text on the fill, >= 4.5:1 */
  --world-accent-text: #aabbcc; /* accent as text/line on bg and surface, >= 4.5:1 */
  --world-texture: none; /* optional background-image */
}
```

Apply it with `data-world="example"` on a block (for example `<FeatureBlock world="example">`), never
on `<html>` or `<body>`. Tests fail if a world sets anything outside this contract, omits a required
property, or lacks contrast. Adding a world therefore needs no change to the core;
`worlds.fixture.css` (style guide only) proves this with a non-planned test world.

**Metal World** uses the game's own Metal accent `#FF380B`. Its secondary `#FF7A14`, background
`#1B1D37` and any textures are not used until needed or approved. Coral and ember are close in hue
(358 versus 11 degrees), so a world block is told apart mainly by its structure (4px accent edge, coloured
rail label), not by colour alone (ADR 0007).

## Atmosphere and motion (A-design pass, 2026-11-30)

Decorative layer on top of the core, built only from semantic tokens (no new palette, no new assets).
Defined in `src/styles/base.css`; none of it carries meaning or touches measured contrast pairs, because text
still sits on `surface` and `raised`.

| Element        | What it is                                                                                                                                                                                       |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Night track    | `body` background: pink, cyan and orange glows at the edges plus faint speed lines (`--glow-*`, `--speed-lines`). Fixed, behind the column.                                                      |
| Column rim     | Soft pink/cyan glow where the column meets the page.                                                                                                                                             |
| Trio line      | `--trio-line`: the brand trio as a 2px line under the header and as the start of each bar line (`FeatureBlock`).                                                                                 |
| Speed mark     | `.speed-mark` and the `FeatureBlock` rail marker: three slanted bars, the logo's speed motif.                                                                                                    |
| Kerb edge      | `--kerb`: slanted accent segments on world blocks and the track gallery bars. Resolves the world's own accent.                                                                                   |
| Portrait plate | Driver portraits stand on a night plate with a glow and edge in pink, cyan or orange (cycling by position).                                                                                      |
| Motion         | Hero waveform pulses; sections ease in via CSS scroll-driven animation (`animation-timeline: view()`, progressive); buttons get a light sweep on hover. All stop under `prefers-reduced-motion`. |

## Site shell (A03)

| Part                     | Behaviour                                                                                                                                                                                          |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Skip link                | First focusable element; jumps to `main`.                                                                                                                                                          |
| Header                   | Sticky, `--header-h` 3.5rem. Logo (home link), primary navigation, status-aware action.                                                                                                            |
| Navigation, 64rem and up | Inline links; the current page has a 4px accent edge under it, hover a grey edge.                                                                                                                  |
| Navigation, below 64rem  | A "Menu" button opens a native popover panel under the header: links, an "Elsewhere" group (BrimFrame Studio) and the action. Escape or a click outside closes it and returns focus to the button. |
| Active state             | `aria-current="page"` on the current link; `aria-current="true"` on the section link of a detail page. At most one item is active; the footer never marks one.                                     |
| Action                   | "Alpha status" until `RELEASE.alphaAvailable` is true, then "Play Alpha"; always links to `/download/`.                                                                                            |
| Footer                   | Groups: Explore, Follow, Studio, Legal. External links carry a visually hidden "(external site)". With analytics configured it also has a "Cookie settings" button.                                |
| Consent banner           | Only when a Fathom site ID is set. In normal document flow under the header (never an overlay); "Reject analytics" and "Accept analytics" are identical secondary buttons.                         |
| Breadcrumbs              | Detail pages only, as an ordered list; the last item is plain text with `aria-current="page"`.                                                                                                     |
| Content width            | One column up to 64rem; copy and media sit side by side from 64rem.                                                                                                                                |

Verified widths: 320, 375, 768, 1024 and 1440 CSS pixels (no horizontal overflow, readable type,
44px targets). See `docs/adr/0008-site-shell-and-navigation.md` and `docs/routes.md`.

## Assets and provenance

See `docs/brand-audit.md` (sources, hashes, licence notes) and `src/assets/fonts/README.md`. The logo,
key-art banner and the captures (one per track, plus the Cathedral Circuit race interface) are approved by the owner for public use on this site (2026-11-29).

## Style guide gating

`/styleguide/` is built only in `astro dev` or with `PUBLIC_STYLEGUIDE=true`. It is always `noindex`,
never linked, and `pnpm run check:dist` fails any production build that contains it. To view a
production-like copy:

```bash
PUBLIC_STYLEGUIDE=true ASTRO_OUT_DIR=dist-e2e pnpm run build
node tests/e2e/serve.mjs dist-e2e 4322   # then open http://127.0.0.1:4322/styleguide/
```

## Visual QA baseline

Captures live in `docs/design/screenshots/`, regenerated with `pnpm run test:capture`:
`home-{mobile,tablet,desktop}.png` (390, 768, 1280 px), `styleguide-{mobile,tablet,desktop}.jpg`,
`states-*.png`, and `direction-*.png` (historical first-pass layouts, see ADR 0007). These are
human-reviewed references, not pixel-diff baselines, because font rendering differs per OS.

## Adding to the system

Add a token only for three or more uses or a real semantic gap. Add a component only when a page
needs it. Run `pnpm run verify` and `pnpm run test:e2e`; update this file and the style guide.
