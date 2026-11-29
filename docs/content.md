# Content guide

How the site's facts are stored, checked and updated. The short version: **content is data in `src/content`, every
published entry cites a verified source, and the site cannot claim more than the records say.** You change content
by editing YAML or Markdown files, not components.

## Where things live

| Kind                                        | Lives in                                                                            | Examples                                                                |
| ------------------------------------------- | ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Facts and copy                              | `src/content/<collection>/` (YAML; Markdown for `drivers`)                          | worlds, tracks, FAQ answers, releases, roadmap, media, shared sentences |
| Evidence for those facts                    | `src/content/sources/*.yaml` (rendered in [source-register.md](source-register.md)) | a game doc, the itch.io page, the owner's approval                      |
| Verified outside links                      | `src/config/site.ts`                                                                | itch.io, devlog, studio, imprint                                        |
| Page registry (what exists, what is linked) | `src/config/routes.ts`                                                              | ready and planned routes                                                |
| Layout and behaviour                        | `src/components`, `src/pages`                                                       | no facts in here                                                        |

Ids are the file names (`iron-chorus.yaml` is `iron-chorus`, `mika-blaze.md` is `mika-blaze`), kebab-case, and **permanent**: other entries refer to them.
Order is explicit (`order: 1, 2, 3`), never alphabetical. The structure is locale-neutral and holds English text only.

## Collections

| Collection         | One entry is                                                              | Published count                                                                         |
| ------------------ | ------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| `sources`          | a place a fact comes from, with status `verified`, `planned` or `blocked` | register, never public                                                                  |
| `copy`             | a sentence reused in several places (`{{copy:id}}`)                       | 10                                                                                      |
| `worlds`           | a music world; its page `/worlds/<id>/` is generated                      | 1                                                                                       |
| `tracks`           | a track inside a world                                                    | 5 (full profiles, 3 captures each)                                                      |
| `drivers`, `karts` | a driver or kart                                                          | drivers **12** (name, nickname, genre, short bio, portrait), karts **0** (not approved) |
| `features`         | a gameplay feature, with stage and availability kept apart                | **7** (development build only, none in a public build)                                  |
| `releases`         | a release record: state, version, date, platforms, evidence               | 3 (all upcoming)                                                                        |
| `roadmap`          | a public roadmap step tied to a release                                   | 3                                                                                       |
| `media`            | an image that ships, with provenance and the owner's approval             | 21 (banner, logo, social card, 6 captures, 12 driver portraits)                         |
| `faqs`             | a question and answer                                                     | 6                                                                                       |

Templates for each collection are in [content-templates/](content-templates/README.md).

## States

- **Editorial state** (`publish`): `draft` or `published`. Only `published` entries can reach a public page, route,
  sitemap or feed. Start every new entry as `draft`.
- **Release state** (`state` on a release): `draft` (internal), `upcoming` (announced, no build), `available` (a build can
  be obtained) or `archived`. It is independent of any wording. Only an `available` release can make the site say "play" or
  "download", and only with a version, a release date with a source, at least one available platform with a verified link,
  and evidence.
- **Features**: `stage` (`planned`, `in-development`, `built`) says how far development is; `availability`
  (`not-in-public-build`, `in-public-build`) says whether a public release contains it. A feature is "available" only if it
  is built **and** names an available release. Planned gameplay can never be presented as shipped.

## Tokens (no raw URLs, no hand-written state)

| Token                                              | Becomes                                                   |
| -------------------------------------------------- | --------------------------------------------------------- |
| `{{link:itch-io}}` or `{{link:itch-io\|the page}}` | a verified external link from `site.ts`                   |
| `{{route:download\|the download page}}`            | a ready internal page                                     |
| `{{copy:lead}}`                                    | the text of a copy entry, so a sentence is written once   |
| `{{release:alpha}}`                                | the availability sentence generated from the Alpha record |

`{{release:alpha}}` is how the site says "The Alpha is not available yet. No release date is confirmed." Nobody types that
sentence, so it cannot go stale: when the record says `available`, the sentence changes by itself, and so do the header
button ("Alpha status" becomes "Play Alpha") and the Download page.

## What the build checks

The schemas (`src/lib/content/schemas.ts`) reject unknown fields, bad dates and impossible states. The rules
(`src/lib/content/rules.ts`) run on **every build** and in `pnpm run test`; any problem stops the build with a list.

