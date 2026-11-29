# Source register

> Generated from `src/content` by `pnpm run content:register`. Do not edit by hand: change the content and regenerate.

Every public claim on the site comes from published content, and every published entry cites at least one **verified** source from the first table.
A source can be `verified` (checked and usable), `planned` (intended but not yet true) or `blocked` (must not be used publicly). Statements about what is **not** available yet, such as Steam or a date, are bound to blocked sources, so changing a source status flags every text that relied on it.
How to add or change content: [docs/content.md](content.md).

## Sources (20)

| Id | Status | Kind | Location | Source date | Checked | What it supports |
| --- | --- | --- | --- | --- | --- | --- |
| `browser-build-availability` | blocked | project-brief | Work package brief (owner), 2026-11-29 | n/a | 2026-11-29 | A browser version is not confirmed. Do not state it as a platform or link it until the owner confirms it. |
| `capture-record` | verified | asset-record | brimframe: apps/brimframe/src/assets/devlog/2026-11-ui-sprint/README.md | 2026-11-18 | 2026-11-29 | Screenshots from the running game (Defold 1.14.1, Linux, debug build, input from a virtual gamepad), captured on 2026-11-18. Nothing is generated or composited. |
| `game-art-style` | verified | game-doc | riff-racers: docs/art-style.md | 2026-11-09 | 2026-11-29 | Global Riff Racers branding stays genre-neutral and Metal imagery belongs to its world. Rock, Punk, Country, Pop, Electronic, Hip-Hop, Funk, Soul and further genres can have their own worlds; none of them is confirmed. |
| `game-changelog` | verified | game-doc | riff-racers: CHANGELOG.md | 2026-11-18 | 2026-11-29 | States that no release has been published; version 0.1.0 is a demo candidate and unreleased. This is the evidence that no build is available. |
| `game-distribution-doc` | verified | game-doc | riff-racers: docs/distribution.md | 2026-10-06 | 2026-11-29 | Store integration (itch.io, Steam) is optional and publishing is always a separate, explicit action. No accounts, URLs or uploads are created automatically. |
| `game-driver-portraits` | verified | asset-record | riff-racers: assets/processed/ui/drivers/ and assets/licenses/registry.json (riff-career-presentation) | 2026-11-10 | 2026-11-29 | Twelve 384 by 512 portraits, one per driver, rendered with Cycles from the game's own driver models. The licence record lists them as CC0-1.0, created for the project, with no external mesh, texture or downloaded model. |
| `game-metal-world-doc` | verified | game-doc | riff-racers: docs/worlds/metal-world-1.md | 2026-10-12 | 2026-11-29 | Metal World 1 is the five-track demo world, and the document gives each track a genre label (Metal, Thrash, Doom, Industrial, Viking and folk metal). Lengths, tempos and heights in it are not published here because they change between builds. |
| `game-racers-registry` | verified | game-config | riff-racers: game/content/racers.json | 2026-11-29 | 2026-11-29 | The single definition of the twelve drivers: permanent game id, display name and roster slot (Mika Blaze to Imani Reed). It also holds the kart definitions, which are not covered by the owner's approval yet. |
| `game-roster` | verified | game-doc | riff-racers: docs/roster.md | 2026-11-11 | 2026-11-29 | The game fixes a roster of exactly twelve drivers (decided 2026-10-17). The owner approved the names for this site on 2026-11-29; driver art, biographies and karts are not approved, and roster art maturity still differs between drivers. |
| `game-tracks-registry` | verified | game-config | riff-racers: game/content/tracks.json | 2026-10-12 | 2026-11-29 | The five Metal World 1 tracks with their game ids and display names (Iron Chorus, Razorline Riot, Cathedral Circuit, Thunderforge, Frostfire Run), in registry order. |
| `game-version-file` | verified | game-config | riff-racers: game/core/version.lua | 2026-11-06 | 2026-11-29 | GAME_VERSION is 0.1.0 and BUILD_CHANNEL is dev. This is a development build, not a release. |
| `itch-page` | verified | public-page | https://brimframe.itch.io/riff-racers | n/a | 2026-11-29 | The owner's public page: copy about the game and the studio, a Follow button and a development log. It offers no download. The key-art banner on this site is the page's header image. |
| `logo-record` | verified | asset-record | riff-racers: assets/licenses/RIFF-LOGO.txt | 2026-10-08 | 2026-11-29 | The logo is owner-supplied project artwork. The game's note covers the game and asserts no public redistribution licence; the owner approved its public use on this website on 2026-11-29. |
| `owner-approval` | verified | owner-statement | Owner message, 2026-11-29 | n/a | 2026-11-29 | The owner approved the logo, the itch.io banner and the Cathedral Circuit capture for public use on this website. |
| `owner-driver-profiles` | verified | owner-statement | Owner message, 2026-11-29 (editorial draft dated 2026-10-29) | 2026-10-29 | 2026-11-29 | The owner supplied German driver profiles for use with the drivers. Only three kinds of text are published, translated to English: the short website biography, the nickname and the music genre. Lore, relationships, quotes, goals, weaknesses and colours are not published; the draft calls them proposals that are not canon yet. |
| `owner-portrait-approval` | verified | owner-statement | Owner message, 2026-11-29 | n/a | 2026-11-29 | The owner asked to use what the game repository already has for the driver images. The portraits found there are used unchanged; the owner also said the art is not final. |
| `owner-roster-approval` | verified | owner-statement | Owner message, 2026-11-29 | n/a | 2026-11-29 | The owner approved the twelve drivers for the public site and noted that the art is not final yet. Only the names are published: no biography, no image and no kart is covered by this approval. |
| `project-brief` | verified | project-brief | Work package brief (owner), 2026-11-29 | n/a | 2026-11-29 | Alpha, Beta and a final demo are target milestones, not promised dates. itch.io comes first; Steam and a browser version only after they are actually confirmed. The brand is genre-neutral and Metal World 1 is the first world. |
| `release-dates` | blocked | project-brief | Work package brief (owner), 2026-11-29 | n/a | 2026-11-29 | No date for the Alpha, the Beta or the final demo is confirmed. Do not state or imply one. |
| `steam-availability` | blocked | project-brief | Work package brief (owner), 2026-11-29 | n/a | 2026-11-29 | Steam is not confirmed. Do not state it as a platform or link it until the owner confirms it. |

