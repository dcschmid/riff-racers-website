# Content guide

How the site's facts are stored, checked and updated. The short version: **content is data in `src/content`, every
published entry cites a verified source, and the site cannot claim more than the records say.** You change content
by editing YAML or Markdown files, not components.

## Where things live

| Kind                                        | Lives in                                                                            | Examples                                                                |
| ------------------------------------------- | ----------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| Facts and copy                              | `src/content/<collection>/` (YAML; Markdown for `drivers` and `devlog`)             | worlds, tracks, FAQ answers, releases, roadmap, media, shared sentences |
| Evidence for those facts                    | `src/content/sources/*.yaml` (rendered in [source-register.md](source-register.md)) | a game doc, the itch.io page, the owner's approval                      |
| Verified outside links                      | `src/config/site.ts`                                                                | itch.io, studio, imprint                                                |
| Page registry (what exists, what is linked) | `src/config/routes.ts`                                                              | ready and planned routes                                                |
| Layout and behaviour                        | `src/components`, `src/pages`                                                       | no facts in here                                                        |

Ids are the file names (`iron-chorus.yaml` is `iron-chorus`, `mika-blaze.md` is `mika-blaze`), kebab-case, and **permanent**: other entries refer to them.
Order is explicit (`order: 1, 2, 3`), never alphabetical. The structure is locale-neutral and holds English text only.

## Collections

| Collection         | One entry is                                                              | Published count                                                                                                                                                         |
| ------------------ | ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `sources`          | a place a fact comes from, with status `verified`, `planned` or `blocked` | register, never public                                                                                                                                                  |
| `copy`             | a sentence reused in several places (`{{copy:id}}`)                       | 10                                                                                                                                                                      |
| `worlds`           | a music world; its page `/worlds/<id>/` is generated                      | 1                                                                                                                                                                       |
| `tracks`           | a track inside a world                                                    | 5 (full profiles, 3 captures each)                                                                                                                                      |
| `drivers`, `karts` | a driver or kart                                                          | drivers **12** (name, nickname, genre, short bio, long profile, portrait, pictures, one page each), karts **12** (name, driver, look and one picture)                   |
| `features`         | a gameplay feature, with stage and availability kept apart                | **7** (built, all in the Alpha)                                                                                                                                         |
| `releases`         | a release that exists: state, actual version, date, platforms, evidence   | 1 (the Alpha, available)                                                                                                                                                |
| `phases`           | a development phase of the roadmap                                        | 5                                                                                                                                                                       |
| `roadmap`          | a sprint and its planned release (target version, status)                 | 32 (the Alpha for sprints 1–4, then one per sprint up to 35); see [roadmap.md](roadmap.md)                                                                              |
| `scope`            | the planned scope of the game (one entry)                                 | 1                                                                                                                                                                       |
| `media`            | an image that ships, with provenance and the owner's approval             | 205 (43 screenshots, 5 track overviews, 117 devlog images, 12 driver portraits, 12 kart pictures, 14 link-preview cards, key art, logo; 45 of them are press downloads) |
| `faqs`             | a question and answer                                                     | 6                                                                                                                                                                       |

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

