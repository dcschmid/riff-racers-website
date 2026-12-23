# Hosting and analytics plan

Status: **prepared, not live** (owner, 2026-11-29). The site runs exactly like BrimFrame: a static site on Render,
with Fathom Analytics behind an opt-in consent choice. The Render Blueprint (`render.yaml`) and the consent flow
are written and tested. **Nothing is deployed, no Render service exists, no DNS was changed and no Fathom
account was touched.**

Source of the reference setup: the Brimframe repository (read only): `render.yaml`, `README.md`,
`apps/brimframe/src/components/AnalyticsConsent.astro`, `src/config/privacy.ts`.

## Hosting: Render static site

BrimFrame's blueprint is a `runtime: static` web service with the build output as the publish path,
`autoDeployTrigger: checksPass` (this site uses `commit`, see below), `renderSubdomainPolicy: enabled`, and a `buildFilter` limited to the app
and its tooling. Response headers it sets:

| Header                                                  | Value                                                                        |
| ------------------------------------------------------- | ---------------------------------------------------------------------------- |
| `X-Content-Type-Options`                                | `nosniff`                                                                    |
| `Referrer-Policy`                                       | `strict-origin-when-cross-origin`                                            |
| `Permissions-Policy`                                    | `camera=(), microphone=(), geolocation=(), payment=()`                       |
| `X-Frame-Options`                                       | `DENY`                                                                       |
| `Cache-Control` for `/_astro/*`                         | `public, max-age=31536000, immutable`                                        |
| `Cache-Control` for HTML                                | `public, max-age=0, must-revalidate` (needs both `/*.html` and `/**/*.html`) |
| `Cache-Control` for `robots.txt`, favicon, social image | one hour or one day                                                          |

BrimFrame sets no `Content-Security-Policy`. This site goes further (A11): its own headers add
`Cross-Origin-Opener-Policy: same-origin`, and every page carries a Content Security Policy as a `<meta>` element
(Astro's `security.csp`, with a hash for every script and style). The directives, the two outside hosts it allows
(Fathom, only in the analytics build; YouTube's no-cookie player, only on pages with a trailer) and what could not
be verified are in [quality-gates.md](quality-gates.md).

`render.yaml` in this repository follows that blueprint (validated against Render's official schema, 2026-11-29):
service `riff-racers`, static runtime, `npx --yes pnpm@12.14.0 install --frozen-lockfile`, then `run build` and `run check:dist` (the gate fails the build,
so a broken output never deploys), publish `dist/`, `autoDeployTrigger: commit` (this repository has no CI; with `checksPass` and no check, Render deploys nothing), domain
`riff-racers.brimframe.de`, the same header set, and `PUBLIC_FATHOM_SITE_ID`. Node comes from `.nvmrc` (`22`; Render
resolves it to the latest 22.x). Header wildcards follow Render's rules: `/_astro/*` covers everything below it, and
HTML needs both `/*.html` and `/**/*.html`.

Creating the Blueprint in Render, attaching the domain and changing DNS remain owner actions (open decision 27).

The move to `riffcharged-racing.brimframe.de` (rebranding, 2026-12-22; canonical since 2026-12-23): [domain-migration.md](domain-migration.md).

## Analytics: Fathom with opt-in consent

How BrimFrame does it, and therefore what "exactly the same" means:

- The Fathom script is loaded **only after an explicit "Accept analytics"** choice; "Reject analytics" has
  equal prominence. Before acceptance there is no Fathom script, preconnect or pageview request.
- The choice is stored in first-party local storage for **180 days** (no cookie); missing, invalid, expired
  or unavailable storage means analytics stay off. A "Cookie settings" control in the footer reopens the
  choice. Withdrawing sets Fathom's own opt-out flag and reloads the page.
- The script runs with `data-auto="false"` and records one pageview after re-checking consent. It never
  loads in development, and with JavaScript disabled tracking stays off.
- Fathom's site firewall restricts **Allowed domains** so previews and local runs stay out of the statistics.
- The privacy policy already covers Fathom (provider, country, data processing agreement, retention
  links), and the owner decided on 2026-11-29 that BrimFrame's policy applies to this site. That is
  consistent with this plan. A different analytics provider or host would require updating it first.

### Fathom site ID

`IAROVUNW`, supplied by the owner on 2026-11-29 for this site (a separate Fathom site from BrimFrame's, so
statistics stay apart). It is a public identifier that appears in the delivered HTML. It is set as the
`PUBLIC_FATHOM_SITE_ID` build variable in `render.yaml`, not in code, so local builds and previews have **no
banner and no analytics**.

### What is implemented

- `src/lib/analytics-consent.ts`: consent parsing, 180-day expiry, site ID validation (unit tested).
- `src/components/site/AnalyticsConsent.astro`: the banner and the consent script; a "Cookie settings" button
  in the footer (named to match the privacy policy). Rendered only when a valid site ID is configured, never on
  the internal style guide.
- Fathom is requested by the script after "Accept analytics" only. There is no Fathom script tag or preconnect in
  the markup, and nothing loads in development.
- `scripts/check-dist.mjs` fails a build that references Fathom without a banner, loads it from markup, has a
  banner without a settings control or site ID, or contains any other script.
- `tests/e2e/analytics.spec.ts` runs against a second build with a fake ID (`TESTSITE`); every Fathom request is
  stubbed, so no test reaches a real account.

### Before going live (owner)

1. In Fathom, restrict **Allowed domains** for site `IAROVUNW` to `riffcharged-racing.brimframe.de` (the former address only redirects since 2026-12-23), so previews and local
   runs stay out of the statistics (BrimFrame does the same for its site).
2. Create the Render Blueprint and attach the domain; change DNS.
3. After the first deployment, open a page, accept analytics and read the browser console: there must be no
   Content Security Policy violation, and the pageview must arrive in Fathom. If a violation names another Fathom
   host, add it to `withFathom` in `astro.config.mjs` (the host list is unverified, see quality-gates.md).
4. Check the privacy policy wording against this site. It says "BrimFrame" and "Cookie settings in the footer";
   the banner here uses the same control name. The owner decided the policy applies to this site.