| Code                                                                                     | Meaning                                                                                        |
| ---------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `id-format`, `id-duplicate`, `fixture-in-content`                                        | file name not kebab-case, duplicate id, a fixture inside `src/content`                         |
| `order-duplicate`, `name-duplicate`                                                      | two entries share an order (per world for tracks) or a display name                            |
| `ref-missing`                                                                            | a reference points at nothing (source, world, release, media, link)                            |
| `source-required`, `source-not-verified`                                                 | published without a source, or citing a planned or blocked one                                 |
| `depends-on-unpublished`                                                                 | a published entry relies on a draft (world, media, release)                                    |
| `media-approval`, `media-file-missing`, `media-derived`                                  | image without approval, without its file, or derived from itself                               |
| `date-needs-source`, `date-in-copy`                                                      | a date without a source, or a date written into copy                                           |
| `release-field`, `release-evidence`, `release-claim`                                     | missing version, date, evidence or platform, or a claim the state does not allow               |
| `platform-link`, `platform-duplicate`, `release-phase-duplicate`                         | unverified link, duplicate platform, two live releases for one phase                           |
| `roadmap-phase`, `roadmap-done`, `roadmap-phase-duplicate`                               | roadmap step contradicts its release                                                           |
| `feature-claim`                                                                          | a feature presented as available without a release that contains it                            |
| `token-malformed`, `token-link`, `token-route`, `token-copy`, `token-release`, `raw-url` | bad token, unverified link, planned route, raw URL                                             |
| `availability-claim`, `state-claim`                                                      | "play now" without an available release, or a hand-written "not yet"                           |
| `unconfirmed-needs-source`, `blockedby-not-blocked`                                      | a Steam, browser or date statement not bound to a blocked source, or bound to one that changed |
| `placeholder-text`, `duplicate-copy`                                                     | lorem, TBD or TODO, or the same sentence written twice                                         |

"Not confirmed" statements are bound to **blocked** sources through `blockedBy`. When the owner confirms Steam, change the
status of `steam-availability` in the register: every text that still says Steam is unconfirmed then fails validation
until it is rewritten.

## Recipes

**Fix a typo or reword a sentence.** Edit the YAML, run `pnpm run content:check` and `pnpm run content:register`.

