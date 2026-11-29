# Quality gates: search, speed, accessibility, security and privacy

What is checked before this site is opened to the public, by which command, and what is still a person's job.
**Nothing here is a certification.** A passing automated check is evidence, not conformance; the manual items
and the legal items stay open until the owner or a qualified reviewer closes them (see "Release gate").

## Commands

| What                                    | Command                                                                                          | Touches the network          |
| --------------------------------------- | ------------------------------------------------------------------------------------------------ | ---------------------------- |
| Everything the build must satisfy       | `pnpm run verify` (check, lint, format, unit tests, build, dist gate)                            | no                           |
| Browser tests (Firefox, axe, WCAG, CSP) | `pnpm run test:e2e`                                                                              | no                           |
| The dist gate alone                     | `pnpm run check:dist [dir]`                                                                      | no                           |
| Secrets and known vulnerabilities       | `pnpm run security:scan` (gitleaks, osv-scanner, trivy)                                          | trivy downloads its database |
| External links of the built site        | `pnpm run links:check [dir]`                                                                     | yes                          |
| The studio feed against the posts       | `pnpm run devlog:check`                                                                          | yes                          |
| Lighthouse (lab)                        | `CHROME_PATH=<chromium> pnpm run perf:lighthouse -- <url> --runs 3 --preset mobile <paths...>`   | local server only            |
| Accessibility audit with axe + keyboard | the `accessibility` skill: `a11y audit --config <routes.json> --level aa`, `a11y keyboard --url` | local server only            |

`links:check`, `devlog:check` and the Lighthouse run are release-gate commands: the build never depends on the
network or on a browser.

## Search and indexing

- **Pre-release, every page is `noindex`** (`SITE.indexable` is false in `src/config/site.ts`). The sitemap is empty
  and says why. `robots.txt` allows crawling on purpose: a crawler can only obey `noindex` if it may fetch the
  page, and a `Disallow` would leave bare URLs in the index. Flipping `SITE.indexable` is a release-gate decision
  that opens pages, fills the sitemap and adds its line to `robots.txt` in one change.
- **Staging.** `noindex` is a request, not access control. The site has no staging deployment today. If one is
  made (a Render preview or a second service), keep it behind real access control (the host's password
  protection or an access proxy), not only `robots.txt`, and keep the Fathom allowed-domains list to the
  production host so previews stay out of the statistics (owner decision 57).
- **Checked on every page by the dist gate:** one `<title>`; a 50 to 160 character description; title and
  description unique across the site; the canonical address equals the page's own address under the production
  origin; `og:url`, `og:title`, `og:description`, `og:image` and its alt text; `lang="en"`; one `h1`; no canonical on
  the 404 page. Drafts, fixtures and the style guide cannot reach the build (content rules, `check-dist`).
- **Structured data** (`src/lib/structured-data.ts`, JSON-LD) only states facts the records hold: the site
  (`WebSite`), the game as a `VideoGame` by the studio, each devlog post as a `BlogPosting` with its day and lead
  image (a byline only when the post has one), and the breadcrumb trail. **Not stated:** platform, price, offer,
  release date, rating, review, download. The dist gate parses every block, allows only those four types, and
  refuses any address that is not this site or the studio.
- **Redirects.** This site has none. The old addresses of the eleven devlog posts on `brimframe.de` redirect to the
  new pages through the BrimFrame blueprint (BrimFrame repository, one rule per post).

## Speed

### Budgets (enforced by `scripts/check-dist.mjs`)

