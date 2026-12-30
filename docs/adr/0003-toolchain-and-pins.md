# ADR 0003: Toolchain, package manager and version pins

- Status: accepted (work package A01, 2026-11-29). **The package manager part (npm) is superseded by ADR 0009 (pnpm).** The Node line, the pins and the TypeScript 6 decision stand.

## Decision

- Package manager: **npm**, with `package-lock.json` committed. CI and the documented setup use
  `npm ci`. `.npmrc` sets `save-exact`, `engine-strict` and `min-release-age=7`.
- Runtime: **Node.js >= 22.23.4**, even-numbered majors only (Astro's documented requirement,
  checked 2026-11-29). `.nvmrc` selects the 22 line.
- Direct dependencies are pinned to exact versions, resolved from the npm registry on 2026-11-29.
  See `docs/development.md` for the table.
- **TypeScript is pinned to 6.0.3, not the registry's latest 7.0.2.** `@astrojs/check@0.9.12`
  declares `typescript ^5 || ^6` and `typescript-eslint` declares `<6.1.0` (still true for 8.79.0, checked 2026-12-30). Moving to 7
  needs both tools to publish support first.
- Lint: ESLint 10 flat config with `typescript-eslint` and `eslint-plugin-astro`. Format: Prettier
  with `prettier-plugin-astro`. Tests: Vitest for pure TypeScript logic.

## Not added yet (deliberately)

Playwright (browser tests, Firefox first), axe, `@astrojs/sitemap`, MDX, any UI framework,
Tailwind. Each arrives with the work package that needs it.

## Caveat

`min-release-age` is only honoured by npm >= 11.10; Node 22 ships npm 10.x, which does not
recognise the key (verified on npm 10.9.9: `npm config get min-release-age` returns `undefined`, and
`npm ci` printed no warning). The lockfile plus
`npm ci` is the effective control until the project moves to npm 11.
