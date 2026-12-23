# Rebranding: Riff Racers becomes Riffcharged Racing

- Date: 2026-12-22
- Status: **DONE**, pushed on 2026-12-23 with the owner's go. The new address is canonical since the same day; the
  redirect of the old one is open.
- Input: the owner's brief and the rebranding package v1.0.

## What changed

- **Name** in every current text: titles, descriptions, header, footer, home, game, worlds, drivers, roadmap (name only),
  FAQ, download, media, press kit, devlog and changelog overview, structured data, Open Graph.
- **Artwork:** logo in the header and on the start page, key art as the start page hero (three supplied WebP sizes, cropped
  to the driver on phones), social card, favicon and touch icon. The key art is labelled as promotional artwork, not a
  screenshot.
- **Links:** itch.io points to `/riffcharged-racing`. Press downloads are named `riffcharged-racing-*`; `render.yaml`
  redirects the old names.
- **One origin:** scripts and tests read the address from the site settings, so the later host switch is two lines.

## What keeps the former name, and why

| Where                                                                                   | Why                                                                                        |
| --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| 13 devlog posts: text, titles, addresses, image names, itch links                       | Historical originals. The itch.io address in them redirects (`formerUrl` in `site.ts`)     |
| Devlog intro, post note, FAQ, press kit                                                 | Say on purpose that the game was formerly called Riff Racers                               |
| Iron Chorus image texts, Razorline Riot description                                     | Describe a RIFF RACERS sign that is really in the picture and in the current build         |
| `riff-racers.brimframe.de`                                                              | In use until the redirect service takes it over; only in the hosting files and docs        |
| Repository and package name, Render service, source register, the consent opt-out value | Technical or a record of what was checked. Changing the opt-out value would forget choices |

## Checks

All on the final state, in copies of the repository: types, lint, format, unit tests, build, both dist gates, the Firefox
and consent suite (411 tests), the same pages in Chromium, 15 outside links, Render's schema. The host switch was rehearsed
in a copy with the build, unit tests and both dist gates.

- **HTML budget:** the media page has about 100 bytes left of its 80 KB in the production build (it had 500 before). The
  first version of the new image texts was over it and would have failed the deploy, so they were shortened. The next
  image on that page needs a decision about the budget.
- **`devlog:check`** exits with 2, as it did before the change: the studio's feed has no posts.
- **Not tested:** WebKit (cannot run here, decision 62), and anything on Render itself, including the `*` in the middle of
  the redirect for old press-kit file names.