## Claims that must not be made (3)

Blocked and planned sources. No published entry may cite them as evidence; only a `blockedBy` list may name a blocked source, to say a thing is still unconfirmed.

- `browser-build-availability` (blocked): A browser version is not confirmed. Do not state it as a platform or link it until the owner confirms it.
- `release-dates` (blocked): No date for the Alpha, the Beta or the final demo is confirmed. Do not state or imply one.
- `steam-availability` (blocked): Steam is not confirmed. Do not state it as a platform or link it until the owner confirms it.

## Published content and its sources

| Entry | Text or name | Sources | Relies on unconfirmed |
| --- | --- | --- | --- |
| `copy/circuits` | Every circuit is designed to feel different, not just visually but in  | `itch-page` | - |
| `copy/distribution-note` | itch.io comes first. Steam and a browser version are not confirmed. | `project-brief`, `game-distribution-doc` | `steam-availability`, `browser-build-availability` |
| `copy/download-follow` | The best way to hear about it is to follow the game on {{link:itch-io\ | `itch-page` | - |
| `copy/drivers-art-note` | The driver art is still a work in progress. | `owner-roster-approval` | - |
| `copy/drivers-intro` | The field has exactly twelve drivers. Each one comes with a music styl | `game-roster`, `owner-driver-profiles` | - |
| `copy/footer-note` | A solo project under BrimFrame. | `itch-page` | - |
| `copy/goal` | The goal is simple: races that are easy to understand, hard to master, | `itch-page` | - |
| `copy/in-development` | Currently in development. | `itch-page`, `game-version-file` | - |
| `copy/itch-first` | itch.io is the first distribution target. | `project-brief`, `game-distribution-doc` | - |
| `copy/lead` | Riff Racers is a fast arcade racing game built around speed, heavy mus | `itch-page` | - |
| `copy/roadmap-intro` | The milestones ahead are targets, not promises. | `project-brief` | - |
| `copy/studio` | It is a solo project under {{link:brimframe-studio}}, made with Defold | `itch-page` | - |
| `copy/worlds-intro` | Riff Racers is built around music worlds. Each world has its own genre | `project-brief`, `game-art-style` | - |
| `copy/worlds-more` | Other genres are possible. No other world is confirmed yet. | `game-art-style` | - |
| `worlds/metal-world-1` | Metal World 1 | `game-metal-world-doc`, `game-tracks-registry`, `game-art-style` | - |
| `tracks/iron-chorus` | Iron Chorus | `game-tracks-registry`, `game-metal-world-doc` | - |
| `tracks/razorline-riot` | Razorline Riot | `game-tracks-registry`, `game-metal-world-doc` | - |
| `tracks/cathedral-circuit` | Cathedral Circuit | `game-tracks-registry`, `game-metal-world-doc` | - |
| `tracks/thunderforge` | Thunderforge | `game-tracks-registry`, `game-metal-world-doc` | - |
| `tracks/frostfire-run` | Frostfire Run | `game-tracks-registry`, `game-metal-world-doc` | - |
| `drivers/mika-blaze` | Mika Blaze | `game-racers-registry`, `game-roster`, `owner-roster-approval`, `owner-driver-profiles` | - |
| `drivers/kira-pulse` | Kira Pulse | `game-racers-registry`, `game-roster`, `owner-roster-approval`, `owner-driver-profiles` | - |
| `drivers/tex-rivers` | Tex Rivers | `game-racers-registry`, `game-roster`, `owner-roster-approval`, `owner-driver-profiles` | - |
| `drivers/nia-solara` | Nia Solara | `game-racers-registry`, `game-roster`, `owner-roster-approval`, `owner-driver-profiles` | - |
| `drivers/rhythm-kaur` | Rhythm Kaur | `game-racers-registry`, `game-roster`, `owner-roster-approval`, `owner-driver-profiles` | - |
| `drivers/zoe-volt` | Zoe Volt | `game-racers-registry`, `game-roster`, `owner-roster-approval`, `owner-driver-profiles` | - |
| `drivers/jax-monroe` | Jax Monroe | `game-racers-registry`, `game-roster`, `owner-roster-approval`, `owner-driver-profiles` | - |
| `drivers/luca-moretti` | Luca Moretti | `game-racers-registry`, `game-roster`, `owner-roster-approval`, `owner-driver-profiles` | - |
| `drivers/leo-cruz` | Leo Cruz | `game-racers-registry`, `game-roster`, `owner-roster-approval`, `owner-driver-profiles` | - |
| `drivers/sage-chen` | Sage Chen | `game-racers-registry`, `game-roster`, `owner-roster-approval`, `owner-driver-profiles` | - |
| `drivers/valen-koa` | Valen Koa | `game-racers-registry`, `game-roster`, `owner-roster-approval`, `owner-driver-profiles` | - |
| `drivers/imani-reed` | Imani Reed | `game-racers-registry`, `game-roster`, `owner-roster-approval`, `owner-driver-profiles` | - |
| `releases/alpha` | Alpha | `project-brief`, `game-changelog`, `game-distribution-doc` | - |
| `releases/beta` | Beta | `project-brief`, `game-changelog` | - |
| `releases/final-demo` | Final demo | `project-brief`, `game-changelog` | - |
| `roadmap/alpha` | alpha | `project-brief` | - |
| `roadmap/beta` | beta | `project-brief` | - |
| `roadmap/final-demo` | demo | `project-brief` | - |
| `media/key-art-banner` | brand/riff-racers-itch-banner.png | `itch-page`, `owner-approval` | - |
| `media/logo` | brand/riff-racers-logo.png | `logo-record`, `owner-approval` | - |
| `media/social-card` | brand/riff-racers-social-card.jpg | `itch-page`, `owner-approval` | - |
| `media/cathedral-circuit-race-hud` | media/cathedral-circuit-race-hud.webp | `capture-record`, `owner-approval` | - |
| `media/driver-mika-blaze` | media/drivers/mika-blaze.png | `game-driver-portraits`, `owner-portrait-approval` | - |
| `media/driver-kira-pulse` | media/drivers/kira-pulse.png | `game-driver-portraits`, `owner-portrait-approval` | - |
| `media/driver-tex-rivers` | media/drivers/tex-rivers.png | `game-driver-portraits`, `owner-portrait-approval` | - |
| `media/driver-nia-solara` | media/drivers/nia-solara.png | `game-driver-portraits`, `owner-portrait-approval` | - |
| `media/driver-rhythm-kaur` | media/drivers/rhythm-kaur.png | `game-driver-portraits`, `owner-portrait-approval` | - |
| `media/driver-zoe-volt` | media/drivers/zoe-volt.png | `game-driver-portraits`, `owner-portrait-approval` | - |
| `media/driver-jax-monroe` | media/drivers/jax-monroe.png | `game-driver-portraits`, `owner-portrait-approval` | - |
| `media/driver-luca-moretti` | media/drivers/luca-moretti.png | `game-driver-portraits`, `owner-portrait-approval` | - |
| `media/driver-leo-cruz` | media/drivers/leo-cruz.png | `game-driver-portraits`, `owner-portrait-approval` | - |
| `media/driver-sage-chen` | media/drivers/sage-chen.png | `game-driver-portraits`, `owner-portrait-approval` | - |
| `media/driver-valen-koa` | media/drivers/valen-koa.png | `game-driver-portraits`, `owner-portrait-approval` | - |
| `media/driver-imani-reed` | media/drivers/imani-reed.png | `game-driver-portraits`, `owner-portrait-approval` | - |
| `faqs/what` | What is Riff Racers? | `itch-page` | - |
| `faqs/who` | Who makes it? | `itch-page` | - |
| `faqs/tech` | What is it made with? | `itch-page` | - |
| `faqs/play` | Can I play it? | `game-changelog`, `project-brief` | `release-dates` |
| `faqs/follow` | How do I follow it? | `itch-page` | - |
| `faqs/steam` | Is it on Steam, or in the browser? | `project-brief`, `game-distribution-doc` | `steam-availability`, `browser-build-availability` |

60 published entries.

## Assets that ship (16)

| Media | File | Licence | Approval | Derived from | Sources |
| --- | --- | --- | --- | --- | --- |
| `cathedral-circuit-race-hud` | `src/assets/media/cathedral-circuit-race-hud.webp` | owner-supplied | owner, 2026-11-29, website | - | `capture-record`, `owner-approval` |
| `driver-imani-reed` | `src/assets/media/drivers/imani-reed.png` | cc0-1.0 | owner, 2026-11-29, website | - | `game-driver-portraits`, `owner-portrait-approval` |
| `driver-jax-monroe` | `src/assets/media/drivers/jax-monroe.png` | cc0-1.0 | owner, 2026-11-29, website | - | `game-driver-portraits`, `owner-portrait-approval` |
| `driver-kira-pulse` | `src/assets/media/drivers/kira-pulse.png` | cc0-1.0 | owner, 2026-11-29, website | - | `game-driver-portraits`, `owner-portrait-approval` |
| `driver-leo-cruz` | `src/assets/media/drivers/leo-cruz.png` | cc0-1.0 | owner, 2026-11-29, website | - | `game-driver-portraits`, `owner-portrait-approval` |
| `driver-luca-moretti` | `src/assets/media/drivers/luca-moretti.png` | cc0-1.0 | owner, 2026-11-29, website | - | `game-driver-portraits`, `owner-portrait-approval` |
| `driver-mika-blaze` | `src/assets/media/drivers/mika-blaze.png` | cc0-1.0 | owner, 2026-11-29, website | - | `game-driver-portraits`, `owner-portrait-approval` |
| `driver-nia-solara` | `src/assets/media/drivers/nia-solara.png` | cc0-1.0 | owner, 2026-11-29, website | - | `game-driver-portraits`, `owner-portrait-approval` |
| `driver-rhythm-kaur` | `src/assets/media/drivers/rhythm-kaur.png` | cc0-1.0 | owner, 2026-11-29, website | - | `game-driver-portraits`, `owner-portrait-approval` |
| `driver-sage-chen` | `src/assets/media/drivers/sage-chen.png` | cc0-1.0 | owner, 2026-11-29, website | - | `game-driver-portraits`, `owner-portrait-approval` |
| `driver-tex-rivers` | `src/assets/media/drivers/tex-rivers.png` | cc0-1.0 | owner, 2026-11-29, website | - | `game-driver-portraits`, `owner-portrait-approval` |
| `driver-valen-koa` | `src/assets/media/drivers/valen-koa.png` | cc0-1.0 | owner, 2026-11-29, website | - | `game-driver-portraits`, `owner-portrait-approval` |
| `driver-zoe-volt` | `src/assets/media/drivers/zoe-volt.png` | cc0-1.0 | owner, 2026-11-29, website | - | `game-driver-portraits`, `owner-portrait-approval` |
| `key-art-banner` | `src/assets/brand/riff-racers-itch-banner.png` | owner-supplied | owner, 2026-11-29, website | - | `itch-page`, `owner-approval` |
| `logo` | `src/assets/brand/riff-racers-logo.png` | owner-supplied | owner, 2026-11-29, website | - | `logo-record`, `owner-approval` |
| `social-card` | `src/assets/brand/riff-racers-social-card.jpg` | owner-supplied | owner, 2026-11-29, website | `key-art-banner` | `itch-page`, `owner-approval` |

## Release state (3)

| Release | Phase | State | Version | Date | Platforms | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| `alpha` | alpha | upcoming | - | none | none | - |
| `beta` | beta | upcoming | - | none | none | - |
| `final-demo` | demo | upcoming | - | none | none | - |