| Budget                                  | Limit  | Largest today                                                        |
| --------------------------------------- | ------ | -------------------------------------------------------------------- |
| HTML of one page                        | 80 KB  | 61 KB (`/media/`)                                                    |
| Inline script of one page, all together | 6 KB   | under 4 KB                                                           |
| One stylesheet file                     | 20 KB  | 13 KB                                                                |
| One served image (not a press download) | 300 KB | 247 KB                                                               |
| One font file                           | 60 KB  | the three Lato files                                                 |
| JavaScript files                        | none   | none (a file is allowed only for Fathom's banner build, and checked) |

The limits are about 25 % above today's largest value, so a regression fails the build and normal content growth
does not. Raising a limit is a deliberate change in the gate with a reason in the commit.

### Lighthouse

Method: Lighthouse 13.6.0 (pinned in `scripts/lighthouse.mjs`), Chromium 1255 from the Playwright cache, the
**production variant** of the build (with the Fathom site ID, so the consent banner is in the page), served by
`tests/e2e/serve.mjs` on localhost (no compression, no CDN, no HTTP cache headers). **Mobile** is Lighthouse's own
default: Moto G Power, simulated slow 4G, 4x CPU slowdown. **Desktop** is the desktop preset. Median of three runs.
These are lab numbers for how the pages are built; they are not what a visitor on Render will measure, and there
is no field data before launch.

Measured 2026-11-29:

**Mobile**

| Page                                                              | Perf | A11y |  BP | SEO |   FCP |   LCP |  TBT |   CLS | Transfer |
| ----------------------------------------------------------------- | ---: | ---: | --: | --: | ----: | ----: | ---: | ----: | -------: |
| `/`                                                               |   99 |  100 | 100 |  69 | 0.9 s | 2.0 s | 0 ms | 0.000 |  311 KiB |
| `/game/`                                                          |  100 |  100 | 100 |  69 | 0.9 s | 0.9 s | 0 ms | 0.000 |  128 KiB |
| `/worlds/`                                                        |  100 |  100 | 100 |  69 | 0.9 s | 0.9 s | 0 ms | 0.000 |  112 KiB |
| `/worlds/metal-world-1/`                                          |   98 |  100 | 100 |  69 | 0.9 s | 2.5 s | 0 ms | 0.000 |  393 KiB |
| `/worlds/metal-world-1/tracks/thunderforge/`                      |  100 |  100 | 100 |  69 | 0.9 s | 0.9 s | 0 ms | 0.000 |  274 KiB |
| `/drivers/`                                                       |  100 |  100 | 100 |  69 | 0.9 s | 0.9 s | 0 ms | 0.000 |  323 KiB |
| `/drivers/mika-blaze/`                                            |  100 |  100 |  92 |  69 | 0.9 s | 1.6 s | 0 ms | 0.000 |  135 KiB |
| `/media/`                                                         |  100 |  100 | 100 |  69 | 1.1 s | 1.1 s | 0 ms | 0.000 |  354 KiB |
| `/press-kit/`                                                     |  100 |  100 | 100 |  69 | 1.1 s | 1.1 s | 0 ms | 0.000 |  206 KiB |
| `/roadmap/`                                                       |  100 |  100 | 100 |  69 | 0.9 s | 0.9 s | 0 ms | 0.000 |  114 KiB |
| `/faq/`                                                           |  100 |  100 | 100 |  69 | 0.9 s | 0.9 s | 0 ms | 0.000 |  110 KiB |
| `/download/`                                                      |  100 |  100 | 100 |  69 | 0.9 s | 0.9 s | 0 ms | 0.000 |  112 KiB |
| `/devlog/`                                                        |  100 |  100 | 100 |  69 | 0.9 s | 0.9 s | 0 ms | 0.000 |  284 KiB |
| `/devlog/riff-racers-thunderforge/`                               |  100 |  100 | 100 |  69 | 0.9 s | 0.9 s | 0 ms | 0.000 |  265 KiB |
| `/devlog/riff-racers-beyond-the-finish-line-championship-career/` |  100 |  100 | 100 |  69 | 0.9 s | 0.9 s | 0 ms | 0.000 |  282 KiB |

**Desktop**

| Page                                | Perf | A11y |  BP | SEO |   FCP |   LCP |  TBT |   CLS | Transfer |
| ----------------------------------- | ---: | ---: | --: | --: | ----: | ----: | ---: | ----: | -------: |
| `/`                                 |  100 |  100 | 100 |  69 | 0.2 s | 0.5 s | 0 ms | 0.000 |  389 KiB |
| `/game/`                            |  100 |  100 | 100 |  69 | 0.2 s | 0.2 s | 0 ms | 0.000 |  121 KiB |
| `/media/`                           |  100 |  100 | 100 |  69 | 0.3 s | 0.3 s | 0 ms | 0.000 |  478 KiB |
| `/devlog/`                          |  100 |  100 | 100 |  69 | 0.2 s | 0.2 s | 0 ms | 0.000 |  212 KiB |
| `/devlog/riff-racers-thunderforge/` |  100 |  100 | 100 |  69 | 0.2 s | 0.5 s | 0 ms | 0.000 |  251 KiB |

Performance is 98 or more on every page (target 95+ met), Accessibility 100, Best Practices 100 except one driver page (92), Cumulative Layout Shift 0.000 everywhere. LCP is under 2.5 s on every mobile page; the highest are `/worlds/metal-world-1/` at 2.5 s (the limit) and `/` at 2.0 s. SEO is 69 everywhere, see below.

Findings and what was done:

- **Console error on every page** (Best Practices was 96, now 100): the browser asked for `/favicon.ico` and got a 404. The layout now declares an empty icon (`<link rel="icon" href="data:,">`) so no request is made. **A real
  favicon is an owner decision (54):** the only candidate in the brand sources is a crop of the approved logo's RR
  emblem, which would be a derived brand asset.
- **SEO 69 on every page** (66 before `robots.txt` existed) is the intended `noindex` ("Page is blocked from indexing"). It cannot rise before
  `SITE.indexable` is flipped at the release gate; the other SEO audits pass.
- **Layout shift** was 0.10 to 0.12 on `/worlds/` and `/media/` in the first run, in Chromium only. The culprit
  Lighthouse named was the web font: the banner text changed size when Lato arrived and pushed the page. The
  three font files are now preloaded (`<Font preload>` in the layout; the dist gate fails a page without them), and
  every page measures 0.000, five runs on the two affected pages with the banner showing. A script that shows the
  banner before the first paint was tried first and removed again: it changed nothing, so it was not worth its hash and
  its gate exception.
- **Largest Contentful Paint of `/`** was 2.6 s (mobile, simulated): the key-art banner at 92 KB. It is now a `<picture>`
  with AVIF first (33 KB at 800 px, with an extra 800 px step) and the WebP as fallback: LCP 2.0 s, transfer 311 KiB
  instead of 368 KiB.
- **Driver portraits** (Best Practices 88 on a driver page): the portrait source is 384 by 512 pixels, which is soft
  on a 2x phone screen. A larger source needs the game repository or the owner (decision 38 and the portraits).
- **Caching and compression** audits fail only because the local server sets no headers; Render's blueprint
  caches `/_astro/*` for a year and never caches HTML (`tests/hosting.test.ts`).

## Security and third-party requests

**Inventory of everything the site can request from another origin:**

| Origin                     | When                                                          | Why                                               |
| -------------------------- | ------------------------------------------------------------- | ------------------------------------------------- |
| `cdn.usefathom.com`        | only after "Accept analytics", only in a build with a site ID | privacy-friendly statistics                       |
| `www.youtube-nocookie.com` | only after the visitor presses play on a devlog trailer       | the trailer player                                |
| nothing else               | never                                                         | fonts, images, scripts and styles are self-hosted |

Links that leave the site (itch.io, the studio, the imprint, the privacy policy, a YouTube watch link) are
ordinary navigation and send nothing until clicked.

**Content Security Policy** (`astro.config.mjs`, `security.csp`; Astro adds a SHA-256 hash for every script and
style it emits, as a `<meta>` element on each page):

| Directive                                           | Value                                                                                                       |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| `default-src`                                       | `'self'`                                                                                                    |
| `script-src`, `style-src`                           | `'self'` plus the hashes of this page's own inline scripts and styles; no `unsafe-inline`, no `unsafe-eval` |
| `img-src`                                           | `'self' data:` (the empty favicon); plus `cdn.usefathom.com` in the analytics build                         |
| `connect-src`                                       | `'self'`; plus `cdn.usefathom.com` in the analytics build                                                   |
| `font-src`, `object-src`, `base-uri`, `form-action` | `'self'`, `'none'`, `'self'`, `'self'`                                                                      |
| `frame-src`                                         | added only on the pages with a trailer: `https://www.youtube-nocookie.com`                                  |

A `<meta>` policy cannot carry `frame-ancestors`, `report-uri` or `sandbox`; `X-Frame-Options: DENY` covers
framing. The dist gate checks, on every page, that the policy exists, is strict, allows no outside host except the
two above, names the hash of every inline script that is on the page, and agrees with the page about the video
player. `tests/e2e/security.spec.ts` loads every public page in Firefox and fails on any violation, any request
to another origin and any console error; it also proves that the policy blocks an injected script and a foreign
frame, and that the menu, the image viewer and the trailer still work under it.

**What could not be verified here:** that Fathom's script and measurement request need only
`cdn.usefathom.com` for scripts, images and connections. Fathom's own CSP page could not be fetched; the analytics
tests stub the provider. **Check once on the first deployment** (browser console on a page after "Accept
analytics": no violation, and the pageview arrives in Fathom); if a violation names another Fathom host, add it
to `withFathom` in `astro.config.mjs`.

**Headers** (`render.yaml`, tested in `tests/hosting.test.ts`): `X-Content-Type-Options: nosniff`,
`Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (camera, microphone, geolocation,
payment off), `X-Frame-Options: DENY`, `Cross-Origin-Opener-Policy: same-origin`, and the cache rules. Not set,
on purpose: `Strict-Transport-Security` (decide after the domain is live; Render serves HTTPS only, and a long
HSTS lifetime on a shared parent domain is hard to take back) and `Cross-Origin-Resource-Policy` (it would stop
press and community sites from showing the site's images).

**Secrets and dependencies:** no secret exists in code, logs or the bundle (the Fathom site ID is a public
identifier, set as a build variable); the blueprint carries only `PUBLIC_*` variables (tested); no source map is
served (dist gate). Scanned on 2026-11-29 with tools installed for this package (release binaries from GitHub, their
checksums compared with the published ones, kept in `~/.local/bin`): **gitleaks 8.30.1** over the whole git history
(38 commits): no leak, and none in `src` or the build output; **osv-scanner 2.7.1** on `pnpm-lock.yaml` (499
packages): no issues; **trivy 0.76.2** on the repository (vulnerabilities and secrets, development dependencies
included): 0 vulnerabilities, 0 secrets. Trivy's misconfiguration scanner has no check for a Render blueprint, so
`render.yaml` is covered by `tests/hosting.test.ts` instead. `pnpm audit` and Semgrep `p/default` (`src`, `scripts`,
`tests`) also report nothing. A scan of the whole folder, including the ignored `.astro` build cache, flagged a
"generic API key" in two generated Astro files: it is the build manifest's hash, in a folder git ignores. None of this
is a statement that the project is secure.

## Accessibility

**Automated, every public page:** axe WCAG 2.2 A and AA at three viewport sizes (`tests/e2e/a11y.spec.ts`); no
horizontal scroll at 320, 375, 768, 1024 and 1440 px (WCAG 1.4.10); the accessibility skill's audit
(axe 4.14, Firefox, desktop and mobile, 16 pages and the open menu): 0 violations.

**Checks added in this package** (`tests/e2e/wcag.spec.ts`, evidence for the manual review):

| WCAG criterion                            | Check                                                                                                    |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| 2.2.2, 2.3.3 Motion                       | with `prefers-reduced-motion`, no animation is still running on any page                                 |
| 1.4.12 Text spacing                       | with the spacing of the criterion applied, no page overflows or clips text, at 320 px and desktop        |
| 1.4.4 Resize text                         | at 200 % text size no page overflows                                                                     |
| 2.5.8 Target size (minimum)               | every button, control and navigation link is at least 24 by 24 px, at desktop and phone width            |
| 2.4.7, 2.4.11 Focus visible, not obscured | every element reached with Tab shows a focus indicator; a focused link is never behind the sticky header |

These found and fixed: previous/next and breadcrumb links 20 to 23 px tall (now 24 px minimum), the driver's fact
list overflowing at 200 % text (its values wrap inside the column), and a long display word overflowing at
320 px with text spacing (headings now wrap inside a word as a last resort).

**Keyboard** (skill's `a11y keyboard`, home, a devlog post, media): no findings. The native `<dialog>` viewer and
the popover menu return focus to their opener.

**Manual review: what a person still has to do** (`NEEDS MANUAL REVIEW` in the skill's report; none of it can be
decided from the page's markup):

- **Screen reader.** Not run. A real run (Orca on this machine is ready) would drive the owner's live desktop
  session (speech, focus, keyboard), so it needs the owner's go. Until then there is no screen reader evidence.
  Suggested pass: home, a driver page, the media viewer, the trailer button, the consent banner.
- **Trailers (1.2.x).** The eight trailers are on YouTube (47 s to 3:39). Their public player shows "Subtitles/closed
  captions unavailable" on all eight (read on 2026-11-29): **no captions exist.** Whether captions are needed
  depends on whether a trailer has speech or other meaningful sound; the agent cannot hear them. Each post's text
  describes the track, which is the usual text alternative for video (1.2.3, 1.2.5), but it is not a frame-exact
  description. The owner decides: add captions or a transcript on YouTube, or accept the post text as the alternative
  (decision 56).
- **Contrast of text on images**, the colour of focus rings against every background, and **forced-colours** mode
  were not reviewed by a person. Contrast of text on flat backgrounds is covered by axe.
- **Cognitive review** (clear labels, consistent navigation, error text): the site has one form-like part, the
  consent banner; its labels and status text were read, not user-tested.
- **Touch and pointer gestures:** none beyond tap and click; no dragging, no path-based gestures.

## Privacy and legal

The site links to the operator's imprint and privacy policy on `brimframe.de`, as decided (owner, 2026-11-29). It
holds no personal data itself: no form, no account, no cookie. **Whether the policy is sufficient is not for this
repository to say.** What was compared (read-only, `brimframe.de/datenschutz/`, last updated 15 October 2026):

| Topic on this site                                                | In the policy?                                                                                                                                              |
| ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Hosting on Render, technical access data, transfers               | yes (sections 2, 3, 7)                                                                                                                                      |
| Fathom after opt-in, 180 days in local storage, "Cookie settings" | yes. This site now uses the same key name the policy states, `brimframe.analytics-consent.v1` (storage is per address, so the two websites do not share it) |
| Click-to-load YouTube player (youtube-nocookie.com)               | yes: "Devlog videos use a click-to-load player", and it says the banner does not grant permission                                                           |
| This subdomain, the separate Fathom site of this site             | **draft written, not published:** the amendment is committed in the BrimFrame repository (`84017d4`, local, not pushed)                                     |
| itch.io (a link only)                                             | not mentioned; a link sends nothing                                                                                                                         |

**Decision 55, state:** the owner confirmed on 2026-11-29 that the operator and controller are the same for both
websites, that hosting (Render) and the Fathom account are the same, and that the imprint is current. The agent then
drafted an amendment to the policy page in the BrimFrame repository (commit `84017d4`, not pushed): it names
`riff-racers.brimframe.de` as a second website of the same controller, says it is hosted the same way as a separate
static site, that each website has its own Fathom site, that the storage key name is the same but kept separately per
address, that videos in devlog posts (now on this site) use the click-to-load player, and sets "Last updated" to 29
November 2026. **Still open before the public release:** the owner (or a qualified reviewer) reads that text and
publishes it, and sets Fathom's "Allowed domains" for site `IAROVUNW` to `riff-racers.brimframe.de`. The agent did not
copy any operator data and does not claim legal compliance.

## Image rights

105 images are published: 93 `owner-supplied` (the studio's own captures and art, all with the owner's approval
recorded), 12 recorded as `cc0-1.0` (the driver portraits). Each has credit, provenance, the build or "not
recorded", and an approval; the build refuses an image without them. 23 are offered as press downloads, each with
its own approval and checksum.

- **"Under the Hood" header picture (decision 53, closed by the owner on 2026-11-29):** it shows a third party's
  band artwork (a shirt with a band logotype and mascot, a poster with the same mascot behind the author) and looks
  generated; how it was made is not recorded. The owner confirmed that it may be published as it is. That is the
  owner's statement, recorded as the source `owner-image-rights`; no permission from the band or its rights holders
  was supplied or checked, so the risk of a third-party claim stays with the owner.
- No release can claim "no third-party material" for the 12 portraits and the captures without the owner's word:
  the licence column states what the owner supplied, not what was independently verified.
- The font is Lato under the SIL Open Font License 1.1 (`src/assets/fonts/README.md`, licence text shipped).

## Copy

English only, no locale routes. The human-writing website audit of the 30 site-authored pages (the migrated
owner posts excluded) found no flagged phrasing; the only findings are repeated labels that repeat by design (the
credit and build line under each capture, "Metal World 1" in headings). External links: 12 outside addresses, all
answer HTTP 200 (`links:check`).

## Release gate

Before `SITE.indexable` is flipped and the site is announced, all of this has to be true, in this order:

1. `pnpm run verify` and `pnpm run test:e2e` pass on a fresh copy; `pnpm run links:check` and `pnpm run devlog:check`
   pass against the live network.
2. The game build the site names exists (release records), and the owner approved the roadmap wording.
3. The privacy policy covers this subdomain (decision 55) and the imprint is current.
4. First deployment. Done and measured on 2026-11-29 after the service was corrected (decision 59): the response
   headers, the cache rules, the Fathom variable and the banner match `render.yaml`, and an old BrimFrame devlog
   address redirects. Still to do by hand: accept analytics once and read the browser console (no violation, which
   proves Fathom's host list) and see the pageview arrive in Fathom; Fathom's allowed domains are restricted to the
   production host (done by the owner).
5. A screen reader pass by a person, and the trailers' captions or the post text accepted as their alternative (decision 56).
6. Flip `SITE.indexable`, build, check that the sitemap lists exactly the pages, and submit it.