| Code                                                                                                                                                | Meaning                                                                                              |
| --------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `id-format`, `id-duplicate`, `fixture-in-content`                                                                                                   | file name not kebab-case, duplicate id, a fixture inside `src/content`                               |
| `order-duplicate`, `name-duplicate`                                                                                                                 | two entries share an order (per world for tracks) or a display name                                  |
| `ref-missing`                                                                                                                                       | a reference points at nothing (source, world, release, media, link)                                  |
| `source-required`, `source-not-verified`                                                                                                            | published without a source, or citing a planned or blocked one                                       |
| `depends-on-unpublished`                                                                                                                            | a published entry relies on a draft (world, media, release)                                          |
| `media-approval`, `media-file-missing`, `media-derived`                                                                                             | image without approval, without its file, or derived from itself                                     |
| `date-needs-source`, `date-in-copy`                                                                                                                 | a date without a source, or a date written into copy                                                 |
| `release-field`, `release-evidence`, `release-claim`                                                                                                | missing version, date, evidence or platform, or a claim the state does not allow                     |
| `platform-link`, `platform-duplicate`, `release-phase-duplicate`                                                                                    | unverified link, duplicate platform, two live releases for one phase                                 |
| `roadmap-sprint`, `roadmap-version-order`, `roadmap-phase-order`, `roadmap-milestone`, `roadmap-dlc`, `roadmap-world`, `phase-order`, `phase-empty` | sprint numbers, target versions, phases, milestones or DLC numbers out of order or missing           |
| `roadmap-basis`                                                                                                                                     | a sprint marked `contentStatus: documented` cites no design brief (project-brief or game-doc source) |
| `roadmap-released`, `release-roadmap`, `release-version-duplicate`, `scope-single`                                                                  | a sprint status contradicts its release record, a version is reused, a second scope entry            |
| `feature-claim`                                                                                                                                     | a feature presented as available without a release that contains it                                  |
| `token-malformed`, `token-link`, `token-route`, `token-copy`, `token-release`, `raw-url`                                                            | bad token, unverified link, planned route, raw URL                                                   |
| `availability-claim`, `state-claim`                                                                                                                 | "play now" without an available release, or a hand-written "not yet"                                 |
| `unconfirmed-needs-source`, `blockedby-not-blocked`                                                                                                 | a Steam, browser or date statement not bound to a blocked source, or bound to one that changed       |
| `placeholder-text`, `duplicate-copy`                                                                                                                | lorem, TBD or TODO, or the same sentence written twice                                               |

"Not confirmed" statements are bound to **blocked** sources through `blockedBy`. When the owner confirms Steam, change the
status of `steam-availability` in the register: every text that still says Steam is unconfirmed then fails validation
until it is rewritten.

## Recipes

**Fix a typo or reword a sentence.** Edit the YAML, run `pnpm run content:check` and `pnpm run content:register`.

