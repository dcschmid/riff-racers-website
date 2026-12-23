# Release runbook: hosting, deploy, verification, rollback and handoff

The move to the new address `riffcharged-racing.brimframe.de` has its own runbook: [domain-migration.md](domain-migration.md).

For `https://riffcharged-racing.brimframe.de/` (until 2026-12-23 `https://riff-racers.brimframe.de/`, which the measurements
below name). State on 2026-11-29: **live in the approved pre-launch state** (open to search
engines, no download offered, the Alpha is in progress). The Alpha release itself is a different public state with
its own gate (below).

## What hosts the site (read-only facts)

Checked from outside on 2026-11-29; nothing was changed and no credentials were used. The Render dashboard was not
available to the agent, so settings that are not visible from outside are marked **not verified**.

| Topic          | What was found                                                                                                                                                                                                                                                                                 |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Provider       | Render static site (`rndr-id` response header; `server: cloudflare` in front, Render's edge). BrimFrame (`brimframe.de`) is the same setup and resolves to the same address.                                                                                                                   |
| DNS            | `riff-racers.brimframe.de` has an `A` record to `216.24.57.1` (no `AAAA`, no `CNAME` seen); `brimframe.de` resolves to the same `A`. The zone and its provider were not looked at.                                                                                                             |
| HTTPS          | Certificate for `riff-racers.brimframe.de`, issuer Google Trust Services (WE1), valid 2026-11-29 to 2027-02-27 (renewed by the platform: **not verified**). `http://` answers 301 to `https://`. HSTS: `max-age=31536000`, this host only.                                                     |
| Build          | `render.yaml` (Blueprint): install with the lockfile, `astro build`, then the dist gate (`check:dist`), publish `dist/`. The live service applies it: headers, cache rules, the Fathom variable and the banner match (decision 59).                                                            |
| Redirects      | None on this site. The old addresses of the eleven devlog posts redirect from `brimframe.de` (301, with and without a trailing slash); the rules live in the BrimFrame repository's `render.yaml`.                                                                                             |
| Cache          | HTML: `public, max-age=0, s-maxage=300` (the edge may hold a page for five minutes after a deploy). Hashed files under `/_astro/`: `public, max-age=31536000, immutable`.                                                                                                                      |
| CI             | **None.** The GitHub Actions workflow was removed on the owner's instruction (2026-11-29). The gates run where someone runs them: `pnpm run verify` and the browser lanes locally, and the dist gate inside Render's build.                                                                    |
| Deploy trigger | `autoDeployTrigger: commit`: Render deploys `main` on every push, with no check in between (with `checksPass` and no check on the commit, Render deploys nothing). **Every push to `main` is a production deployment.** There is no staging site and no preview (`previews: generation: off`). |
| Rollback       | Render Dashboard, the service's Deploys page (below). Not exercised: see "Rollback".                                                                                                                                                                                                           |
| Analytics      | Fathom site `IAROVUNW`, loaded only after "Accept analytics"; allowed domains restricted to this host (owner, 2026-11-29).                                                                                                                                                                     |

## Deploy

1. **Prepare on a branch or locally.** `pnpm install --frozen-lockfile`, then `pnpm run verify` (check, lint, format,
   unit tests, build, dist gate, production-variant gate). Fix everything before going on.
2. **Browsers.** `pnpm run test:e2e` (Firefox and the consent flow). Before a release also `pnpm run test:e2e:matrix`
   (adds Chromium). WebKit cannot run on this machine and has no other place to run (decision 62).
3. **Release gate commands** against the live network: `pnpm run links:check`, `pnpm run devlog:check`,
   `pnpm run security:scan`.
4. **Push to `main`.** This is the authorization step: it needs the owner's explicit go for each release. There is no CI
   between the push and the deployment: Render builds at once, and the dist gate inside its build is the only automatic check.
   If the build or the dist gate fails in Render's build, the previous version stays live
   (this happened on 2026-11-29 and 2026-11-30 and the live site was untouched). The second failure was a stale content
   cache: Render keeps `node_modules`, and with it Astro's content store, so a new schema field was missing on unchanged
   entries. `pnpm run build` now deletes the store first (`scripts/clear-content-store.mjs`).
5. **Verify the live site.** `pnpm run smoke https://riffcharged-racing.brimframe.de --production` (see below). A deploy
   is finished when it prints `0 problem(s)`; the edge cache can show the old HTML for up to five minutes, so
   repeat after a few minutes rather than trusting one run.
6. **Check by hand what a script must not do:** open a page, accept analytics once and read the browser console (no
   policy violation); see the pageview arrive in Fathom.

## Staged verification

| Stage      | Where             | What                                                                                                    | Command                                        |
| ---------- | ----------------- | ------------------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| Build      | any machine       | types, lint, unit tests, build, the dist gate on both variants                                          | `pnpm run verify`                              |
| Browsers   | local build       | the whole suite: routes, 404, menu, keyboard, media, press downloads, no-JS, axe, WCAG, policy, consent | `pnpm run test:e2e` / `test:e2e:matrix`        |
| Network    | local             | outside links, studio feed, secrets and vulnerabilities                                                 | `links:check`, `devlog:check`, `security:scan` |
| Live smoke | the deployed site | every sitemap page, 404, robots, headers against `render.yaml`, HTTPS redirect, old devlog redirects    | `pnpm run smoke <url> [--production]`          |
| Manual     | the deployed site | accept analytics once; screen reader pass (not done); look at the home page                             | by hand                                        |

The smoke test only reads. It gives no consent, submits nothing and changes nothing. Against a copy that is not the
production site, leave out `--production`: the redirect check is then skipped, and the header check only runs over HTTPS.

## Rollback

Choose by what is wrong. Decide quickly, write down what you did.

1. **A bad page or wrong text, a code bug:** revert the commit and push. `git revert <commit>` (never rewrite
   history), push to `main`; Render builds and deploys the revert. Time: one build, a few minutes.
2. **The live site is broken and a fix needs longer:** Render Dashboard, the service, **Deploys**, pick the last good
   successful deploy, **Rollback**, confirm **Rollback to this deploy**. Render reuses that deploy's build, so it is
   fast. Per Render's documentation (`render.com/docs/rollbacks`, read 2026-11-29, **not tried on this service**):
   - a rollback from the dashboard **turns automatic deploys off**; after the fix is on `main`, turn them on again in
     the service's Settings, or the next push will not deploy;
   - Render keeps only a limited number of recent builds, so very old deploys cannot be restored;
   - a rollback does **not** restore static site headers, redirects/rewrites or custom domains: they stay as they are
     now. A change to `render.yaml` that broke headers is therefore fixed by reverting the file (option 1), not by a
     rollback.
3. **The domain does not resolve or HTTPS fails:** the DNS record or the certificate, not the site. Check the record
   (`dig riff-racers.brimframe.de A`) against `216.24.57.1`, then the domain's state in the Render service. The
   owner changes DNS; the agent never does.
4. **A leaked secret or a wrong legal text:** take the page out first (revert and push), then deal with the cause.
   Rotating a secret is the owner's step at the provider.
5. **Search engines must forget the site:** set `SITE.indexable` to `false` in `src/config/site.ts` (every page then
   carries `noindex`, the sitemap empties), deploy, and remove the URLs in Search Console (owner). This is slow and
   not instant; it is a last resort.

After any rollback: run the smoke test, then write the cause and the fix into `docs/open-decisions.md`.

## Release checklist

Two public states are different decisions. A tick means checked, with the evidence in the A12 report.

**Pre-launch state (live now: no download, Alpha in progress)**

- [x] Owner authorization to open the site and to deploy (2026-11-29, decisions 27, 59, 60).
- [x] HTTPS and DNS correct; redirects (HTTP to HTTPS, old devlog addresses); headers and cache rules match the blueprint.
- [x] Sitemap lists exactly the public pages; `robots.txt` blocks nothing; only the 404 page is `noindex`.
- [x] Every status field is honest: the Alpha is "in progress, not released", Beta and the demo are planned, the download
      page says that no build can be downloaded, no release date is published.
- [x] Real media only, each image approved by the owner; the owner confirmed the privacy amendment and the image
      rights (53, 55). These are the owner's confirmations, not a separate legal review.
- [x] The itch.io link answers (`links:check`); nothing claims the game can be played.
- [ ] A screen reader pass (decision 56): no valid evidence exists.
- [ ] Accept analytics once on the live site and read the console (owner).

**Alpha release state (a downloadable build is announced)**

- [ ] The Sprint 4 build exists and the owner approved it. **Not met: no release is available.**
- [ ] A release record with version, build id and date (`src/content/releases`), a verified itch.io download link,
      `availability: available`, and the roadmap step set to done; the changelog entry for that release.
- [ ] The download page, `/game/`, FAQ and press kit say what is true for that build; the dist gate and the content rules
      pass with the release in place.
- [ ] The privacy policy and the imprint cover anything new (a build download, a store); the owner confirms.
- [ ] The smoke test after the deploy, and a fresh look at the itch.io page.

## Handoff

- **Owner:** the Render account (service, domain, deploys, rollback), the DNS zone, the Fathom account, Search Console,
  the BrimFrame repository (the old devlog redirects, the privacy policy), and every decision marked open in
  `docs/open-decisions.md`.
- **In this repository:** all content in `src/content` with its sources (`docs/source-register.md`), the gates
  (`docs/quality-gates.md`), the content recipes (`docs/content.md`), the routes (`docs/routes.md`), this runbook.
- **Commands to know:** `verify`, `test:e2e`, `smoke`, `links:check`, `devlog:check`, `security:scan`,
  `perf:lighthouse`, `content:register`.
- **Accounts and secrets:** none in the repository. The only configuration value in the blueprint is Fathom's public
  site id.
