# Source register

> Generated from `src/content` by `pnpm run content:register`. Do not edit by hand: change the content and regenerate.

Every public claim on the site comes from published content, and every published entry cites at least one **verified** source from the first table.
A source can be `verified` (checked and usable), `planned` (intended but not yet true) or `blocked` (must not be used publicly). Statements about what is **not** available yet, such as Steam or a date, are bound to blocked sources, so changing a source status flags every text that relied on it.
How to add or change content: [docs/content.md](content.md).

## Sources (34)

| Id | Status | Kind | Location | Source date | Checked | What it supports |
| --- | --- | --- | --- | --- | --- | --- |
| `alpha-scope` | blocked | project-brief | Work package brief (owner), 2026-11-29 | n/a | 2026-11-29 | No source says which features the Alpha will contain. Blocked until the owner confirms the Alpha scope; until then features are shown as part of the development build only. |
| `brimframe-devlog-feed` | verified | public-page | brimframe: https://brimframe.de/devlog/ and https://brimframe.de/rss.xml | n/a | 2026-11-29 | The studio's own devlog (HTTP 200) and its RSS feed (HTTP 200, eleven posts, all tagged riff-racers). Used for the title, the day and the address of each post; nothing of an article is copied. |
| `browser-build-availability` | blocked | project-brief | Work package brief (owner), 2026-11-29 | n/a | 2026-11-29 | A browser version is not confirmed. Do not state it as a platform or link it until the owner confirms it. |
| `capture-record` | verified | asset-record | brimframe: apps/brimframe/src/assets/devlog/2026-11-ui-sprint/README.md | 2026-11-18 | 2026-11-29 | The devlog images of the UI sprint are screenshots from the running game (Defold 1.14.1, Linux, debug build, input from a virtual gamepad), captured on 2026-11-18; nothing is generated or composited. The Cathedral Circuit image used here is the exception that the README names: the poster still of the showcase footage (game build main@4de82a8, race driven by the game's AI). |
| `devlog-captures-documented` | verified | asset-record | brimframe: apps/brimframe/src/assets/devlog/2026-10-cathedral-circuit, 2026-10-thunderforge and 2026-10-frostfire-run (README.md in each) | 2026-10-16 | 2026-11-29 | Screenshots from the running game, selected from the owner's capture folders. Thunderforge and Frostfire Run are native 2560 by 1440 captures converted unchanged to 1920 by 1080 WebP; no source file was modified. Used in the published devlog posts. |
| `devlog-captures-undocumented` | verified | asset-record | brimframe: apps/brimframe/src/assets/devlog/2026-10-iron-chorus and 2026-10-razorline-riot; used in content/devlog/riff-racers-iron-chorus-reworked.mdx and riff-racers-razorline-riot.mdx | 2026-10-18 | 2026-11-29 | No capture note exists for these two folders. The images are used in the published devlog posts as in-game images, and the Iron Chorus one shows the race interface. The owner confirmed on 2026-11-29 that both are real captures from the game; the capture build is not recorded. |
| `game-art-style` | verified | game-doc | riff-racers: docs/art-style.md | 2026-11-09 | 2026-11-29 | Global Riff Racers branding stays genre-neutral and Metal imagery belongs to its world. Rock, Punk, Country, Pop, Electronic, Hip-Hop, Funk, Soul and further genres can have their own worlds; none of them is confirmed. |
| `game-changelog` | verified | game-doc | riff-racers: CHANGELOG.md | 2026-11-18 | 2026-11-29 | States that no release has been published; version 0.1.0 is a demo candidate and unreleased. This is the evidence that no build is available. |
| `game-coop-doc` | verified | game-doc | riff-racers: docs/co-op-verification.md | 2026-10-09 | 2026-11-29 | The game supports Solo and two-player local co-op in one shared race, through gamepads. There is no networking, and online multiplayer is not implemented. |
| `game-difficulty-doc` | verified | game-config | riff-racers: docs/difficulty.md and game/content/foundation/difficulties.json | 2026-11-18 | 2026-11-29 | Five tiers (Warm-Up, Opening Act, Headliner, Encore, Legendary Set) with 3, 5, 7, 9 and 11 laps and twelve racers on every tier. The configuration file and the doc agree. |
| `game-distribution-doc` | verified | game-doc | riff-racers: docs/distribution.md | 2026-10-06 | 2026-11-29 | Store integration (itch.io, Steam) is optional and publishing is always a separate, explicit action. No accounts, URLs or uploads are created automatically. |
| `game-driver-portraits` | verified | asset-record | riff-racers: assets/processed/ui/drivers/ and assets/licenses/registry.json (riff-career-presentation) | 2026-11-10 | 2026-11-29 | Twelve 384 by 512 portraits, one per driver, rendered with Cycles from the game's own driver models. The licence record lists them as CC0-1.0, created for the project, with no external mesh, texture or downloaded model. |
| `game-gameplay-doc` | verified | game-doc | riff-racers: docs/gameplay.md | 2026-10-08 | 2026-11-29 | Describes the drift boost (charged by drifting, granted on release), boost pads, ramps, shortcut corridors, Groove and Amplify. Parts of it describe the earlier five-driver grid; only the mechanics are used here. |
| `game-metal-world-doc` | verified | game-doc | riff-racers: docs/worlds/metal-world-1.md | 2026-10-12 | 2026-11-29 | Metal World 1 is the five-track demo world, and the document gives each track a genre label (Metal, Thrash, Doom, Industrial, Viking and folk metal). Lengths, tempos and heights in it are not published here because they change between builds. |
| `game-racers-registry` | verified | game-config | riff-racers: game/content/racers.json | 2026-11-29 | 2026-11-29 | The single definition of the twelve drivers: permanent game id, display name and roster slot (Mika Blaze to Imani Reed). It also holds the kart definitions, which are not covered by the owner's approval yet. |
| `game-readme` | verified | game-doc | riff-racers: README.md | 2026-11-12 | 2026-11-29 | Lists what the game contains today: Metal World 1 with five tracks, interchangeable drivers and karts, difficulty tiers, and two-player local co-op. Gives the keyboard and gamepad controls and states that real controller hardware still needs testing. |
| `game-roster` | verified | game-doc | riff-racers: docs/roster.md | 2026-11-11 | 2026-11-29 | The game fixes a roster of exactly twelve drivers (decided 2026-10-17). The owner approved the names for this site on 2026-11-29; driver art, biographies and karts are not approved, and roster art maturity still differs between drivers. |
| `game-roster-doc` | verified | game-doc | riff-racers: docs/roster.md | 2026-11-11 | 2026-11-29 | Twelve drivers, each with one fixed kart (nobody can be put on another kart). All kart handling factors are identical, so the karts drive alike. Lists the art state of each driver and kart pair; the roster is stylistically mixed on purpose. |
| `game-tracks-registry` | verified | game-config | riff-racers: game/content/tracks.json | 2026-10-12 | 2026-11-29 | The five Metal World 1 tracks with their game ids and display names (Iron Chorus, Razorline Riot, Cathedral Circuit, Thunderforge, Frostfire Run), in registry order. |
| `game-version-file` | verified | game-config | riff-racers: game/core/version.lua | 2026-11-06 | 2026-11-29 | GAME_VERSION is 0.1.0 and BUILD_CHANNEL is dev. This is a development build, not a release. |
| `game-world-track-docs` | verified | game-doc | riff-racers: docs/worlds/iron-chorus.md, razorline-riot.md, cathedral-of-ash.md, machine-reign.md and frostfire-run.md | 2026-10-16 | 2026-11-29 | The named sections, hazards, jumps, shortcuts and pit lane of each Metal World 1 track, as the game's own track docs state them. Lengths, heights and lap times differ between these docs and the world doc, and the Iron Chorus doc still describes the earlier art direction, so no figures are used. |
| `itch-page` | verified | public-page | https://brimframe.itch.io/riff-racers | n/a | 2026-11-29 | The owner's public page: copy about the game and the studio, a Follow button and a development log. It offers no download. The key-art banner on this site is the page's header image. |
| `logo-record` | verified | asset-record | riff-racers: assets/licenses/RIFF-LOGO.txt | 2026-10-08 | 2026-11-29 | The logo is owner-supplied project artwork. The game's note covers the game and asserts no public redistribution licence; the owner approved its public use on this website on 2026-11-29. |
| `owner-a07-decisions` | verified | owner-statement | Owner message, 2026-11-29 | n/a | 2026-11-29 | Driver detail pages show the short biography only; the long biographies wait until the owner declares them canon. The twelve karts are listed with name and driver and no image until the owner supplies or approves renderings. |
| `owner-a08-decisions` | verified | owner-statement | Owner message, 2026-11-29 | n/a | 2026-11-29 | Press downloads: the logo, the key art and the game screenshots, not the driver portraits. No video for now. The only press contact is the link to BrimFrame's imprint. |
| `owner-alpha-progress` | verified | owner-statement | Owner message, 2026-11-29 | n/a | 2026-11-29 | The owner said on 2026-11-29 that the Alpha is in progress. The owner hopes to finish it within about a week; that is a hope and not a confirmed date, so no date is published. |
| `owner-approval` | verified | owner-statement | Owner message, 2026-11-29 | n/a | 2026-11-29 | The owner approved the logo, the itch.io banner and the Cathedral Circuit capture for public use on this website. |
| `owner-capture-approval` | verified | owner-statement | Owner message, 2026-11-29 | n/a | 2026-11-29 | The owner said more captures may be used on the site, including captures of the tracks. Used: one capture per track from the BrimFrame devlog assets, unchanged. |
| `owner-driver-profiles` | verified | owner-statement | Owner message, 2026-11-29 (editorial draft dated 2026-10-29) | 2026-10-29 | 2026-11-29 | The owner supplied German driver profiles for use with the drivers. Only three kinds of text are published, translated to English: the short website biography, the nickname and the music genre. Lore, relationships, quotes, goals, weaknesses and colours are not published; the draft calls them proposals that are not canon yet. |
| `owner-portrait-approval` | verified | owner-statement | Owner message, 2026-11-29 | n/a | 2026-11-29 | The owner asked to use what the game repository already has for the driver images. The portraits found there are used unchanged; the owner also said the art is not final. |
| `owner-roster-approval` | verified | owner-statement | Owner message, 2026-11-29 | n/a | 2026-11-29 | The owner approved the twelve drivers for the public site and noted that the art is not final yet. Only the names are published: no biography, no image and no kart is covered by this approval. |
| `project-brief` | verified | project-brief | Work package brief (owner), 2026-11-29 | n/a | 2026-11-29 | Alpha, Beta and a final demo are target milestones, not promised dates. itch.io comes first; Steam and a browser version only after they are actually confirmed. The brand is genre-neutral and Metal World 1 is the first world. |
| `release-dates` | blocked | project-brief | Work package brief (owner), 2026-11-29 | n/a | 2026-11-29 | No date for the Alpha, the Beta or the final demo is confirmed. Do not state or imply one. |
| `steam-availability` | blocked | project-brief | Work package brief (owner), 2026-11-29 | n/a | 2026-11-29 | Steam is not confirmed. Do not state it as a platform or link it until the owner confirms it. |

## Claims that must not be made (4)

Blocked and planned sources. No published entry may cite them as evidence; only a `blockedBy` list may name a blocked source, to say a thing is still unconfirmed.

- `alpha-scope` (blocked): No source says which features the Alpha will contain. Blocked until the owner confirms the Alpha scope; until then features are shown as part of the development build only.
- `browser-build-availability` (blocked): A browser version is not confirmed. Do not state it as a platform or link it until the owner confirms it.
- `release-dates` (blocked): No date for the Alpha, the Beta or the final demo is confirmed. Do not state or imply one.
- `steam-availability` (blocked): Steam is not confirmed. Do not state it as a platform or link it until the owner confirms it.

## Published content and its sources

| Entry | Text or name | Sources | Relies on unconfirmed |
| --- | --- | --- | --- |
| `copy/alpha-driver-note` | Whether this driver is part of the Alpha is not confirmed. | `project-brief` | `alpha-scope` |
| `copy/alpha-scope-note` | Which of these features the Alpha will contain is not confirmed. | `project-brief` | `alpha-scope` |
| `copy/alpha-track-note` | Whether this track is part of the Alpha is not confirmed. | `project-brief` | `alpha-scope` |
| `copy/audience` | If you like arcade racers that reward a clean line, this is for you. I | `game-coop-doc`, `itch-page` | - |
| `copy/captures-note` | The captures are from earlier development builds. The look of the game | `devlog-captures-documented`, `devlog-captures-undocumented`, `game-art-style` | - |
| `copy/changelog-intro` | Release notes appear here for every official release, with its version | `project-brief` | - |
| `copy/changelog-until` | Until a release exists, the roadmap shows what is planned and the devl | `project-brief` | - |
| `copy/circuits` | Every circuit is designed to feel different, not just visually but in  | `itch-page` | - |
| `copy/devlog-intro` | The studio writes the devlog and keeps it on its own site. These are i | `brimframe-devlog-feed`, `project-brief` | - |
| `copy/distribution-note` | itch.io comes first. Steam and a browser version are not confirmed. | `project-brief`, `game-distribution-doc` | `steam-availability`, `browser-build-availability` |
| `copy/download-follow` | The best way to hear about it is to follow the game on {{link:itch-io\ | `itch-page` | - |
| `copy/driver-status` | This driver is in the development version of the game. {{release:alpha | `game-racers-registry`, `game-roster-doc` | - |
| `copy/drivers-art-note` | The driver art is still a work in progress. | `owner-roster-approval` | - |
| `copy/drivers-intro` | The field has exactly twelve drivers. Each one comes with a music styl | `game-roster`, `owner-driver-profiles` | - |
| `copy/features-intro` | These features are built in the development version of the game. {{rel | `game-readme`, `game-gameplay-doc`, `game-difficulty-doc`, `game-coop-doc` | - |
| `copy/footer-note` | A solo project under BrimFrame. | `itch-page` | - |
| `copy/goal` | The goal is simple: races that are easy to understand, hard to master, | `itch-page` | - |
| `copy/hero-lead` | Races that are easy to understand and hard to master, on tracks that e | `itch-page` | - |
| `copy/in-development` | Currently in development. | `itch-page`, `game-version-file` | - |
| `copy/itch-first` | itch.io is the first distribution target. | `project-brief`, `game-distribution-doc` | - |
| `copy/kart-handling` | In the current development build every kart handles the same. The kart | `game-roster-doc` | - |
| `copy/kart-image-note` | No approved image of this kart exists yet. | `owner-a07-decisions` | - |
| `copy/kart-pairing` | Each driver has one fixed kart. Nobody can drive another driver's kart | `game-roster-doc`, `game-racers-registry` | - |
| `copy/lead` | Riff Racers is a fast arcade racing game built around speed, heavy mus | `itch-page` | - |
| `copy/limit-change` | Anything described here can still change before a release. | `project-brief`, `itch-page` | - |
| `copy/limit-gamepad` | Gamepad support has not been tested on real controllers yet. | `game-readme` | - |
| `copy/media-intro` | Screenshots, key art and the logo of Riff Racers. Each image names whe | `owner-approval`, `project-brief` | - |
| `copy/press-built-with` | Defold and Blender | `itch-page` | - |
| `copy/press-contact` | For press enquiries, use the contact details in {{link:brimframe-impri | `owner-a08-decisions` | - |
| `copy/press-genre` | Arcade racing game | `itch-page` | - |
| `copy/press-usage` | Please credit BrimFrame. The screenshots are from development builds a | `owner-a08-decisions` | - |
| `copy/roadmap-intro` | The milestones ahead are targets, not promises. | `project-brief` | - |
| `copy/studio` | It is a solo project under {{link:brimframe-studio}}, made with Defold | `itch-page` | - |
| `copy/track-status` | This track is in the development version of the game. {{release:alpha} | `game-tracks-registry`, `game-metal-world-doc`, `game-readme` | - |
| `copy/updates-changelog` | The changelog lists what an official release contains. | `project-brief` | - |
| `copy/updates-devlog` | The devlog tells how the game is made. The studio writes it and keeps  | `brimframe-devlog-feed` | - |
| `copy/updates-roadmap` | The roadmap shows what is planned. Milestones are targets, not promise | `project-brief` | - |
| `copy/worlds-intro` | Riff Racers is built around music worlds. Each world has its own genre | `project-brief`, `game-art-style` | - |
| `copy/worlds-more` | Other genres are possible. No other world is confirmed yet. | `game-art-style` | - |
| `worlds/metal-world-1` | Metal World 1 | `game-metal-world-doc`, `game-tracks-registry`, `game-art-style`, `game-world-track-docs` | - |
| `tracks/iron-chorus` | Iron Chorus | `game-tracks-registry`, `game-metal-world-doc`, `game-world-track-docs` | - |
| `tracks/razorline-riot` | Razorline Riot | `game-tracks-registry`, `game-metal-world-doc`, `game-world-track-docs` | - |
| `tracks/cathedral-circuit` | Cathedral Circuit | `game-tracks-registry`, `game-metal-world-doc`, `game-world-track-docs` | - |
| `tracks/thunderforge` | Thunderforge | `game-tracks-registry`, `game-metal-world-doc`, `game-world-track-docs` | - |
| `tracks/frostfire-run` | Frostfire Run | `game-tracks-registry`, `game-metal-world-doc`, `game-world-track-docs` | - |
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
| `karts/hard-rock-kart` | Hard Rock Kart | `game-racers-registry`, `game-roster-doc`, `owner-a07-decisions` | - |
| `karts/pulse-kart` | Pulse Kart | `game-racers-registry`, `game-roster-doc`, `owner-a07-decisions` | - |
| `karts/backroad-kart` | Backroad Kart | `game-racers-registry`, `game-roster-doc`, `owner-a07-decisions` | - |
| `karts/indie-pop-kart` | Indie Pop Kart | `game-racers-registry`, `game-roster-doc`, `owner-a07-decisions` | - |
| `karts/dance-fusion-kart` | Dance Fusion Kart | `game-racers-registry`, `game-roster-doc`, `owner-a07-decisions` | - |
| `karts/drum-bass-kart` | Drum & Bass Kart | `game-racers-registry`, `game-roster-doc`, `owner-a07-decisions` | - |
| `karts/punk-rock-kart` | Punk Rock Kart | `game-racers-registry`, `game-roster-doc`, `owner-a07-decisions` | - |
| `karts/italo-disco-kart` | Italo Disco Kart | `game-racers-registry`, `game-roster-doc`, `owner-a07-decisions` | - |
| `karts/latin-pop-kart` | Latin Pop Kart | `game-racers-registry`, `game-roster-doc`, `owner-a07-decisions` | - |
| `karts/lofi-kart` | Lo-fi Kart | `game-racers-registry`, `game-roster-doc`, `owner-a07-decisions` | - |
| `karts/percussion-kart` | Percussion Kart | `game-racers-registry`, `game-roster-doc`, `owner-a07-decisions` | - |
| `karts/neo-soul-kart` | Neo Soul Kart | `game-racers-registry`, `game-roster-doc`, `owner-a07-decisions` | - |
| `features/drift-boost` | Drift boost | `game-gameplay-doc`, `game-readme` | - |
| `features/boost-pads-ramps` | Boost pads, ramps and shortcuts | `game-gameplay-doc`, `game-readme` | - |
| `features/groove-amplify` | Groove and Amplify | `game-gameplay-doc`, `game-readme` | - |
| `features/difficulty-tiers` | Five difficulty tiers | `game-difficulty-doc` | - |
| `features/full-field` | A full field | `game-difficulty-doc`, `game-racers-registry` | - |
| `features/local-coop` | Two-player local co-op | `game-coop-doc`, `game-readme` | - |
| `features/keyboard-gamepad` | Keyboard and gamepad | `game-readme`, `game-gameplay-doc` | - |
| `releases/alpha` | Alpha | `project-brief`, `game-changelog`, `game-distribution-doc` | - |
| `releases/beta` | Beta | `project-brief`, `game-changelog` | - |
| `releases/final-demo` | Final demo | `project-brief`, `game-changelog` | - |
| `roadmap/alpha` | alpha | `project-brief`, `owner-alpha-progress` | - |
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
| `media/track-iron-chorus` | media/tracks/iron-chorus.webp | `devlog-captures-undocumented`, `owner-capture-approval` | - |
| `media/track-razorline-riot` | media/tracks/razorline-riot.webp | `devlog-captures-undocumented`, `owner-capture-approval` | - |
| `media/track-cathedral-circuit` | media/tracks/cathedral-circuit.webp | `devlog-captures-documented`, `owner-capture-approval` | - |
| `media/track-thunderforge` | media/tracks/thunderforge.webp | `devlog-captures-documented`, `owner-capture-approval` | - |
| `media/track-frostfire-run` | media/tracks/frostfire-run.webp | `devlog-captures-documented`, `owner-capture-approval` | - |
| `media/track-iron-chorus-amp-canyon` | media/tracks/iron-chorus-amp-canyon.webp | `devlog-captures-undocumented`, `owner-capture-approval` | - |
| `media/track-iron-chorus-backstage-cut` | media/tracks/iron-chorus-backstage-cut.webp | `devlog-captures-undocumented`, `owner-capture-approval` | - |
| `media/track-iron-chorus-service-lane` | media/tracks/iron-chorus-service-lane.webp | `devlog-captures-undocumented`, `owner-capture-approval` | - |
| `media/track-razorline-riot-knife-alley` | media/tracks/razorline-riot-knife-alley.webp | `devlog-captures-undocumented`, `owner-capture-approval` | - |
| `media/track-razorline-riot-razor-bridge` | media/tracks/razorline-riot-razor-bridge.webp | `devlog-captures-undocumented`, `owner-capture-approval` | - |
| `media/track-razorline-riot-catwalk-jump` | media/tracks/razorline-riot-catwalk-jump.webp | `devlog-captures-undocumented`, `owner-capture-approval` | - |
| `media/track-cathedral-circuit-grand-apse` | media/tracks/cathedral-circuit-grand-apse.webp | `devlog-captures-documented`, `owner-capture-approval` | - |
| `media/track-cathedral-circuit-cloister-cut` | media/tracks/cathedral-circuit-cloister-cut.webp | `devlog-captures-documented`, `owner-capture-approval` | - |
| `media/track-cathedral-circuit-broken-gallery` | media/tracks/cathedral-circuit-broken-gallery.webp | `devlog-captures-documented`, `owner-capture-approval` | - |
| `media/track-thunderforge-lightning-climb` | media/tracks/thunderforge-lightning-climb.webp | `devlog-captures-documented`, `owner-capture-approval` | - |
| `media/track-thunderforge-broken-bridge` | media/tracks/thunderforge-broken-bridge.webp | `devlog-captures-documented`, `owner-capture-approval` | - |
| `media/track-thunderforge-furnace-cut` | media/tracks/thunderforge-furnace-cut.webp | `devlog-captures-documented`, `owner-capture-approval` | - |
| `media/track-frostfire-run-dragons-maw` | media/tracks/frostfire-run-dragons-maw.webp | `devlog-captures-documented`, `owner-capture-approval` | - |
| `media/track-frostfire-run-hellfire-leap` | media/tracks/frostfire-run-hellfire-leap.webp | `devlog-captures-documented`, `owner-capture-approval` | - |
| `media/track-frostfire-run-glacier-cut` | media/tracks/frostfire-run-glacier-cut.webp | `devlog-captures-documented`, `owner-capture-approval` | - |
| `faqs/what` | What is Riff Racers? | `itch-page` | - |
| `faqs/who` | Who makes it? | `itch-page` | - |
| `faqs/tech` | What is it made with? | `itch-page` | - |
| `faqs/play` | Can I play it? | `game-changelog`, `project-brief` | `release-dates` |
| `faqs/follow` | How do I follow it? | `itch-page` | - |
| `faqs/steam` | Is it on Steam, or in the browser? | `project-brief`, `game-distribution-doc` | `steam-availability`, `browser-build-availability` |
| `devlog/riff-racers-beyond-the-finish-line-championship-career` | Beyond the Finish Line – Building Championships and a Racing Career in Riff Racers | `brimframe-devlog-feed` | - |
| `devlog/riff-racers-frostfire-run` | Riff Racers – Building Frostfire Run | `brimframe-devlog-feed` | - |
| `devlog/riff-racers-into-the-cathedral` | Riff Racers Devlog: Into the Cathedral | `brimframe-devlog-feed` | - |
| `devlog/riff-racers-iron-chorus-reworked` | Iron Chorus: From Demo Track to Real Circuit | `brimframe-devlog-feed` | - |
| `devlog/riff-racers-razorline-riot` | Razorline Riot – Faster, Tighter, Meaner | `brimframe-devlog-feed` | - |
| `devlog/riff-racers-road-to-first-demo` | Riff Racers: The Road to the First Demo | `brimframe-devlog-feed` | - |
| `devlog/riff-racers-the-grid-fights-back` | The Grid Fights Back – Making Racing AI Feel Alive | `brimframe-devlog-feed` | - |
| `devlog/riff-racers-the-interface-joins-the-race` | The Interface Joins the Race – Fixing the Riff Racers UI in One Week | `brimframe-devlog-feed` | - |
| `devlog/riff-racers-thunderforge` | Thunderforge – When a Track Starts to Feel Like a Place | `brimframe-devlog-feed` | - |
| `devlog/riff-racers-under-the-hood` | Under the Hood: How I’m Building Riff Racers | `brimframe-devlog-feed` | - |
| `devlog/riff-racers-when-the-weather-changes-the-race` | Riff Racers – When the Weather Changes the Race | `brimframe-devlog-feed` | - |

135 published entries.

## Assets that ship (36)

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
| `track-cathedral-circuit-broken-gallery` | `src/assets/media/tracks/cathedral-circuit-broken-gallery.webp` | owner-supplied | owner, 2026-11-29, website | - | `devlog-captures-documented`, `owner-capture-approval` |
| `track-cathedral-circuit-cloister-cut` | `src/assets/media/tracks/cathedral-circuit-cloister-cut.webp` | owner-supplied | owner, 2026-11-29, website | - | `devlog-captures-documented`, `owner-capture-approval` |
| `track-cathedral-circuit-grand-apse` | `src/assets/media/tracks/cathedral-circuit-grand-apse.webp` | owner-supplied | owner, 2026-11-29, website | - | `devlog-captures-documented`, `owner-capture-approval` |
| `track-cathedral-circuit` | `src/assets/media/tracks/cathedral-circuit.webp` | owner-supplied | owner, 2026-11-29, website | - | `devlog-captures-documented`, `owner-capture-approval` |
| `track-frostfire-run-dragons-maw` | `src/assets/media/tracks/frostfire-run-dragons-maw.webp` | owner-supplied | owner, 2026-11-29, website | - | `devlog-captures-documented`, `owner-capture-approval` |
| `track-frostfire-run-glacier-cut` | `src/assets/media/tracks/frostfire-run-glacier-cut.webp` | owner-supplied | owner, 2026-11-29, website | - | `devlog-captures-documented`, `owner-capture-approval` |
| `track-frostfire-run-hellfire-leap` | `src/assets/media/tracks/frostfire-run-hellfire-leap.webp` | owner-supplied | owner, 2026-11-29, website | - | `devlog-captures-documented`, `owner-capture-approval` |
| `track-frostfire-run` | `src/assets/media/tracks/frostfire-run.webp` | owner-supplied | owner, 2026-11-29, website | - | `devlog-captures-documented`, `owner-capture-approval` |
| `track-iron-chorus-amp-canyon` | `src/assets/media/tracks/iron-chorus-amp-canyon.webp` | owner-supplied | owner, 2026-11-29, website | - | `devlog-captures-undocumented`, `owner-capture-approval` |
| `track-iron-chorus-backstage-cut` | `src/assets/media/tracks/iron-chorus-backstage-cut.webp` | owner-supplied | owner, 2026-11-29, website | - | `devlog-captures-undocumented`, `owner-capture-approval` |
| `track-iron-chorus-service-lane` | `src/assets/media/tracks/iron-chorus-service-lane.webp` | owner-supplied | owner, 2026-11-29, website | - | `devlog-captures-undocumented`, `owner-capture-approval` |
| `track-iron-chorus` | `src/assets/media/tracks/iron-chorus.webp` | owner-supplied | owner, 2026-11-29, website | - | `devlog-captures-undocumented`, `owner-capture-approval` |
| `track-razorline-riot-catwalk-jump` | `src/assets/media/tracks/razorline-riot-catwalk-jump.webp` | owner-supplied | owner, 2026-11-29, website | - | `devlog-captures-undocumented`, `owner-capture-approval` |
| `track-razorline-riot-knife-alley` | `src/assets/media/tracks/razorline-riot-knife-alley.webp` | owner-supplied | owner, 2026-11-29, website | - | `devlog-captures-undocumented`, `owner-capture-approval` |
| `track-razorline-riot-razor-bridge` | `src/assets/media/tracks/razorline-riot-razor-bridge.webp` | owner-supplied | owner, 2026-11-29, website | - | `devlog-captures-undocumented`, `owner-capture-approval` |
| `track-razorline-riot` | `src/assets/media/tracks/razorline-riot.webp` | owner-supplied | owner, 2026-11-29, website | - | `devlog-captures-undocumented`, `owner-capture-approval` |
| `track-thunderforge-broken-bridge` | `src/assets/media/tracks/thunderforge-broken-bridge.webp` | owner-supplied | owner, 2026-11-29, website | - | `devlog-captures-documented`, `owner-capture-approval` |
| `track-thunderforge-furnace-cut` | `src/assets/media/tracks/thunderforge-furnace-cut.webp` | owner-supplied | owner, 2026-11-29, website | - | `devlog-captures-documented`, `owner-capture-approval` |
| `track-thunderforge-lightning-climb` | `src/assets/media/tracks/thunderforge-lightning-climb.webp` | owner-supplied | owner, 2026-11-29, website | - | `devlog-captures-documented`, `owner-capture-approval` |
| `track-thunderforge` | `src/assets/media/tracks/thunderforge.webp` | owner-supplied | owner, 2026-11-29, website | - | `devlog-captures-documented`, `owner-capture-approval` |

## Release state (3)

| Release | Phase | State | Version | Date | Platforms | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| `alpha` | alpha | upcoming | - | none | none | - |
| `beta` | beta | upcoming | - | none | none | - |
| `final-demo` | demo | upcoming | - | none | none | - |

