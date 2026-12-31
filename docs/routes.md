# Route plan

The registry in `src/config/routes.ts` is the single source of truth for which pages exist; the pages of a content route (`[world]`) come from `src/content` (see [content.md](content.md)). Only **ready** routes have a
page file and can appear in navigation, the footer, breadcrumbs or any link; `tests/routes.test.ts`
and `pnpm run check:dist` enforce that. Planned routes have no page, so there is no dead or empty
destination anywhere.

## Ready (built, linked)

| Route                             | Nav                   | Content source                                                                                                                                                                                                      |
| --------------------------------- | --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                               | logo                  | key art, status line, status-aware action, concept, build features, the three newest devlog posts, the twelve drivers, status and ways on                                                                           |
| `/game/`                          | Game                  | the concept, the build features with their stage, audience, limits of the Alpha, links to FAQ, download and roadmap                                                                                                 |
| `/worlds/`                        | Worlds                | the published worlds with their tracks, status and ways on, Metal World first                                                                                                                                       |
| `/worlds/[world]/`                | (from Worlds)         | one page per published world, generated from `src/content/worlds`; today `/worlds/metal-world/`: scenery, tracks, overviews and what is new                                                                         |
| `/worlds/[world]/tracks/[track]/` | (from the world page) | one page per published track, generated from `src/content/tracks`: the place and its weather, the map, the lap section by section, shortcuts, jumps, hazards, tips, captures, neighbouring tracks; today five pages |
| `/drivers/`                       | Drivers               | the twelve approved drivers: portrait, nickname, genre and short bio, all from `src/content/drivers`                                                                                                                |
| `/drivers/[driver]/`              | (from Drivers)        | one page per published driver, generated from `src/content/drivers`: portrait, nickname, short biography, story, how the driver races, the fixed kart, friends and rivals, pictures; today twelve pages             |
| `/media/`                         | footer                | every approved screenshot (current version first, then earlier builds), character render and branding image with caption, credit and build context; an optional viewer, plain links without JavaScript              |
| `/press-kit/`                     | footer                | facts, a short description, the studio, one contact channel (the imprint link), and 47 downloads with SHA-256 checksums                                                                                             |
| `/changelog/`                     | footer                | release notes, one entry per official release that can be obtained, with a stable anchor; empty until the first release, and it says so                                                                             |
| `/devlog/`                        | Devlog                | the fifteen devlog posts, newest first, each with its lead image and a teaser; a page of its own here for each                                                                                                      |
| `/devlog/[post]/`                 | (from Devlog)         | one page per published post, generated from `src/content/devlog`: headline, lead image, text with figures and click-to-load trailers, neighbours in time; today fifteen pages                                       |
| `/robots.txt`                     | none                  | allows crawling on purpose: every page is `noindex` before release, which a crawler can only obey if it may fetch the page; announces the sitemap only once the site is open                                        |
| `/sitemap.xml`                    | none                  | the public page list (44 pages while the site is open to search engines; empty before the release)                                                                                                                  |
| `/roadmap/`                       | Roadmap               | Alpha (in progress), Beta and the final demo (planned): targets, never dates; each step is planned, in progress, released or dropped, as a word and a shape; no sprint numbers                                      |
| `/faq/`                           | FAQ                   | six answers from the itch.io text and checked facts                                                                                                                                                                 |
| `/download/`                      | action button         | status page: no downloadable build yet; links to the itch.io page                                                                                                                                                   |
| `/404.html`                       | n/a                   | custom not-found page listing the ready pages                                                                                                                                                                       |
| `/styleguide/`                    | none, internal        | dev or `PUBLIC_STYLEGUIDE=true` only, `noindex`, absent from production                                                                                                                                             |

Detail pages (`/worlds/metal-world/`) show breadcrumbs: Home / Worlds / Metal World. Top-level
pages do not.

## Planned (no page, not linked)

| Route | Why it is not ready, and what unblocks it |
| ----- | ----------------------------------------- |

## Legal

There are no own legal pages. By the owner's decision (2026-11-29) this site uses BrimFrame's imprint and
privacy policy: the footer links to the live pages on brimframe.de (both HTTP 200 on 2026-11-29), so no
personal data is copied here. The policy describes BrimFrame's hosting and has no analytics; if this
site later gets a different host, analytics or any new provider (open decisions 1 and 8), the policy
must be updated first.

## External links (verified only)

itch.io, the BrimFrame devlog and studio, imprint and privacy. Steam and a browser build are
**blocked** until confirmed and are never linked (unit test and browser test).

## Status-aware primary action

The header action always points at `/download/`. While `RELEASE.alphaAvailable` is `false` (the itch.io
page offers "Follow" and a devlog, no download) it reads **Alpha status**; when a build really exists
it reads **Play Alpha**. Flip the flag only when a build is available.

## Conventions

`trailingSlash: 'always'`; `404.astro` builds to `/404.html`; no locale prefixes; no site-wide release
banner (status appears where it matters: the home page label, Roadmap and Download).
