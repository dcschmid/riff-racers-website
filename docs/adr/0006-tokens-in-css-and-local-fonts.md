# ADR 0006: Tokens as hand-written CSS, verified by tests; local fonts via the Fonts API

- Status: accepted (work package A02, 2026-11-29). The typefaces named below were replaced by Lato (ADR 0007); the approach stands.

## Decision

- **Token source is `src/styles/tokens.css`** (primitives, then semantic tokens, with a separate
  world layer), not a DTCG JSON file with a generator. The skillset's design-system guidance prefers
  DTCG sources when a project needs a token pipeline. This is a single static site with one
  consumer (its own CSS), so a generator would add a build step and generated files for no second
  consumer. Reversible: `src/lib/tokens.ts` already parses the values; a DTCG export can be added
  if a game or tooling consumer appears.
- **Tokens are tested, not trusted.** `tests/tokens.test.ts` parses the real CSS and checks WCAG
  contrast for every theme and world, the world property allow-list, semantic-only use in
  components, and the allowed breakpoints. The style guide computes its numbers from the same CSS.
- **Single dark theme** (ADR 0007). The first pass used `light-dark()`; it was removed with the light theme.
- **World accents are re-declared on `[data-world]`.** Custom properties resolve `var()` where they
  are declared, so the accent trio is declared on both `:root` and `[data-world]`; otherwise a world
  on a descendant would never take effect.
- **Fonts:** Astro Fonts API with the `local` provider and committed, unmodified OFL files
  (provenance in `src/assets/fonts/README.md`). The API preloads and generates metric-matched
  fallbacks. No third-party font host.
- **Style guide gating:** `/styleguide/` is emitted only in dev or with `PUBLIC_STYLEGUIDE=true`
  (rest route whose `getStaticPaths` returns nothing otherwise), always `noindex`, and
  `pnpm run check:dist` fails a production build that contains it.
- **Browser tests:** Playwright (Firefox) and `@axe-core/playwright`, served by a tiny static
  server rather than `astro preview`, which daemonises itself in agent environments.