**Add a track.** Copy `content-templates/tracks.yaml` to `src/content/tracks/<id>.yaml`. Required: `world`, `order`, `name`, `genre`, `summary` (the game's one-line description, 50 to 160 characters, the lead of the page) and `sources` (use `game-tracks-registry` and the track doc). Optional: `description` (the meta description, 50 to 160 characters, with the name of the game; without it the summary is used) and `hook` (at most 120 characters, shown in the track lists on the worlds pages). Optional and **only when a game source states it**: `setting`, `story` (paragraphs), `weather`, `tips`, `difficulty` (1 to 5), `sections` (in lap order, each with a `note`), `hazards`, `jumps`, `shortcuts`, `pitLane`, a lead `media`, a `map` and a `gallery` of captures that each show one part. The `map` is a media entry of the category `track-map` (an overview of the whole lap): it is shown on the track page and the world page, and a devlog post may use it, in its own proportions and never cropped, not on the media page and not in the press kit. Each map belongs to exactly one track (rule `track-map`). Crop any empty bar off the render before converting it. Leave out whatever is not documented: a missing list is not shown, nothing is filled in. Do not publish lengths, heights, lap times or BPM, they differ between the game docs. The page `/worlds/<world>/tracks/<id>/` and the links from the world page, the start page and the worlds overview appear at the next build. No component changes.

**Add a world.** Add `worlds/<id>.yaml` (and an accent block in `src/styles/worlds.css`, then `accent: <id>`), optionally with a `visualDirection` from the game's art direction and with texts of its own as `copy/<id>-scenery.yaml`, `-championship`, `-overviews`, `-older-pictures` and `-rebuilt` (a missing one is left out). Its page `/worlds/<id>/`, its entry on `/worlds/` and the pages of its published tracks appear at the next build; a world still in `draft` takes its tracks with it (a test proves both). The brand stays genre-neutral: only the world's blocks use its accent.

**Add a question.** Add `faqs/<id>.yaml`. Use `{{release:alpha}}` for anything about availability.

**Add an image to the media page.** Put the file under `src/assets/media/` and add a `media/<id>.yaml` entry. Required: `category` (`screenshot`, `character`, `logo`, `key-art`), `alt`, `credit`, `provenance`, `license`, the owner `approval` and `sources`. A **screenshot needs a `context`**: the game build and situation it shows, for example `Game build main@4de82a8, captured 2026-11-18`, or "the game build is not recorded". Never guess a build. The page shows it under the thumbnail. A context that starts with `Game build <version> ` of the release that is available now puts the capture into the group of the current version, on the media page and on its track page; every other capture is shown as an earlier one. The next release therefore moves the old captures by itself. If the image is a frame of a video, say so in `provenance`.

**Link previews (`og:image`).** A page passes `preview` to the layout: a published media entry, served as a 1200 x 630 JPEG. The game, worlds and download pages use their lead capture, a track its lead image (or `preview` in the track file, when the lead image shows the game's former name), a devlog post its lead image. A driver uses the `social-card` entry that `shows` the driver. Every other page, and a post that leads with the key art, uses the site's `social-card`. The driver cards are files: when a portrait, a name or an epithet changes, run `node scripts/driver-cards.mjs`, look at the result and get the owner's approval.

**Offer an image as a press download.** Only logos, key art and screenshots can be offered, and only with a separate owner decision: add `press: { by: owner, on: <date> }` to the media entry. The next build serves the unchanged original at `/press-kit/files/riffcharged-racing-<id>.<ext>`, lists it with its SHA-256 on the press kit page and in `SHA256SUMS.txt`, and the dist gate checks that the hash, the file and the page agree. The driver portraits and the link-preview cards cannot be offered.

**Before adding any image: metadata.** A render or screenshot can carry the author's folder names and user name in text chunks, EXIF or XMP (the first driver portraits carried a local home path). Every image under `src/assets` is tested for metadata and local paths, and the dist gate checks every served image. Remove it losslessly with `stripMetadata` from `src/lib/content/image-metadata.ts` (whole chunks are dropped, pixels are untouched) and keep the original art in the game or BrimFrame repository.

**Video.** None is on `/media/` or in the press kit (owner decision 40). Eleven devlog posts, the Metal World page and the driver page carry a YouTube video as a click-to-load embed: the page shows the poster, a privacy note and a plain link; the player from `youtube-nocookie.com` is created only after the visitor presses play, and nothing is requested from YouTube before. A trailer is a `videos` entry of the post (video id, title as published, poster image) plus a `{{video:<id>}}` line in the text; the build refuses a trailer that is listed but not placed, placed but not listed, or placed twice. A world page can lead with a video: write its id as `video` in the world file. A published post must list the same video, because the title and the poster come from there (rule `world-video`); without one the page leads with its first `media`. The driver page leads with the video of the post `meet-the-drivers`. The dist gate fails on any `<iframe>`, any video host in something the browser fetches by itself, and any video address that is not a `youtube-nocookie.com/embed/` or a plain `youtube.com/watch?v=` link.

**Add or change a feature.** Copy `content-templates/features.yaml` to `src/content/features/<id>.yaml`. Give it a `stage` (`planned`, `in-development`, `built`), keep `availability: not-in-public-build` until a public release contains it, and cite at least one verified game source (`sources`). Do not write numbers or key bindings that may still change, and never describe the Alpha's contents (the scope is blocked). Pages show features by `order`; the home page and `/game/` read the same entries.

**Update the roadmap.** See [roadmap.md](roadmap.md): one file per sprint (`roadmap/sprint-NN.yaml`), a `status` from the nine-value vocabulary, a `targetVersion`, and the release record that makes a sprint `released`. `targetDate` stays empty until a date is confirmed with a `dateSource`. Never write a percentage. Sprint numbers are public since 2026-12-06 (owner; decision 64 replaces 46).

**Publish release notes** (only when a build can be obtained). First record the release (next recipe). Then copy `content-templates/changelog.yaml` to `src/content/changelog/<id>.yaml` (the file name is the anchor, for example `v0-1-0`) with the same `release`, `version` and `date`, notes about the player-visible build, and the known issues. The validator refuses notes for a release that is only announced, a version or date that differs from the release record, empty notes, and any mention of sprints, work packages, UI/UX plans or the roadmap: those stay in the game repository's engineering notes and are never release notes. Set the sprint's `status: released` and name it in the release record (`roadmap:`) in the same change.

**Write or change a devlog post.** The three newest published posts also appear on the start page. A post is a Markdown file, `src/content/devlog/<id>.md`; the file name is its address, `/devlog/<id>/` (the eleven moved posts keep the slug they had on the studio's site, so the old address maps one to one). Copy `content-templates/devlog.md`; start as `publish: draft`. The front matter holds the title, the day, a meta `description` (50 to 160 characters, no date), an optional `teaser` for the list, an optional `kicker`, `tags`, the lead image `hero` and the `videos`. The text below it is a **small strict subset of Markdown** (`src/lib/content/post-text.ts`): `## ` headings (level 2 only), paragraphs, `- ` lists, `> ` quotes, `**bold**`, `_italic_`, `` `code` ``, links to a page of this site (`[text](/game/)`, `[text](/devlog/<other-id>/)`) or to a verified external link, a `\` at the end of a line for a line break, and two blocks on a line of their own: `{{figure:<media-id>|Caption}}` (the caption is optional) and `{{video:<youtube-id>}}`. Everything else (raw HTML, images by path, numbered lists, other heading levels, other links) fails the build with a message that says where (rule `post-syntax`, `post-link`).

Every image of a post is a `media` entry first: category `devlog` (shown in its post only, never in the gallery or the press kit), with alt text, credit, provenance, the build it shows and the owner's approval. A post may also use an existing screenshot, track map or key art. The build refuses a figure, lead image or poster that is not a published image, an image shown twice in one post, and a trailer that is not placed once. The story text is the author's own dated writing: only wording that offers a build ("play it now", "out now", "pre-order") is refused there; the description, teaser, kicker and video titles follow the strict site rules (no date, no hand-written availability). Every post page ends with the note that it shows the game on the day it was written and points to the roadmap and the download page.

`pnpm run devlog:check` compares the studio's RSS feed with the posts kept here and is a release-gate warning: it exits 1 for a post that is in the feed but not kept here (`NEW`), prints `GONE` and `DIFF` as notes, and exits 2 without changing anything when the feed cannot be read (for example once the studio's address points here). It touches the network, so the build never runs it.

**Record the Alpha when a build exists.**

1. In the game, note the version and the build id. Add a verified source proving the build exists (a changelog entry,
   a store page) and a verified link to it in `src/config/site.ts`.
2. In `releases/alpha.yaml` set `state: available`, `version`, `buildId`, `releaseDate` with `dateSource`, the
   `platforms` (each with its verified `link`) and `evidence`.
3. Set the sprint's `status: released` (see [roadmap.md](roadmap.md)).
4. Run `pnpm run content:check`. Nothing else changes by hand: the header action, the Download page and the FAQ answer follow
   the record. Texts that said Steam or dates were unconfirmed will fail if their sources changed; rewrite them.

**Platforms and stores.** itch.io is the only planned store (owner, 2026-12-06); public text names no other store and no browser
build, and a unit test fails if it does. Planned native platforms (Linux x64, Windows x64, macOS) live in `scope/planned.yaml`;
a platform becomes "available" only on a release record with a verified link.

**Edit a driver.** A driver is a Markdown file, `src/content/drivers/<id>.md`: the fields are in the front matter between the `---` lines, and the text below it is the long biography, shown as the story on the driver's page (field `story`). Write plain paragraphs (a blank line starts a new paragraph, a single line break is joined to the line before). **No Markdown syntax**: bold, links, headings, lists and code would appear as raw characters, so the build refuses them (rule `markdown-syntax`). The short text is the field `summary`: the lead of the page, the card in the directory and the meta description, at most 160 characters.

**Add a driver** (the directory takes any number; nothing in a component changes).

1. Add the portrait as `src/assets/media/drivers/<id>.png`, 384 by 512 pixels like the others, and a `media/driver-<id>.yaml` entry: `alt` that names the driver, `provenance`, `license`, the owner `approval`, `sources`, and **`shows: { driver: <id> }`**.
2. Add `src/content/drivers/<id>.md` (front matter with the short text as `summary`, the long biography as the body, see "Edit a driver") with `media: driver-<id>`, the next free `order` and a verified source.
3. Add `src/content/karts/<kart-id>.yaml` with `driver: <id>` (the game fixes one kart per driver).
4. Run `pnpm run content:register`, then `pnpm run content:check`. The page `/drivers/<id>/`, the directory card, the start page strip and the manifest follow.

**Update a portrait or new driver art.** Replace the file in `src/assets/media/drivers/` (same size, same composition), update the `provenance` text and the approval date, run `pnpm run content:register`. A test fails if two images are identical or a portrait is not 384 by 512. If a driver is redesigned in the game, render the new portrait from the new model; do not reuse the old one.

**The long profile of a driver.** Every field is optional, and the page leaves out what is missing.

- `traits`, `quote`, `style`, `strength`, `weakness`, `goal` and the body come from the owner's profiles (`owner-driver-profiles-en`). New lore needs the owner's approval first. The page presents these texts as character, never as statistics of the game.
- `computer` says how the game drives this driver when nobody plays them. Check every statement against `game/content/foundation/personalities.json` in the game repository (source `game-ai-temperaments`) and look again after a balance change. The shared sentence `driver-computer-note` must stay below it: the kart handles the same for everybody.
- `grid` lists friends and rivals, one sentence each, and `pair` is the driver the game itself pairs them with (`rivalry.json`, `seeds`). The rule `driver-grid` refuses a one-sided entry and a pair that is not mutual.
- `gallery` holds more pictures. The rule `media-subject` refuses a picture whose alt text does not name the driver.
- `look` of a kart describes what its picture shows. Write it with the picture open, not from the concept text.

**Add a kart image.** Add the file under `src/assets/media/karts/`, a `media` entry with `shows: { kart: <kart-id> }`, and `media:` on the kart entry. The rule `media-subject` refuses an image that shows another kart or a driver. Until then the driver page says that no kart image exists.

**Animations.** None is published. A clip would be a new media kind with its own approval; add it as a schema change, not as an image.

## Statements that still live in components

Facts come from content. A few short **interface labels** are written in the page code, and each is derived from data or tied to
a copy entry; none states a date, a platform or an availability by itself.

| Label                                                                                   | Where               | Derived from                                                                                               |
| --------------------------------------------------------------------------------------- | ------------------- | ---------------------------------------------------------------------------------------------------------- |
| "Next release date: not announced", "Release date: Not announced"                       | home, roadmap       | shown only while the current sprint has no confirmed date                                                  |
| Status labels ("Planned", "In Development", ...), "Current focus", "Milestone", "DLC I" | home, roadmap       | the sprint's `status`, `milestone`, `dlc` (`STATUS_META`)                                                  |
| "Alpha status" / "Play Alpha"; "Alpha: not available yet" / "Alpha: available"          | header, download    | the Alpha release `state`                                                                                  |
| Platform rows "Available in the Alpha", "Planned for future releases"                   | download            | the Alpha release record and `scope/planned.yaml`                                                          |
| "In development", "Work in progress", "9 more worlds planned"                           | game, world, worlds | the copy entries `in-development` and `worlds-more` (sourced); the number of worlds comes from the roadmap |

## Editorial guide

- English only; plain, specific sentences; the owner's own wording on itch.io is the baseline.
- No hype and no filler. No invented facts, numbers, biographies, dates or features. If a source does not say it, it is a gap,
  not a sentence.
- One fact, one place: reuse with `{{copy:id}}`. Duplicated sentences fail validation.
- Write alt text for what is in the image. Do not repeat the caption.
- Lint prose with the human-writing linter: `python3 <skillset>/skills/human-writing/scripts/lint_text.py <file> --lang en`.
  Findings are advice; the sentence wins over the linter.

## Commands

| Command                     | Does                                                                                            |
| --------------------------- | ----------------------------------------------------------------------------------------------- |
| `pnpm run content:check`    | validates the content and the register (fast, no build)                                         |
| `pnpm run content:register` | regenerates [source-register.md](source-register.md) and [asset-manifest.md](asset-manifest.md) |
| `pnpm run content:stale`    | release gate: lists verified sources last checked more than 30 days ago                         |
| `pnpm run build`            | validates again and fails on any problem; drafts never reach `dist/`                            |

## Current gaps

These are deliberate, not oversights. Nothing below is invented to fill them.

- **Drivers:** the twelve are approved (owner, 2026-11-29). Published: name, nickname, music genre, short bio (the owner's German website bios, translated to English), the portrait from the game repository and, since 2026-12-31, the long profile (decision 87). Nicknames are written as the game shows them. **Not published:** the design colours, the described victory animations and the remark about a founder cameo in the draft. The English wording is a translation; the owner read it and accepted it for now (2026-11-29). Driver art is still a work in progress.
- **Media and press kit:** the media page and the press kit show only approved images. The press downloads are the logo, the key art and the 43 screenshots (45 files), all pictures from 0.3.2-alpha except the logo; the driver portraits are not offered. There is no video. The press contact is the link to BrimFrame's imprint; no address is published. Pictures of earlier builds appear only in the devlog posts that show them (decision 86).
- **Karts:** the twelve karts are listed with the name from the game's registry and their fixed driver (owner decision 2026-11-29). Since 2026-12-31 every kart has a picture taken in the game (`kart-*`, category `kart`, shown on the page of its driver). The text about its look describes that picture.
- **Driver art versus later redesigns:** the game docs record no later redesign; the portraits are renders of the current models (same date as the models in the game repository). A redesign would need new portraits: see "Update a portrait".
- **Features:** seven are published, each traced to a game source (README, gameplay, difficulty and co-op docs, checked 2026-11-29) and, since 2026-12-01, to the owner's statement of the Alpha's contents (`alpha-scope`, verified). All seven are `built` and `in-public-build` of the release `alpha`. Wording was taken from the game docs; the owner approved it for now (2026-11-29). The game's gameplay doc is partly older than the code (it still mentions a five-driver grid), so only mechanics were used. Controls are not published yet.
- **Releases:** the current Alpha is `releases/alpha-0-3-2` (`available`): version 0.3.2-alpha for Windows, Linux and macOS, released 2026-12-31 (`github-0-3-2-alpha-release`, `itch-0-3-2-download`), a maintenance release like `releases/alpha-0-3-1` (0.3.1-alpha.1, 2026-12-30, `archived`), which brought the new drivers and karts. The third Alpha, `releases/sprint-06`, is `archived`: version 0.3.0-alpha.1 for Windows, Linux and macOS (Apple Silicon and Intel) on itch.io, released 2026-12-30 with its public GitHub release (`github-0-3-0-alpha-1-release`), build id `0.3.0-alpha.1-beta-d3caa61-11415ceb8ecb`; the itch.io file list is further evidence (`itch-0-3-0-download`). Its notes are `changelog/v0-3-0-alpha-1`. Sprint 06 is `released` (owner, 2026-12-30, `owner-sprint-6-release`); Sprint 07 stays `planned` until the owner says that work has started, and the roadmap shows it as the next release. The second Alpha, `releases/sprint-05`, is `archived`: version 0.2.0-alpha.1, released 2026-12-06 (`github-0-2-0-alpha-1-release`, `itch-macos-download`), notes in `changelog/v0-2-0-alpha-1`. A phase can have several release records; pages show the phase's live one (`currentRelease()` in `src/lib/content/public.ts`), and the earlier one is `archived`. The first Alpha, `releases/alpha`, is now `archived`: version 0.1.0-alpha.1 for Windows and Linux on itch.io, released 2026-11-30, the day of its public GitHub release (`github-alpha-release`, published 20:58 UTC). The download page on itch.io is further evidence (`itch-alpha-download`); the owner announced it on 2026-12-01 (`owner-alpha-release`). No build id is recorded. The release names its sprint (`roadmap: sprints-01-04`). The planned releases (Beta, final demo and the rest) live in the roadmap as target versions, not as release records (since 2026-12-06).
- **Dates and platforms:** no date for any upcoming release is announced (blocked source `release-dates`). itch.io is the only
  planned store; native Linux, Windows and macOS builds are planned for future releases (`owner-roadmap-2026-12`).
- **Track facts:** the long texts (story, weather, sections, tips) come from the track docs and the track data of the game (`game-world-track-docs`, `game-track-data`), without figures. Lengths and tempos exist in the game docs but change between builds.
- **Release notes:** the changelog holds one entry, `v0-1-0-alpha-1`, taken from the notes of the GitHub release (contents, what is new in the build, known problems, tested hardware) and the owner's announcement text. The game's own `CHANGELOG.md` holds engineering notes ("UI/UX sprint 2, package 19"), which are not release notes and were not converted.
- **Devlog:** the eleven Riff Racers posts of the studio's devlog (11 October to 18 November 2026) live here with their images and eight trailers (owner decision 47, 2026-11-29). Text and images are copied unchanged; the MDX components became the post syntax above. The author line of the studio site is not carried over; the signature inside one post's text is. A twelfth post, `riff-racers-first-public-alpha` (1 December 2026), was written for this site from the owner's announcement package, with its own trailer (nine in all).
- **Sitemap:** `/sitemap.xml` is built from the public page list. The site is open to search engines since 2026-11-29 (`SITE.indexable`), so it lists the 42 public pages and `robots.txt` announces it; before the release it was empty. The dist gate checks that it matches the pages that are open. There is no feed of the site's own updates.
- **Banner provenance** (render, composite or concept art) is undocumented.
- **Freshness:** the register is a snapshot of 2026-11-29 and the game repository changes quickly. Re-verify before the release gate.