**Add a track.** Copy `content-templates/tracks.yaml` to `src/content/tracks/<id>.yaml`. Required: `world`, `order`, `name`, `genre`, `summary` (the game's one-line description, 50 to 160 characters, also the meta description) and `sources` (use `game-tracks-registry` and the track doc). Optional and **only when a game source states it**: `setting`, `difficulty` (1 to 5), `sections` (in lap order), `hazards`, `jumps`, `shortcuts`, `pitLane`, a lead `media` and a `gallery` of captures that each show one part. Leave out whatever is not documented: a missing list is not shown, nothing is filled in. Do not publish lengths, heights, lap times or BPM, they differ between the game docs. The page `/worlds/<world>/tracks/<id>/` and the links from the world page, the start page and the worlds overview appear at the next build. No component changes.

**Add a world.** Add `worlds/<id>.yaml` (and an accent block in `src/styles/worlds.css`, then `accent: <id>`), optionally with a `visualDirection` from the game's art direction. Its page `/worlds/<id>/`, its entry on `/worlds/` and the pages of its published tracks appear at the next build; a world still in `draft` takes its tracks with it (a test proves both). The brand stays genre-neutral: only the world's blocks use its accent.

**Add a question.** Add `faqs/<id>.yaml`. Use `{{release:alpha}}` for anything about availability.

**Add or change a feature.** Copy `content-templates/features.yaml` to `src/content/features/<id>.yaml`. Give it a `stage` (`planned`, `in-development`, `built`), keep `availability: not-in-public-build` until a public release contains it, and cite at least one verified game source (`sources`). Do not write numbers or key bindings that may still change, and never describe the Alpha's contents (the scope is blocked). Pages show features by `order`; the home page and `/game/` read the same entries.

**Record the Alpha when a build exists.**

1. In the game, note the version and the build id. Add a verified source proving the build exists (a changelog entry,
   a store page) and a verified link to it in `src/config/site.ts`.
2. In `releases/alpha.yaml` set `state: available`, `version`, `buildId`, `releaseDate` with `dateSource`, the
   `platforms` (each with its verified `link`) and `evidence`.
3. Set the roadmap step to `progress: done`.
4. Run `pnpm run content:check`. Nothing else changes by hand: the header action, the Download page and the FAQ answer follow
   the record. Texts that said Steam or dates were unconfirmed will fail if their sources changed; rewrite them.

**Confirm Steam or a browser build.** Add the platform to the release (`planned` or `available`, with a verified link), change
the status of the matching blocked source, and rewrite the texts the validator lists.

**Edit a driver.** A driver is a Markdown file, `src/content/drivers/<id>.md`: the fields are in the front matter between the `---` lines, and the text below it is the biography shown on the page. Write plain paragraphs (a blank line starts a new paragraph, a single line break is joined to the line before). **No Markdown syntax**: bold, links, headings, lists and code would appear as raw characters, so the build refuses them (rule `markdown-syntax`). Put the text in the body **or** in a `summary:` field, never both. Today the body is the short bio on the driver card; when long biographies are approved, the card text moves to a `summary` field and the body holds the long text.

**Add a driver detail.** Name, nickname, genre, short bio and portrait are published. Anything else (a long biography, a quote, a kart) needs its own approval and a verified source; add a field only together with its schema entry, the template and a test. A new driver needs the owner's approval, a `drivers` entry, a `media` entry for the portrait and a source.

## Statements that still live in components

Facts come from content. A few short **interface labels** are written in the page code, and each is derived from data or tied to
a copy entry; none states a date, a platform or an availability by itself.

| Label                                                                            | Where               | Derived from                                                  |
| -------------------------------------------------------------------------------- | ------------------- | ------------------------------------------------------------- |
| "Release dates: not confirmed", "No release dates confirmed", "Planned, no date" | home, roadmap       | shown only while no roadmap step has a `targetDate`           |
| "Alpha status" / "Play Alpha"; "Alpha: not available yet" / "Alpha: available"   | header, download    | the Alpha release `state`                                     |
| Platform rows "Not confirmed", "Planned", "Confirmed"                            | download            | the platform records of the Alpha release                     |
| "In development", "Work in progress", "No other world confirmed"                 | game, world, worlds | the copy entries `in-development` and `worlds-more` (sourced) |

## Editorial guide

- English only; plain, specific sentences; the owner's own wording on itch.io is the baseline.
- No hype and no filler. No invented facts, numbers, biographies, dates or features. If a source does not say it, it is a gap,
  not a sentence.
- One fact, one place: reuse with `{{copy:id}}`. Duplicated sentences fail validation.
- Write alt text for what is in the image. Do not repeat the caption.
- Lint prose with the human-writing linter: `python3 <skillset>/skills/human-writing/scripts/lint_text.py <file> --lang en`.
  Findings are advice; the sentence wins over the linter.

## Commands

| Command                     | Does                                                                    |
| --------------------------- | ----------------------------------------------------------------------- |
| `pnpm run content:check`    | validates the content and the register (fast, no build)                 |
| `pnpm run content:register` | regenerates [source-register.md](source-register.md)                    |
| `pnpm run content:stale`    | release gate: lists verified sources last checked more than 30 days ago |
| `pnpm run build`            | validates again and fails on any problem; drafts never reach `dist/`    |

Astro prints "collection does not exist or is empty" for `karts` until it has entries. That is
expected.

## Current gaps

These are deliberate, not oversights. Nothing below is invented to fill them.

- **Drivers:** the twelve are approved (owner, 2026-11-29). Published: name, nickname, music genre, short bio (the owner's German website bios, translated to English) and the portrait from the game repository. **Not published:** the long biographies, relationships, quotes, goals, weaknesses and colours, which the owner's draft calls proposals that are not canon yet. The English wording is a translation; the owner read it and accepted it for now (2026-11-29). Driver art is still a work in progress.
- **Karts:** not approved for the public site; no entries.
- **Features:** seven are published, each traced to a game source (README, gameplay, difficulty and co-op docs, checked 2026-11-29) and shown as part of the **development build only**. The scope of the Alpha is **not confirmed** (blocked source `alpha-scope`), so no page says what the Alpha contains. Wording was taken from those docs; the owner approved it for now (2026-11-29). The game's gameplay doc is partly older than the code (it still mentions a five-driver grid), so only mechanics were used. Controls are not published yet.
- **Releases:** all three are `upcoming` with no version, date or platform. The game reports version 0.1.0 on the `dev` channel and no
  published release.
- **Dates and platforms:** no release date and no platform (Steam, browser) is confirmed. Blocked sources `release-dates`,
  `steam-availability`, `browser-build-availability`.
- **Track facts:** only names and genres are published. Lengths and tempos exist in the game docs but change between builds.
- **Pages for tracks, drivers, media and changelog** are planned routes without pages (see [routes.md](routes.md)).
- **Sitemap and feeds** do not exist yet. `getPublicPages()` returns exactly the pages they may list.
- **Banner provenance** (render, composite or concept art) is undocumented.
- **Freshness:** the register is a snapshot of 2026-11-29 and the game repository changes quickly. Re-verify before the release gate.
