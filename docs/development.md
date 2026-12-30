# Development

## Requirements

- Node.js >= 22.23.4 (even majors only; verified against the Astro install docs, 2026-11-29).
  `nvm use` reads `.nvmrc`.
- pnpm 12.14.0, pinned by `packageManager` in `package.json` (pnpm switches to it automatically). Developed with Node v22.23.5.

## Commands

```bash
pnpm install --frozen-lockfile  # clean install from pnpm-lock.yaml
pnpm dev                 # dev server (http://localhost:4321/)
pnpm run build         # static build into dist/
pnpm run preview       # serve dist/
pnpm run check         # astro check (type check for .astro and .ts)
pnpm run lint          # eslint
pnpm run format        # prettier --write
pnpm run format:check # prettier --check
pnpm run test          # vitest run
pnpm run check:dist    # post-build gate: shell contract, broken links, scripts, fonts, style guide
pnpm run check:prod    # builds the production variant (with the Fathom site ID, as Render does) and runs the gate on it
pnpm run test:e2e      # browser lane (Firefox + axe + state checks); builds into dist-e2e
pnpm run test:capture  # regenerate screenshots in docs/design/screenshots
pnpm run verify        # check + lint + format:check + test + build + check:dist + check:prod (the gate before every push)
pnpm run content:check    # validate content and the source register (fast, no build)
pnpm run content:register # regenerate docs/source-register.md
pnpm run content:stale    # release gate: verified sources checked more than 30 days ago
pnpm run devlog:check     # release gate: the studio's feed against the posts kept here (network)
pnpm run links:check      # release gate: every outside link of the build answers 200 (network)
CHROME_PATH=<chromium> pnpm run perf:lighthouse <url> --runs 3 <paths>   # lab run, see docs/quality-gates.md
```

## Pinned dependencies (verified from the npm registry on 2026-12-30)

| Package                          | Version          | Why                                                      |
| -------------------------------- | ---------------- | -------------------------------------------------------- |
| astro                            | 7.5.4            | framework (runtime dependency)                           |
| @astrojs/check                   | 0.9.12           | `astro check`                                            |
| typescript                       | 6.0.3            | newest 6.x; 7.1.2 is outside tool peer ranges (ADR 0003) |
| eslint / @eslint/js              | 10.17.0 / 10.0.1 | lint                                                     |
| typescript-eslint                | 8.79.0           | TS rules                                                 |
| eslint-plugin-astro              | 3.2.3            | `.astro` rules                                           |
| prettier / prettier-plugin-astro | 3.10.3 / 1.1.2   | formatting                                               |
| vitest                           | 5.1.2            | unit tests                                               |
| @types/node                      | 22.20.8          | Node types for tests (matches Node 22)                   |

`pnpm-workspace.yaml` overrides `css-select` and `css-what` below `svgo` (through Astro), because the versions svgo asks for
have known vulnerabilities. This site does not use svgo. Remove the override when svgo raises its ranges.

Bump versions deliberately: check peer ranges first (`pnpm view <pkg> peerDependencies`).

## Browser tests

One-off setup: `pnpm exec playwright install firefox` (downloads a browser build, not in git). Then
`pnpm run test:e2e`. It builds the site with the style guide into `dist-e2e/` and serves it with
`tests/e2e/serve.mjs`. There is no CI: the browser lanes run on the developer's machine (`pnpm run test:e2e`, `test:e2e:matrix`).

## Environment variables

No secrets and no required variables. Optional build switches are documented in `.env.example`
(`PUBLIC_STYLEGUIDE`, `ASTRO_OUT_DIR`, `PUBLIC_FATHOM_SITE_ID`). Leave the Fathom ID unset locally. `.env.example` documents the rules. Never commit `.env`; never put secrets in
`PUBLIC_*` variables.

## No CI

There is no GitHub Actions workflow (removed on the owner's instruction, 2026-11-29). `render.yaml` is the production
blueprint, and Render's build runs the dist gate (`check:dist`), so a broken output is never deployed. Everything else (types,
lint, format, unit tests, the browser lanes, the audit and secret scans) runs only where someone runs it:
`pnpm run verify` before every push, the browser lanes and the release gate commands before a release (`docs/release.md`).
Because no check exists on GitHub, the service deploys **on every commit** (`autoDeployTrigger: commit`).

## Security checks

Semgrep (`p/default`) and `pnpm audit` were run in A01 and A02 (results in `docs/workpackages/`).
`gitleaks` and `osv-scanner` are not installed locally and were not run.
