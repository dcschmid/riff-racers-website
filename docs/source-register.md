# Source register

> Generated from `src/content` by `pnpm run content:register`. Do not edit by hand: change the content and regenerate.

Every public claim on the site comes from published content, and every published entry cites at least one **verified** source from the first table.
A source can be `verified` (checked and usable), `planned` (intended but not yet true) or `blocked` (must not be used publicly). Statements about what is **not** available yet, such as Steam or a date, are bound to blocked sources, so changing a source status flags every text that relied on it.
How to add or change content: [docs/content.md](content.md).

## Sources (72)

| Id | Status | Kind | Location | Source date | Checked | What it supports |
| --- | --- | --- | --- | --- | --- | --- |
| `alpha-scope` | verified | owner-statement | Owner message with the Alpha announcement package, 2026-12-01 | n/a | 2026-12-01 | The owner's announcement text for the Alpha (0.1.0-alpha.1) lists what it contains: the five tracks of the first metal world, the twelve drivers with their karts, single races, the World Championship and My Racing Career, five difficulty levels, pit stops, rain and snow, drift boosts, the Groove meter, Riff Rewind and local two-player co-op. |
| `brimframe-devlog-assets` | verified | asset-record | brimframe: apps/brimframe/src/content/devlog/riff-racers-*.mdx and apps/brimframe/src/assets/devlog/ | 2026-11-18 | 2026-11-29 | The eleven published Riff Racers posts of the studio's devlog (11 October to 18 November 2026) with the images and trailer posters they use. Posts and images were copied unchanged except for the translation of the MDX components; the capture notes (README.md) in the image folders record how the captures were made, where they exist. |
| `brimframe-devlog-feed` | verified | public-page | brimframe: https://brimframe.de/devlog/ and https://brimframe.de/rss.xml | n/a | 2026-11-29 | The studio's own devlog (HTTP 200) and its RSS feed (HTTP 200, eleven posts, all tagged riff-racers). Used as a release-gate comparison: a post that appears there but not here is reported by `pnpm run devlog:check`. |
| `browser-build-availability` | blocked | project-brief | Work package brief (owner), 2026-11-29 | n/a | 2026-11-29 | A browser version is not confirmed. Do not state it as a platform or link it until the owner confirms it. |
| `capture-record` | verified | asset-record | brimframe: apps/brimframe/src/assets/devlog/2026-11-ui-sprint/README.md | 2026-11-18 | 2026-11-29 | The devlog images of the UI sprint are screenshots from the running game (Defold 1.14.1, Linux, debug build, input from a virtual gamepad), captured on 2026-11-18; nothing is generated or composited. The Cathedral Circuit image used here is the exception that the README names: the poster still of the showcase footage (game build main@4de82a8, race driven by the game's AI). |
| `captures-0-3-0-alpha-1` | verified | asset-record | riff-racers: docs/releases/0.3.0-alpha.1/rc-manifest.json | 2026-12-30 | 2026-12-30 | Screenshots of the running game taken on 2026-12-30 on Linux with a free debug camera. The source fingerprint of the build equals the released version. Nothing is generated, retouched or composited. Camera, checksums and alt texts are kept in the media register of the owner. The approval is recorded separately (owner-metal-world-refresh). |
| `captures-0-3-2-alpha` | verified | asset-record | riff-racers: docs/releases/0.3.2-alpha/rc-manifest.json | 2026-12-31 | 2026-12-31 | Pictures of the running game taken on 2026-12-31 on Linux with a free camera, with the models, tracks and driving code of the released version. Portraits, kart pictures and group pictures are staged: drivers and karts were placed on the road. The race pictures are frames of real races between computer-driven karts. Nothing is generated, retouched or composited. |
| `devlog-captures-documented` | verified | asset-record | brimframe: apps/brimframe/src/assets/devlog/2026-10-cathedral-circuit, 2026-10-thunderforge and 2026-10-frostfire-run (README.md in each) | 2026-10-16 | 2026-11-29 | Screenshots from the running game, selected from the owner's capture folders. Thunderforge and Frostfire Run are native 2560 by 1440 captures converted unchanged to 1920 by 1080 WebP; no source file was modified. Used in the published devlog posts. |
| `devlog-captures-undocumented` | verified | asset-record | brimframe: apps/brimframe/src/assets/devlog/2026-10-iron-chorus and 2026-10-razorline-riot; used in content/devlog/riff-racers-iron-chorus-reworked.mdx and riff-racers-razorline-riot.mdx | 2026-10-18 | 2026-11-29 | No capture note exists for these two folders. The images are used in the published devlog posts as in-game images, and the Iron Chorus one shows the race interface. The owner confirmed on 2026-11-29 that both are real captures from the game; the capture build is not recorded. |
| `game-ai-temperaments` | verified | game-config | riff-racers: game/content/foundation/personalities.json | 2026-12-30 | 2026-12-31 | One set of values per driver (attack, defence, corners, drift, patience, mistakes, rain, snow, grudge and more). They steer only the decisions of computer-driven karts, never the kart. The six fixed pairs are in rivalry.json (seeds). Also the nicknames, as game/content/driver_bios.lua shows them in the driver selection. |
| `game-art-style` | verified | game-doc | riff-racers: docs/art-style.md | 2026-11-09 | 2026-11-29 | Global Riff Racers branding stays genre-neutral and Metal imagery belongs to its world. Rock, Punk, Country, Pop, Electronic, Hip-Hop, Funk, Soul and further genres can have their own worlds; none of them is confirmed. |
| `game-changelog` | verified | game-doc | riff-racers: CHANGELOG.md | 2026-11-18 | 2026-11-29 | States that no release has been published; version 0.1.0 is a demo candidate and unreleased. This is the evidence that no build is available. |
| `game-coop-doc` | verified | game-doc | riff-racers: docs/co-op-verification.md | 2026-10-09 | 2026-11-29 | The game supports Solo and two-player local co-op in one shared race, through gamepads. There is no networking, and online multiplayer is not implemented. |
| `game-difficulty-doc` | verified | game-config | riff-racers: docs/difficulty.md and game/content/foundation/difficulties.json | 2026-11-18 | 2026-11-29 | Five tiers (Warm-Up, Opening Act, Headliner, Encore, Legendary Set) with 3, 5, 7, 9 and 11 laps and twelve racers on every tier. The configuration file and the doc agree. |
| `game-distribution-doc` | verified | game-doc | riff-racers: docs/distribution.md | 2026-10-06 | 2026-11-29 | Store integration (itch.io, Steam) is optional and publishing is always a separate, explicit action. No accounts, URLs or uploads are created automatically. |
| `game-driver-portraits` | verified | asset-record | riff-racers: assets/processed/ui/drivers/ and assets/licenses/registry.json (riff-career-presentation) | 2026-12-30 | 2026-12-31 | Twelve 384 by 512 portraits, one per driver, rendered with Cycles from the driver models the game has used since 0.3.1-alpha.1. The licence record lists them as project originals, all rights reserved, with no external mesh, texture or downloaded model. |
| `game-forma-racers` | verified | game-doc | riff-racers: docs/forma-racers.md | 2026-12-30 | 2026-12-31 | How the twelve driver and kart models came into the game on 2026-12-30: the fixed pairs, the 25 animations of every driver, the clips of every kart, and Daniel Stormforge with The Iron Valkyrie in slot 02 instead of the earlier driver. |
| `game-gameplay-doc` | verified | game-doc | riff-racers: docs/gameplay.md | 2026-10-08 | 2026-11-29 | Describes the drift boost (charged by drifting, granted on release), boost pads, ramps, shortcut corridors, Groove and Amplify. Parts of it describe the earlier five-driver grid; only the mechanics are used here. |
| `game-metal-world-doc` | verified | game-doc | riff-racers: docs/worlds/metal-world-1.md | 2026-12-29 | 2026-12-30 | Metal World 1 is the five-track demo world, and the document gives each track a genre label (Metal, Thrash, Doom, Industrial, Viking and folk metal). Lengths, tempos and heights in it are not published here because they change between builds. |
| `game-racers-registry` | verified | game-config | riff-racers: game/content/racers.json | 2026-12-30 | 2026-12-31 | The single definition of the twelve drivers: permanent game id, display name and roster slot (Mika Blaze to Imani Reed, with Daniel Stormforge in slot 02 since 0.3.1-alpha.1). It also holds the twelve kart definitions and the fixed pairs. |
| `game-readme` | verified | game-doc | riff-racers: README.md | 2026-11-12 | 2026-11-29 | Lists what the game contains today: Metal World 1 with five tracks, interchangeable drivers and karts, difficulty tiers, and two-player local co-op. Gives the keyboard and gamepad controls and states that real controller hardware still needs testing. |
| `game-roster` | verified | game-doc | riff-racers: docs/roster.md | 2026-11-11 | 2026-11-29 | The game fixes a roster of exactly twelve drivers (decided 2026-10-17). The owner approved the names for this site on 2026-11-29; driver art, biographies and karts are not approved, and roster art maturity still differs between drivers. |
| `game-roster-doc` | verified | game-doc | riff-racers: docs/roster.md | 2026-11-11 | 2026-11-29 | Twelve drivers, each with one fixed kart (nobody can be put on another kart). All kart handling factors are identical, so the karts drive alike. Lists the art state of each driver and kart pair; the roster is stylistically mixed on purpose. |
| `game-sprint-5-plan` | verified | project-brief | riff-racers: Owner's Sprint 5 brief and work packages (not public); progress in docs/engineering/gameplay-sprint-5/ | 2026-12-01 | 2026-12-06 | Sprint 5 covers driving feel, tyre wear and pit strategy by race length, individual AI pit strategies, pit advice that says when, why and which tyre, shortcuts and jumps as risk and reward, the five difficulty tiers and natural race variation without scripted drama. It names Sprint 7 rivalry reactions, Sprint 8 the pit strategy overhaul, Sprint 9 a longer Riff Rewind. |
| `game-sprint-6-plan` | verified | project-brief | Owner's Sprint 6 package, version 3 (not public), 2026-12-02 | 2026-12-02 | 2026-12-06 | Sprint 6 reworks the five Metal World tracks: per track two risky shortcuts, two optional jumps with a safe way round, at least four hazards with a visual warning, twelve reachable pit bays with their own entry and exit, at least two overtaking zones, and crowds, grandstands and pit areas in each track's style. Names in it are drafts. |
| `game-track-data` | verified | game-config | riff-racers: game/worlds/metal/**/track.json, game/content/foundation/weather.json | 2026-12-30 | 2026-12-31 | The generated data of each track: its hazards (kind, side and timing), routes, ramps, landing zones and ice zones, and the weather each track can have. Four tracks have rain and no snow, Frostfire Run has snow and no rain, Cathedral Circuit has no heavy rain, and Thunderforge has the largest share of storms. No numbers are used on the site. |
| `game-tracks-registry` | verified | game-config | riff-racers: game/content/tracks.json | 2026-12-29 | 2026-12-30 | The five Metal World 1 tracks with their game ids and display names (Iron Chorus, Razorline Riot, Cathedral Circuit, Thunderforge, Frostfire Run), in registry order, with the one-line description and the difficulty of each track as 0.3.0-alpha.1 shows them. |
| `game-version-file` | verified | game-config | riff-racers: game/core/version.lua | 2026-11-06 | 2026-11-29 | GAME_VERSION is 0.1.0 and BUILD_CHANNEL is dev. This is a development build, not a release. |
| `game-world-track-docs` | verified | game-doc | riff-racers: docs/worlds/iron-chorus.md, razorline-riot.md, cathedral-of-ash.md, machine-reign.md and frostfire-run.md | 2026-12-30 | 2026-12-30 | The named sections, hazards, jumps, shortcuts and pit lane of each Metal World 1 track, as the game's own track docs state them for 0.3.0-alpha.1. Lengths, heights and lap times change between builds and differ between these docs and the world doc, so no figures are used. |
| `github-0-2-0-alpha-1-release` | verified | public-page | https://github.com/dcschmid/riff-racers/releases/tag/v0.2.0-alpha.1 | n/a | 2026-12-06 | The public release page "Riff Racers 0.2.0-alpha.1 - Desktop Release Update (Windows, Linux, macOS)", published on 2026-12-06 (20:51 UTC) as a pre-release. New: the game icon on every platform, macOS builds for Apple Silicon and Intel (untested on real Macs, not signed or notarized, so macOS may block the first start), and handling and racing fixes from Sprint 5. Saves of 0.1.0-alpha.1 still load. |
| `github-0-3-0-alpha-1-release` | verified | public-page | https://github.com/dcschmid/riff-racers/releases/tag/v0.3.0-alpha.1 | n/a | 2026-12-30 | The public release page "Riffcharged Racing 0.3.0-alpha.1 - New Name, Five Rebuilt Tracks (Windows, Linux, macOS)", published on 2026-12-30 (10:41 UTC) as a pre-release. It lists the shortcuts, jumps and hazards of each track, the fixes, the known issues, and what was tested: the Windows and macOS builds were never started. |
| `github-0-3-1-alpha-1-release` | verified | public-page | https://github.com/dcschmid/riff-racers/releases/tag/v0.3.1-alpha.1 | n/a | 2026-12-31 | The public release page "Riffcharged Racing 0.3.1-alpha.1 — Twelve New Drivers and Karts (Windows, Linux, macOS)", published on 2026-12-30 as a pre-release: twelve new driver and kart models with 25 animations each, Daniel Stormforge and The Iron Valkyrie in slot 02, new portraits. The Windows and macOS builds were never started. |
| `github-0-3-2-alpha-release` | verified | public-page | https://github.com/dcschmid/riff-racers/releases/tag/v0.3.2-alpha | n/a | 2026-12-31 | The public release page "Riffcharged Racing 0.3.2-alpha — New Track Pictures (Windows, Linux, macOS)", published on 2026-12-31 as a pre-release: new track pictures in the menus, everything else as in 0.3.1-alpha.1. The Windows and macOS builds were never started. |
| `github-alpha-release` | verified | public-page | https://github.com/dcschmid/riff-racers/releases/tag/v0.1.0-alpha.1 | n/a | 2026-12-01 | The public release page "Riff Racers 0.1.0-alpha.1 - Public Alpha Demo", published on 2026-11-30 (20:58 UTC) and marked as a pre-release. It has the release notes (contents, what is new in this build, tested hardware, known issues, feedback, how AI was used) and the Windows and Linux 64-bit builds with their SHA-256 checksums. |
| `itch-0-3-0-download` | verified | public-page | https://brimframe.itch.io/riffcharged-racing | n/a | 2026-12-30 | On 2026-12-30 the page lists four files of version 0.3.0-alpha.1, uploaded between 10:15 and 10:19 UTC, for Windows, Linux, macOS on Apple Silicon and macOS on Intel. The files still carry the names of the earlier uploads (riff-racers-windows.zip and so on). |
| `itch-0-3-2-download` | verified | public-page | https://brimframe.itch.io/riffcharged-racing | n/a | 2026-12-31 | On 2026-12-31 the page lists four files of version 0.3.2-alpha, uploaded at 08:58 and 08:59 UTC, for Windows, Linux, macOS on Apple Silicon and macOS on Intel. |
| `itch-alpha-download` | verified | public-page | https://brimframe.itch.io/riff-racers | n/a | 2026-12-01 | The page lists "downloadable game for Windows and Linux", with riff-racers-windows.zip (143 MB) and riff-racers-linux.zip (149 MB), both version 0.1.0-alpha.1. Its AI disclosure reads "AI Assisted: Code, Graphics, Sounds, Text" (updated by the owner on 2026-12-01). |
| `itch-macos-download` | verified | public-page | https://brimframe.itch.io/riff-racers | n/a | 2026-12-06 | On 2026-12-06 the page lists four files of version 0.2.0-alpha.1, uploaded between 20:37 and 20:39 UTC: riff-racers-windows.zip, riff-racers-linux.zip, riff-racers-macos-arm64.zip and riff-racers-macos-intel.zip. |
| `itch-page` | verified | public-page | https://brimframe.itch.io/riffcharged-racing | n/a | 2026-12-30 | The owner's public page: copy about the game and the studio, a Follow button and a development log. It offers the Alpha download (0.3.0-alpha.1 for Windows, Linux and macOS). The page was renamed on 2026-12-22; its old address, brimframe.itch.io/riff-racers, redirects to it (HTTP 302). |
| `logo-record` | verified | asset-record | riff-racers: assets/licenses/RIFF-LOGO.txt | 2026-10-08 | 2026-11-29 | The logo is owner-supplied project artwork. The game's note covers the game and asserts no public redistribution licence; the owner approved its public use on this website on 2026-11-29. |
| `owner-a07-decisions` | verified | owner-statement | Owner message, 2026-11-29 | n/a | 2026-11-29 | Driver detail pages show the short biography only; the long biographies wait until the owner declares them canon. The twelve karts are listed with name and driver and no image until the owner supplies or approves renderings. Both parts were replaced by later approvals of 2026-12-31 (pictures of the karts, long profiles). |
| `owner-a08-decisions` | verified | owner-statement | Owner message, 2026-11-29 | n/a | 2026-11-29 | Press downloads: the logo, the key art and the game screenshots, not the driver portraits. No video for now. The only press contact is the link to BrimFrame's imprint. |
| `owner-alpha-progress` | verified | owner-statement | Owner message, 2026-11-29 | n/a | 2026-11-29 | The owner said on 2026-11-29 that the Alpha is in progress. The owner hopes to finish it within about a week; that is a hope and not a confirmed date, so no date is published. |
| `owner-alpha-release` | verified | owner-statement | Owner message with the Alpha announcement package, 2026-12-01 | n/a | 2026-12-01 | The owner said on 2026-12-01 that the Alpha demo (version 0.1.0-alpha.1) is released and supplied the announcement package: the devlog text, 39 captures with captions and alt text, the cover and the trailer. This covers the first-public-Alpha post, its images, the trailer, its wording about testing, known problems and feedback, and the release of the Alpha for Windows and Linux on itch.io. |
| `owner-approval` | verified | owner-statement | Owner message, 2026-11-29 | n/a | 2026-11-29 | The owner approved the logo, the itch.io banner and the Cathedral Circuit capture for public use on this website. |
| `owner-capture-approval` | verified | owner-statement | Owner message, 2026-11-29 | n/a | 2026-11-29 | The owner said more captures may be used on the site, including captures of the tracks. Used: one capture per track from the BrimFrame devlog assets, unchanged. |
| `owner-controller-confirmation` | verified | owner-statement | Owner message, 2026-11-30 | n/a | 2026-11-30 | The owner said on 2026-11-30 that gamepad (controller) support is in the game and confirmed. The game's README (2026-11-12) still says real controller hardware needs testing; the owner's statement is newer. Which controllers were used was not stated, so the site names none. |
| `owner-devlog-migration` | verified | owner-statement | Owner messages, 2026-11-29 | n/a | 2026-11-29 | The owner decided to keep the eleven Riff Racers devlog posts in this repository, to take the click-to-load video embed from BrimFrame, and asked for the migration. This covers the posts, their images and the trailer links. |
| `owner-driver-profiles` | verified | owner-statement | Owner message, 2026-11-29 (editorial draft dated 2026-10-29) | 2026-10-29 | 2026-11-29 | The owner supplied German driver profiles for use with the drivers. Only three kinds of text are published, translated to English: the short website biography, the nickname and the music genre. Lore, relationships, quotes, goals, weaknesses and colours are not published; the draft calls them proposals that are not canon yet. |
| `owner-driver-profiles-en` | verified | owner-statement | Package Meet the Drivers v1.1, reference/bios, twelve files (owner message 2026-12-31) | 2026-12-30 | 2026-12-31 | Long profiles of the twelve drivers: character, driving style, strength, weakness, goal, biography, friends and rivals, quote. The driver pages use an edited, shorter version. The draft calls the texts proposals; the owner approved them for the website on 2026-12-31. |
| `owner-final-pictures-order` | verified | owner-statement | Owner message, 2026-12-31 | n/a | 2026-12-31 | The owner asked to replace the old key art with the invented drivers in the press kit, on the media page and in the post about the new name, and to bring the press downloads up to date with the current drivers and the current tracks. |
| `owner-image-rights` | verified | owner-statement | Owner message, 2026-11-29 | n/a | 2026-11-29 | The owner confirmed that the header image of the devlog post "Under the Hood" may be published as it is, although it shows a third party's band artwork (a shirt and a poster). This is the owner's statement; no licence or permission from the band or its rights holders was supplied or checked. |
| `owner-meet-the-drivers-approval` | verified | owner-statement | Owner message, 2026-12-31 | n/a | 2026-12-31 | The owner approved the new pictures and the trailer, gave the address of the published YouTube video and asked for it to be built into the pages. |
| `owner-meet-the-drivers-order` | verified | owner-statement | Owner message with the package Meet the Drivers v1.1, 2026-12-31 | n/a | 2026-12-31 | The owner confirmed that the drivers, karts and animations are complete, named Daniel Stormforge as driver 02 and ordered new pictures and texts for both websites. The order prepares them locally. It is not an approval to publish: every picture still needs the approval line in its media record. |
| `owner-metal-world-refresh` | verified | owner-statement | Owner messages, 2026-12-30 | n/a | 2026-12-30 | The owner reviewed the 29 new captures of 0.3.0-alpha.1 one by one and then gave one approval for the whole refresh: the devlog post, the texts of the worlds and track pages, the page descriptions and the new captures, on the site and as press downloads. The same day the owner decided that the driver portraits are all rights reserved. |
| `owner-metal-world-video` | verified | owner-statement | Owner message, 2026-12-30 | n/a | 2026-12-30 | The owner asked for the full-lap video at the top of the Metal World page in place of the picture and in the devlog post about the rebuilt tracks, and for captures of the current version in place of the older ones on the game and download pages, live at once. |
| `owner-portrait-approval` | verified | owner-statement | Owner message, 2026-11-29 | n/a | 2026-11-29 | The owner asked to use what the game repository already has for the driver images. The portraits found there are used unchanged; the owner also said the art is not final. |
| `owner-rebranding-2026-12` | verified | owner-statement | Owner brief for the rebranding and rebranding package v1.0, 2026-12-22 | n/a | 2026-12-22 | The game formerly called Riff Racers is now Riffcharged Racing, tagline "Fueled by Music. Driven by Speed.". Same game, new name and artwork. The owner supplied the logo, key art, social card and icons for this website. The key art is promotional: its drivers and karts are not exact pictures of the models in the game. |
| `owner-rebranding-devlog` | verified | owner-statement | Owner message with the devlog text, 2026-12-23; also in the rebranding package v1.0 | n/a | 2026-12-23 | The owner supplied the text of the post. The section "What this means for you" was added from what was checked on 2026-12-23: the old website and itch.io addresses redirect, the Alpha builds up to 0.2.0-alpha.1 carry the former name, and their update check asks itch.io for the former address, which answers "invalid game". |
| `owner-roadmap-2026-12` | verified | owner-statement | Owner brief for the roadmap overhaul, 2026-12-06 | n/a | 2026-12-06 | The owner's roadmap of 2026-12-06: 35 sprints in five phases, a target version per sprint from Sprint 05, the milestones, the planned scope (10 worlds of 5 tracks with 4 layouts, 12 drivers, 5 DLC), itch.io as the only planned store, native Linux, Windows and macOS later. Sprint 05 is in development (owner, same day). No dates. |
| `owner-roadmap-content-2026-12` | verified | owner-statement | Owner brief "Public Roadmap Content Enhancement", 2026-12-06 | n/a | 2026-12-06 | The owner's follow-up brief of 2026-12-06: an overview and planned highlights per sprint, the names of worlds 02 to 10, and the owner's own example highlights for Sprints 05, 06, 14, 17 and 27 to 30. Plans, not promises: no dates, prices or released features. Track names exist for Metal World only. |
| `owner-roadmap-plan` | verified | owner-statement | Owner message, 2026-11-30 | n/a | 2026-11-30 | The owner listed on 2026-11-30 the planned focus areas of Beta (four) and of the final demo (six). Superseded on 2026-12-06 by the full sprint roadmap (owner-roadmap-2026-12), which also publishes the sprint numbers. |
| `owner-roster-approval` | verified | owner-statement | Owner message, 2026-11-29 | n/a | 2026-11-29 | The owner approved the twelve drivers for the public site and noted that the art is not final yet. Only the names are published: no biography, no image and no kart is covered by this approval. |
| `owner-sprint-5-devlog` | verified | owner-statement | Owner message with the devlog package after Sprint 5, 2026-12-06 | n/a | 2026-12-06 | The owner supplied the text of the post "Making Every Lap Count" on 2026-12-06: the handling, shortcut, pit-stop and fairness work of Sprint 5, and that the free Alpha can be downloaded for macOS as well as Linux and Windows. No images came with it; the lead image is an approved Alpha capture already on the site. |
| `owner-sprint-6-release` | verified | owner-statement | Owner messages, 2026-12-30; recorded in docs/releases/0.3.0-alpha.1 of the game repository | n/a | 2026-12-30 | On 2026-12-30 the owner declared Sprint 06 complete, approved the upload of 0.3.0-alpha.1 to itch.io and asked for the release to be entered on this site. Nothing was said about the start of Sprint 07, so it stays planned. |
| `owner-sprint-6-start` | verified | owner-statement | Owner message, 2026-12-07 | n/a | 2026-12-07 | After 0.2.0-alpha.1 shipped on 2026-12-06, the owner said that Sprint 05 is released, that Sprint 06 is now in development, and that the site should name Windows, Linux and macOS as the platforms of the Alpha. |
| `owner-track-maps` | verified | owner-statement | Owner message and image files, 2026-12-02 | n/a | 2026-12-02 | The owner supplied an isometric overview image for each of the five Alpha tracks and asked for them on the track pages. How the images were produced is not recorded. Used: the forward view of each track, cropped (the empty bars at the bottom of Thunderforge and Razorline Riot removed), scaled to 1920 px wide and converted to WebP. The reverse views and the bird's-eye views are not used. |
| `project-brief` | verified | project-brief | Work package brief (owner), 2026-11-29 | n/a | 2026-11-29 | Alpha, Beta and a final demo are target milestones, not promised dates. itch.io comes first; Steam and a browser version only after they are actually confirmed. The brand is genre-neutral and Metal World 1 is the first world. |
| `release-dates` | blocked | project-brief | Work package brief (owner), 2026-11-29 | n/a | 2026-11-29 | No date for the Alpha, the Beta or the final demo is confirmed. Do not state or imply one. |
| `steam-availability` | blocked | project-brief | Work package brief (owner), 2026-11-29 | n/a | 2026-11-29 | Steam is not confirmed. Do not state it as a platform or link it until the owner confirms it. |
| `youtube-meet-the-drivers-trailer` | verified | public-page | https://www.youtube.com/watch?v=QO1eRpcDmX0 | 2026-12-31 | 2026-12-31 | Published on 2026-12-31 on the BrimFrame channel, public, 2 minutes: the twelve drivers with their karts in roster order, then races on all five tracks. Title as published: "Riffcharged Racing — Meet the Drivers \| Official Driver Reveal Trailer". |
| `youtube-metal-world-full-laps` | verified | public-page | https://www.youtube.com/watch?v=ayrF6YsC6Fg | 2026-12-30 | 2026-12-30 | Published on 2026-12-30 on the BrimFrame channel, public, 8 minutes 57 seconds: one complete lap on each of the five tracks, driven by the game's AI in traffic, with a few extra shots after each lap. Title as published: "Riffcharged Racing \| 5 Full Laps on All 5 Metal World Tracks \| Alpha Gameplay". |

## Claims that must not be made (3)

Blocked and planned sources. No published entry may cite them as evidence; only a `blockedBy` list may name a blocked source, to say a thing is still unconfirmed.

- `browser-build-availability` (blocked): A browser version is not confirmed. Do not state it as a platform or link it until the owner confirms it.
- `release-dates` (blocked): No date for the Alpha, the Beta or the final demo is confirmed. Do not state or imply one.
- `steam-availability` (blocked): Steam is not confirmed. Do not state it as a platform or link it until the owner confirms it.

## Published content and its sources

| Entry | Text or name | Sources | Relies on unconfirmed |
| --- | --- | --- | --- |
| `copy/alpha-scope-note` | All of these features are in the Alpha. | `alpha-scope`, `owner-alpha-release` | - |
| `copy/audience` | If you like arcade racers that reward a clean line, this is for you. I | `game-coop-doc`, `itch-page` | - |
| `copy/captures-note` | The screenshots here show version 0.3.2-alpha with the current drivers | `captures-0-3-2-alpha`, `game-art-style` | - |
| `copy/changelog-intro` | Release notes appear here for every official release, with its version | `project-brief` | - |
| `copy/changelog-until` | Until a release exists, the roadmap shows what is planned and the devl | `project-brief` | - |
| `copy/circuits` | Each circuit drives differently: some tracks are wide and fast, others | `itch-page` | - |
| `copy/devlog-intro` | How Riffcharged Racing is made, told in posts from development, newest | `owner-devlog-migration`, `project-brief`, `owner-rebranding-2026-12` | - |
| `copy/devlog-post-note` | This post shows the game on the day it was written. Older posts call t | `owner-devlog-migration`, `project-brief`, `owner-rebranding-2026-12` | - |
| `copy/distribution-note` | The Alpha runs on Windows, Linux and macOS. You can get it on itch.io, | `owner-roadmap-2026-12`, `itch-alpha-download`, `owner-sprint-6-start` | - |
| `copy/download-follow` | The best way to hear about it is to follow the game on {{link:itch-io\ | `itch-page` | - |
| `copy/driver-computer-note` | These habits apply when the computer is at the wheel. When you drive,  | `game-ai-temperaments`, `game-roster-doc` | - |
| `copy/driver-pair-note` | The game puts the twelve drivers into six pairs. If two partners touch | `game-ai-temperaments` | - |
| `copy/drivers-intro` | Twelve drivers, each with their own music style. | `game-roster`, `owner-driver-profiles` | - |
| `copy/features-intro` | Here is what the game can do so far. {{release:alpha}} | `game-readme`, `game-gameplay-doc`, `game-difficulty-doc`, `game-coop-doc`, `alpha-scope` | - |
| `copy/footer-note` | A solo project under BrimFrame. | `itch-page` | - |
| `copy/goal` | The aim is races that are easy to understand, hard to master and good  | `itch-page` | - |
| `copy/hero-lead` | Races that are easy to understand and hard to master, on tracks that e | `itch-page` | - |
| `copy/in-development` | Currently in development. | `itch-page`, `game-version-file` | - |
| `copy/itch-first` | The only place to get the game for now. | `owner-roadmap-2026-12`, `project-brief`, `game-distribution-doc` | - |
| `copy/kart-handling` | In the current development build every kart handles the same. The kart | `game-roster-doc` | - |
| `copy/kart-image-note` | There is no picture of this kart yet. | `owner-a07-decisions` | - |
| `copy/kart-pairing` | Each driver has one fixed kart. Nobody can drive another driver's kart | `game-roster-doc`, `game-racers-registry` | - |
| `copy/lead` | Riffcharged Racing is a fast arcade racing game built around speed and | `itch-page` | - |
| `copy/limit-change` | Anything described here can still change before a release. | `project-brief`, `itch-page` | - |
| `copy/media-intro` | Screenshots, drivers, key art and the logo of Riffcharged Racing. Unde | `owner-approval`, `project-brief` | - |
| `copy/metal-world-championship` | The World Championship in the Alpha starts on Iron Chorus, the easiest | `game-tracks-registry`, `alpha-scope` | - |
| `copy/metal-world-older-pictures` | Pictures from earlier builds stay in the {{route:devlog\|devlog posts} | `owner-approval`, `project-brief` | - |
| `copy/metal-world-overviews` | Every track from above, captured in version 0.3.2-alpha. Each picture  | `captures-0-3-2-alpha` | - |
| `copy/metal-world-rebuilt` | All five tracks were rebuilt for this version. Each one has at least t | `github-0-3-0-alpha-1-release`, `game-world-track-docs` | - |
| `copy/metal-world-scenery` | Each track has a concert stage of its own. On Razorline Riot it stands | `game-world-track-docs` | - |
| `copy/press-built-with` | Defold and Blender | `itch-page` | - |
| `copy/press-contact` | For press enquiries, use the contact details in {{link:brimframe-impri | `owner-a08-decisions` | - |
| `copy/press-genre` | Arcade racing game | `itch-page` | - |
| `copy/press-usage` | Please credit BrimFrame. The screenshots are from development builds a | `owner-a08-decisions` | - |
| `copy/roadmap-disclaimer` | All upcoming releases, features and target versions are subject to cha | `owner-roadmap-2026-12` | `release-dates` |
| `copy/roadmap-intro` | From the first lap to a whole racing universe. | `owner-roadmap-2026-12` | - |
| `copy/roadmap-lead` | Follow the development of Riffcharged Racing, discover upcoming releas | `owner-roadmap-2026-12` | - |
| `copy/roadmap-scope` | These figures describe the planned scope of the finished game and its  | `owner-roadmap-2026-12` | - |
| `copy/roadmap-versions` | From Sprint 05 on, every sprint has its own planned release version. V | `owner-roadmap-2026-12` | - |
| `copy/studio` | It is a solo project under {{link:brimframe-studio}}, made with Defold | `itch-page` | - |
| `copy/tagline` | Fueled by Music. Driven by Speed. | `owner-rebranding-2026-12` | - |
| `copy/track-hazards-note` | Every hazard shows a warning before it acts, and part of the road alwa | `game-world-track-docs`, `github-0-3-0-alpha-1-release` | - |
| `copy/track-jumps-note` | Every jump is optional. There is always a way past it on the road. | `game-world-track-docs`, `github-0-3-0-alpha-1-release` | - |
| `copy/updates-changelog` | The changelog lists what an official release contains. | `project-brief` | - |
| `copy/updates-devlog` | The devlog tells how the game is made, one post at a time. | `owner-devlog-migration` | - |
| `copy/updates-roadmap` | The roadmap shows what is planned. Milestones are targets, not promise | `project-brief` | - |
| `copy/worlds-intro` | Riffcharged Racing is built around music worlds. Each world has its ow | `project-brief`, `game-art-style` | - |
| `copy/worlds-lead` | Every world in Riffcharged Racing starts with a kind of music. The sta | `project-brief`, `game-world-track-docs` | - |
| `copy/worlds-more` | More music worlds are planned. They are early ideas, so themes and ord | `owner-roadmap-2026-12`, `owner-roadmap-content-2026-12` | - |
| `worlds/metal-world` | Metal World | `game-metal-world-doc`, `game-tracks-registry`, `game-art-style`, `game-world-track-docs`, `youtube-metal-world-full-laps`, `owner-metal-world-video` | - |
| `tracks/iron-chorus` | Iron Chorus | `game-tracks-registry`, `game-metal-world-doc`, `game-world-track-docs`, `owner-metal-world-refresh`, `game-track-data` | - |
| `tracks/razorline-riot` | Razorline Riot | `game-tracks-registry`, `game-metal-world-doc`, `game-world-track-docs`, `owner-metal-world-refresh`, `game-track-data` | - |
| `tracks/cathedral-circuit` | Cathedral Circuit | `game-tracks-registry`, `game-metal-world-doc`, `game-world-track-docs`, `owner-metal-world-refresh`, `game-track-data` | - |
| `tracks/thunderforge` | Thunderforge | `game-tracks-registry`, `game-metal-world-doc`, `game-world-track-docs`, `owner-metal-world-refresh`, `game-track-data` | - |
| `tracks/frostfire-run` | Frostfire Run | `game-tracks-registry`, `game-metal-world-doc`, `game-world-track-docs`, `owner-metal-world-refresh`, `game-track-data` | - |
| `drivers/mika-blaze` | Mika Blaze | `game-racers-registry`, `game-roster`, `owner-roster-approval`, `owner-driver-profiles`, `owner-driver-profiles-en`, `game-ai-temperaments` | - |
| `drivers/daniel-stormforge` | Daniel Stormforge | `game-racers-registry`, `game-forma-racers`, `owner-meet-the-drivers-order`, `owner-driver-profiles-en`, `game-ai-temperaments` | - |
| `drivers/tex-rivers` | Tex Rivers | `game-racers-registry`, `game-roster`, `owner-roster-approval`, `owner-driver-profiles`, `owner-driver-profiles-en`, `game-ai-temperaments` | - |
| `drivers/nia-solara` | Nia Solara | `game-racers-registry`, `game-roster`, `owner-roster-approval`, `owner-driver-profiles`, `owner-driver-profiles-en`, `game-ai-temperaments` | - |
| `drivers/rhythm-kaur` | Rhythm Kaur | `game-racers-registry`, `game-roster`, `owner-roster-approval`, `owner-driver-profiles`, `owner-driver-profiles-en`, `game-ai-temperaments` | - |
| `drivers/zoe-volt` | Zoe Volt | `game-racers-registry`, `game-roster`, `owner-roster-approval`, `owner-driver-profiles`, `owner-driver-profiles-en`, `game-ai-temperaments` | - |
| `drivers/jax-monroe` | Jax Monroe | `game-racers-registry`, `game-roster`, `owner-roster-approval`, `owner-driver-profiles`, `owner-driver-profiles-en`, `game-ai-temperaments` | - |
| `drivers/luca-moretti` | Luca Moretti | `game-racers-registry`, `game-roster`, `owner-roster-approval`, `owner-driver-profiles`, `owner-driver-profiles-en`, `game-ai-temperaments` | - |
| `drivers/leo-cruz` | Leo Cruz | `game-racers-registry`, `game-roster`, `owner-roster-approval`, `owner-driver-profiles`, `owner-driver-profiles-en`, `game-ai-temperaments` | - |
| `drivers/sage-chen` | Sage Chen | `game-racers-registry`, `game-roster`, `owner-roster-approval`, `owner-driver-profiles`, `owner-driver-profiles-en`, `game-ai-temperaments` | - |
| `drivers/valen-koa` | Valen Koa | `game-racers-registry`, `game-roster`, `owner-roster-approval`, `owner-driver-profiles`, `owner-driver-profiles-en`, `game-ai-temperaments` | - |
| `drivers/imani-reed` | Imani Reed | `game-racers-registry`, `game-roster`, `owner-roster-approval`, `owner-driver-profiles`, `owner-driver-profiles-en`, `game-ai-temperaments` | - |
| `karts/hard-rock-kart` | Hard Rock Kart | `game-racers-registry`, `game-roster-doc`, `owner-a07-decisions`, `captures-0-3-2-alpha` | - |
| `karts/iron-valkyrie` | The Iron Valkyrie | `game-racers-registry`, `game-forma-racers`, `owner-meet-the-drivers-order`, `captures-0-3-2-alpha` | - |
| `karts/backroad-kart` | Backroad Kart | `game-racers-registry`, `game-roster-doc`, `owner-a07-decisions`, `captures-0-3-2-alpha` | - |
| `karts/indie-pop-kart` | Indie Pop Kart | `game-racers-registry`, `game-roster-doc`, `owner-a07-decisions`, `captures-0-3-2-alpha` | - |
| `karts/dance-fusion-kart` | Dance Fusion Kart | `game-racers-registry`, `game-roster-doc`, `owner-a07-decisions`, `captures-0-3-2-alpha` | - |
| `karts/drum-bass-kart` | Drum & Bass Kart | `game-racers-registry`, `game-roster-doc`, `owner-a07-decisions`, `captures-0-3-2-alpha` | - |
| `karts/punk-rock-kart` | Punk Rock Kart | `game-racers-registry`, `game-roster-doc`, `owner-a07-decisions`, `captures-0-3-2-alpha` | - |
| `karts/italo-disco-kart` | Italo Disco Kart | `game-racers-registry`, `game-roster-doc`, `owner-a07-decisions`, `captures-0-3-2-alpha` | - |
| `karts/latin-pop-kart` | Latin Pop Kart | `game-racers-registry`, `game-roster-doc`, `owner-a07-decisions`, `captures-0-3-2-alpha` | - |
| `karts/lofi-kart` | Lo-fi Kart | `game-racers-registry`, `game-roster-doc`, `owner-a07-decisions`, `captures-0-3-2-alpha` | - |
| `karts/percussion-kart` | Percussion Kart | `game-racers-registry`, `game-roster-doc`, `owner-a07-decisions`, `captures-0-3-2-alpha` | - |
| `karts/neo-soul-kart` | Neo Soul Kart | `game-racers-registry`, `game-roster-doc`, `owner-a07-decisions`, `captures-0-3-2-alpha` | - |
| `features/drift-boost` | Drift boost | `game-gameplay-doc`, `game-readme`, `alpha-scope` | - |
| `features/boost-pads-ramps` | Boost pads, ramps and shortcuts | `game-gameplay-doc`, `game-readme`, `alpha-scope` | - |
| `features/groove-amplify` | Groove and Amplify | `game-gameplay-doc`, `game-readme`, `alpha-scope` | - |
| `features/difficulty-tiers` | Five difficulty tiers | `game-difficulty-doc`, `alpha-scope` | - |
| `features/full-field` | A full field | `game-difficulty-doc`, `game-racers-registry`, `alpha-scope` | - |
| `features/local-coop` | Two-player local co-op | `game-coop-doc`, `game-readme`, `alpha-scope` | - |
| `features/keyboard-gamepad` | Keyboard and gamepad | `game-readme`, `game-gameplay-doc`, `owner-controller-confirmation`, `alpha-scope` | - |
| `releases/alpha` | Alpha | `project-brief`, `game-changelog`, `game-distribution-doc`, `owner-alpha-release`, `itch-alpha-download`, `github-alpha-release` | - |
| `releases/sprint-05` | Alpha | `github-0-2-0-alpha-1-release`, `itch-macos-download`, `owner-sprint-5-devlog` | - |
| `releases/sprint-06` | Alpha | `github-0-3-0-alpha-1-release`, `itch-0-3-0-download`, `owner-sprint-6-release` | - |
| `releases/alpha-0-3-1` | Alpha | `github-0-3-1-alpha-1-release` | - |
| `releases/alpha-0-3-2` | Alpha | `github-0-3-2-alpha-release`, `itch-0-3-2-download` | - |
| `phases/alpha` | Alpha | `owner-roadmap-2026-12` | - |
| `phases/road-to-beta` | Road to Beta | `owner-roadmap-2026-12` | - |
| `phases/road-to-final-demo` | Road to Final Demo | `owner-roadmap-2026-12` | - |
| `phases/road-to-full-release` | Road to Full Release | `owner-roadmap-2026-12` | - |
| `phases/beyond-the-base-game` | Beyond the Base Game | `owner-roadmap-2026-12` | - |
| `roadmap/sprint-05` | Ultimate Racing Experience | `owner-roadmap-2026-12`, `owner-roadmap-content-2026-12`, `game-sprint-5-plan`, `owner-sprint-6-start` | - |
| `roadmap/sprint-06` | Ultimate Track Design & Pitlane Engineering | `owner-roadmap-2026-12`, `owner-roadmap-content-2026-12`, `game-sprint-6-plan`, `owner-sprint-6-start`, `owner-sprint-6-release` | - |
| `roadmap/sprint-07` | Character Reactions & Rivalries | `owner-roadmap-2026-12`, `owner-roadmap-content-2026-12`, `game-sprint-5-plan` | - |
| `roadmap/sprint-08` | Complete Tactical Pitstop & Racing Strategy | `owner-roadmap-2026-12`, `owner-roadmap-content-2026-12`, `game-sprint-5-plan` | - |
| `roadmap/sprint-09` | Riff Rewind | `owner-roadmap-2026-12`, `owner-roadmap-content-2026-12`, `game-sprint-5-plan` | - |
| `roadmap/sprint-10` | Driver & Kart Visual Fidelity Overhaul | `owner-roadmap-2026-12`, `owner-roadmap-content-2026-12` | - |
| `roadmap/sprint-11` | Driver & Kart Animation Overhaul | `owner-roadmap-2026-12`, `owner-roadmap-content-2026-12` | - |
| `roadmap/sprint-12` | Intro Cinematic & Main Menu Overhaul | `owner-roadmap-2026-12`, `owner-roadmap-content-2026-12` | - |
| `roadmap/sprint-13` | Local Co-op & Split-Screen Overhaul | `owner-roadmap-2026-12`, `owner-roadmap-content-2026-12` | - |
| `roadmap/sprint-14` | Dynamic Day & Night Racing System | `owner-roadmap-2026-12`, `owner-roadmap-content-2026-12` | - |
| `roadmap/sprint-15` | Ultimate Race Day Atmosphere & Live Event Experience | `owner-roadmap-2026-12`, `owner-roadmap-content-2026-12` | - |
| `roadmap/sprint-16` | Ultimate Racing AI & Difficulty Balancing | `owner-roadmap-2026-12`, `owner-roadmap-content-2026-12` | - |
| `roadmap/sprint-17` | Ultimate Adaptive Music & Rhythm Experience | `owner-roadmap-2026-12`, `owner-roadmap-content-2026-12` | - |
| `roadmap/sprint-18` | Ultimate Cinematic Racing Moments & Highlight Experience | `owner-roadmap-2026-12`, `owner-roadmap-content-2026-12` | - |
| `roadmap/sprint-19` | Ultimate Demo Release & Production Hardening | `owner-roadmap-2026-12`, `owner-roadmap-content-2026-12` | - |
| `roadmap/sprint-20` | Ultimate Driving Physics & Drift System | `owner-roadmap-2026-12`, `owner-roadmap-content-2026-12` | - |
| `roadmap/sprint-21` | Ultimate Racing Camera System | `owner-roadmap-2026-12`, `owner-roadmap-content-2026-12` | - |
| `roadmap/sprint-22` | Ultimate World 02: Electro & Groove | `owner-roadmap-2026-12`, `owner-roadmap-content-2026-12` | - |
| `roadmap/sprint-23` | Ultimate World 03: Global Rhythms | `owner-roadmap-2026-12`, `owner-roadmap-content-2026-12` | - |
| `roadmap/sprint-24` | Ultimate World 04: Melody & Motion | `owner-roadmap-2026-12`, `owner-roadmap-content-2026-12` | - |
| `roadmap/sprint-25` | Ultimate World 05: Punk & Rebellion | `owner-roadmap-2026-12`, `owner-roadmap-content-2026-12` | - |
| `roadmap/sprint-26` | Ultimate Racing Game Modes | `owner-roadmap-2026-12`, `owner-roadmap-content-2026-12` | - |
| `roadmap/sprint-27` | Ultimate Track Variations | `owner-roadmap-2026-12`, `owner-roadmap-content-2026-12` | - |
| `roadmap/sprint-28` | Ultimate Career Mode | `owner-roadmap-2026-12`, `owner-roadmap-content-2026-12` | - |
| `roadmap/sprint-29` | Ultimate Championship System | `owner-roadmap-2026-12`, `owner-roadmap-content-2026-12` | - |
| `roadmap/sprint-30` | Ultimate Dynamic Racing Universe | `owner-roadmap-2026-12`, `owner-roadmap-content-2026-12` | - |
| `roadmap/sprint-31` | Ultimate World 06: Street Beats & DLC Foundation | `owner-roadmap-2026-12`, `owner-roadmap-content-2026-12` | - |
| `roadmap/sprint-32` | Ultimate World 07: Roots & Bass | `owner-roadmap-2026-12`, `owner-roadmap-content-2026-12` | - |
| `roadmap/sprint-33` | Ultimate World 08: Psychedelic Horizons | `owner-roadmap-2026-12`, `owner-roadmap-content-2026-12` | - |
| `roadmap/sprint-34` | Ultimate World 09: Dark Frequency | `owner-roadmap-2026-12`, `owner-roadmap-content-2026-12` | - |
| `roadmap/sprint-35` | Ultimate World 10: The Grand Remix | `owner-roadmap-2026-12`, `owner-roadmap-content-2026-12` | - |
| `roadmap/sprints-01-04` | Public Alpha | `project-brief`, `owner-roadmap-2026-12`, `owner-alpha-release`, `itch-alpha-download`, `github-alpha-release` | - |
| `scope/planned` | planned | `owner-roadmap-2026-12` | - |
| `media/key-art-banner` | brand/riffcharged-racing-key-art.jpg | `captures-0-3-2-alpha`, `owner-final-pictures-order` | - |
| `media/logo` | brand/riffcharged-racing-logo.png | `owner-rebranding-2026-12` | - |
| `media/social-card` | brand/riffcharged-racing-social-card.png | `captures-0-3-2-alpha`, `owner-rebranding-2026-12`, `owner-meet-the-drivers-order` | - |
| `media/cathedral-circuit-race-hud` | media/cathedral-circuit-race-hud.webp | `capture-record`, `owner-approval` | - |
| `media/driver-mika-blaze` | media/drivers/mika-blaze.png | `game-driver-portraits`, `owner-meet-the-drivers-order` | - |
| `media/driver-daniel-stormforge` | media/drivers/daniel-stormforge.png | `game-driver-portraits`, `owner-meet-the-drivers-order` | - |
| `media/driver-tex-rivers` | media/drivers/tex-rivers.png | `game-driver-portraits`, `owner-meet-the-drivers-order` | - |
| `media/driver-nia-solara` | media/drivers/nia-solara.png | `game-driver-portraits`, `owner-meet-the-drivers-order` | - |
| `media/driver-rhythm-kaur` | media/drivers/rhythm-kaur.png | `game-driver-portraits`, `owner-meet-the-drivers-order` | - |
| `media/driver-zoe-volt` | media/drivers/zoe-volt.png | `game-driver-portraits`, `owner-meet-the-drivers-order` | - |
| `media/driver-jax-monroe` | media/drivers/jax-monroe.png | `game-driver-portraits`, `owner-meet-the-drivers-order` | - |
| `media/driver-luca-moretti` | media/drivers/luca-moretti.png | `game-driver-portraits`, `owner-meet-the-drivers-order` | - |
| `media/driver-leo-cruz` | media/drivers/leo-cruz.png | `game-driver-portraits`, `owner-meet-the-drivers-order` | - |
| `media/driver-sage-chen` | media/drivers/sage-chen.png | `game-driver-portraits`, `owner-meet-the-drivers-order` | - |
| `media/driver-valen-koa` | media/drivers/valen-koa.png | `game-driver-portraits`, `owner-meet-the-drivers-order` | - |
| `media/driver-imani-reed` | media/drivers/imani-reed.png | `game-driver-portraits`, `owner-meet-the-drivers-order` | - |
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
| `media/devlog-first-demo-gameplay-wip` | devlog/2026-10-first-demo/riff-racers-devlog-gameplay-wip.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-first-demo-track-wip` | devlog/2026-10-first-demo/riff-racers-devlog-track-wip.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-first-demo-driver-kart-wip` | devlog/2026-10-first-demo/riff-racers-devlog-driver-kart-wip.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-under-the-hood-image` | devlog/2026-10-under-the-hood/riff-racers-devlog-under-the-hood.webp | `brimframe-devlog-assets`, `owner-devlog-migration`, `owner-image-rights` | - |
| `media/devlog-iron-chorus-trailer-poster` | devlog/2026-10-iron-chorus/riff-racers-devlog-iron-chorus-trailer-poster.jpg | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-iron-chorus-crowd` | devlog/2026-10-iron-chorus/riff-racers-devlog-iron-chorus-crowd.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-iron-chorus-forge` | devlog/2026-10-iron-chorus/riff-racers-devlog-iron-chorus-forge.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-iron-chorus-hero-jump` | devlog/2026-10-iron-chorus/riff-racers-devlog-iron-chorus-hero-jump.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-iron-chorus-finale` | devlog/2026-10-iron-chorus/riff-racers-devlog-iron-chorus-finale.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-razorline-riot-core-pit-hazards` | devlog/2026-10-razorline-riot/riff-racers-devlog-razorline-riot-core-pit-hazards.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-razorline-riot-outer-ring` | devlog/2026-10-razorline-riot/riff-racers-devlog-razorline-riot-outer-ring.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-razorline-riot-pitlane` | devlog/2026-10-razorline-riot/riff-racers-devlog-razorline-riot-pitlane.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-razorline-riot-finale` | devlog/2026-10-razorline-riot/riff-racers-devlog-razorline-riot-finale.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-cathedral-circuit-bell-tower` | devlog/2026-10-cathedral-circuit/cathedral-circuit-bell-tower.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-cathedral-circuit-close-racing` | devlog/2026-10-cathedral-circuit/cathedral-circuit-close-racing.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-cathedral-circuit-pitlane` | devlog/2026-10-cathedral-circuit/cathedral-circuit-pitlane.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-cathedral-circuit-final-approach` | devlog/2026-10-cathedral-circuit/cathedral-circuit-final-approach.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-frostfire-run-trailer-poster` | devlog/2026-10-frostfire-run/frostfire-run-trailer-poster.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-frostfire-run-frozen-fang` | devlog/2026-10-frostfire-run/frostfire-run-frozen-fang.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-frostfire-run-inferno-rift` | devlog/2026-10-frostfire-run/frostfire-run-inferno-rift.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-frostfire-run-split-rune-pass` | devlog/2026-10-frostfire-run/frostfire-run-split-rune-pass.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-frostfire-run-pitlane` | devlog/2026-10-frostfire-run/frostfire-run-pitlane.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-frostfire-run-valhalla-descent` | devlog/2026-10-frostfire-run/frostfire-run-valhalla-descent.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-thunderforge-trailer-poster` | devlog/2026-10-thunderforge/thunderforge-trailer-poster.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-thunderforge-the-hammer` | devlog/2026-10-thunderforge/thunderforge-the-hammer.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-thunderforge-forge-interior` | devlog/2026-10-thunderforge/thunderforge-forge-interior.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-thunderforge-maintenance-tunnel` | devlog/2026-10-thunderforge/thunderforge-maintenance-tunnel.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-thunderforge-start-finish` | devlog/2026-10-thunderforge/thunderforge-start-finish.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-thunderforge-thunder-run` | devlog/2026-10-thunderforge/thunderforge-thunder-run.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-grid-fights-back-hero` | devlog/2026-10-grid-fights-back/grid-fights-back-hero.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-grid-fights-back-trailer-poster` | devlog/2026-10-grid-fights-back/grid-fights-back-trailer-poster.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-grid-fights-back-catwalk-cut` | devlog/2026-10-grid-fights-back/grid-fights-back-catwalk-cut.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-grid-fights-back-cathedral-pack` | devlog/2026-10-grid-fights-back/grid-fights-back-cathedral-pack.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-grid-fights-back-frostfire-attack` | devlog/2026-10-grid-fights-back/grid-fights-back-frostfire-attack.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-grid-fights-back-iron-chorus-side-by-side` | devlog/2026-10-grid-fights-back/grid-fights-back-iron-chorus-side-by-side.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-grid-fights-back-thunderforge-pass` | devlog/2026-10-grid-fights-back/grid-fights-back-thunderforge-pass.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-grid-fights-back-thunderforge-photo-finish` | devlog/2026-10-grid-fights-back/grid-fights-back-thunderforge-photo-finish.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-dynamic-weather-hero` | devlog/2026-10-dynamic-weather/dynamic-weather-hero.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-dynamic-weather-trailer-poster` | devlog/2026-10-dynamic-weather/dynamic-weather-trailer-poster.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-dynamic-weather-sunny-race` | devlog/2026-10-dynamic-weather/dynamic-weather-sunny-race.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-dynamic-weather-overcast` | devlog/2026-10-dynamic-weather/dynamic-weather-overcast.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-dynamic-weather-wet-road` | devlog/2026-10-dynamic-weather/dynamic-weather-wet-road.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-dynamic-weather-rain-and-lightning` | devlog/2026-10-dynamic-weather/dynamic-weather-rain-and-lightning.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-dynamic-weather-after-the-rain` | devlog/2026-10-dynamic-weather/dynamic-weather-after-the-rain.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-dynamic-weather-snow-tracks` | devlog/2026-10-dynamic-weather/dynamic-weather-snow-tracks.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-dynamic-weather-snow-spray` | devlog/2026-10-dynamic-weather/dynamic-weather-snow-spray.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-dynamic-weather-packed-snow` | devlog/2026-10-dynamic-weather/dynamic-weather-packed-snow.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-dynamic-weather-wet-drift` | devlog/2026-10-dynamic-weather/dynamic-weather-wet-drift.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-dynamic-weather-clear-skies` | devlog/2026-10-dynamic-weather/dynamic-weather-clear-skies.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-championship-career-championship-driver-selection` | devlog/2026-11-championship-career/riff-racers-championship-driver-selection.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-championship-career-championship-world-selection` | devlog/2026-11-championship-career/riff-racers-championship-world-selection.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-championship-career-championship-race-results` | devlog/2026-11-championship-career/riff-racers-championship-race-results.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-championship-career-championship-standings` | devlog/2026-11-championship-career/riff-racers-championship-standings.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-championship-career-racing-career` | devlog/2026-11-championship-career/riff-racers-racing-career.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-championship-career-racing-career-records` | devlog/2026-11-championship-career/riff-racers-racing-career-records.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-championship-career-championship-victory` | devlog/2026-11-championship-career/riff-racers-championship-victory.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-championship-career-trophy-collection` | devlog/2026-11-championship-career/riff-racers-trophy-collection.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-ui-sprint-grid-forecast-and-tyres` | devlog/2026-11-ui-sprint/riff-racers-ui-grid-forecast-and-tyres.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-ui-sprint-driver-select-before-720p` | devlog/2026-11-ui-sprint/riff-racers-ui-driver-select-before-720p.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-ui-sprint-driver-select-after-720p` | devlog/2026-11-ui-sprint/riff-racers-ui-driver-select-after-720p.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-ui-sprint-track-select-before` | devlog/2026-11-ui-sprint/riff-racers-ui-track-select-before.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-ui-sprint-track-select-after` | devlog/2026-11-ui-sprint/riff-racers-ui-track-select-after.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-ui-sprint-race-hud-before` | devlog/2026-11-ui-sprint/riff-racers-ui-race-hud-before.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-ui-sprint-race-hud-after` | devlog/2026-11-ui-sprint/riff-racers-ui-race-hud-after.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-ui-sprint-championship-hub-series-card` | devlog/2026-11-ui-sprint/riff-racers-ui-championship-hub-series-card.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-ui-sprint-photo-finish-podium` | devlog/2026-11-ui-sprint/riff-racers-ui-photo-finish-podium.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-ui-sprint-riff-rewind-offer` | devlog/2026-11-ui-sprint/riff-racers-ui-riff-rewind-offer.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-ui-sprint-handheld-track-select-1280x800` | devlog/2026-11-ui-sprint/riff-racers-ui-handheld-track-select-1280x800.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-ui-sprint-accessibility-options` | devlog/2026-11-ui-sprint/riff-racers-ui-accessibility-options.webp | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `media/devlog-first-alpha-iron-chorus-start-grid` | devlog/2026-12-first-public-alpha/riff-racers-alpha-gameplay-iron-chorus-start-grid.jpg | `owner-alpha-release`, `itch-alpha-download` | - |
| `media/devlog-first-alpha-track-select` | devlog/2026-12-first-public-alpha/riff-racers-alpha-ui-track-select.jpg | `owner-alpha-release`, `itch-alpha-download` | - |
| `media/devlog-first-alpha-razorline-riot-jump` | devlog/2026-12-first-public-alpha/riff-racers-alpha-gameplay-razorline-riot-jump.jpg | `owner-alpha-release`, `itch-alpha-download` | - |
| `media/devlog-first-alpha-thunderforge-rain` | devlog/2026-12-first-public-alpha/riff-racers-alpha-gameplay-thunderforge-rain.jpg | `owner-alpha-release`, `itch-alpha-download` | - |
| `media/devlog-first-alpha-trailer-poster` | devlog/2026-12-first-public-alpha/riff-racers-alpha-trailer-poster.jpg | `owner-alpha-release`, `itch-alpha-download` | - |
| `media/preview-driver-mika-blaze` | media/previews/driver-mika-blaze.jpg | `game-driver-portraits`, `owner-rebranding-2026-12`, `owner-meet-the-drivers-order` | - |
| `media/preview-driver-daniel-stormforge` | media/previews/driver-daniel-stormforge.jpg | `game-driver-portraits`, `owner-rebranding-2026-12`, `owner-meet-the-drivers-order` | - |
| `media/preview-driver-tex-rivers` | media/previews/driver-tex-rivers.jpg | `game-driver-portraits`, `owner-rebranding-2026-12`, `owner-meet-the-drivers-order` | - |
| `media/preview-driver-nia-solara` | media/previews/driver-nia-solara.jpg | `game-driver-portraits`, `owner-rebranding-2026-12`, `owner-meet-the-drivers-order` | - |
| `media/preview-driver-rhythm-kaur` | media/previews/driver-rhythm-kaur.jpg | `game-driver-portraits`, `owner-rebranding-2026-12`, `owner-meet-the-drivers-order` | - |
| `media/preview-driver-zoe-volt` | media/previews/driver-zoe-volt.jpg | `game-driver-portraits`, `owner-rebranding-2026-12`, `owner-meet-the-drivers-order` | - |
| `media/preview-driver-jax-monroe` | media/previews/driver-jax-monroe.jpg | `game-driver-portraits`, `owner-rebranding-2026-12`, `owner-meet-the-drivers-order` | - |
| `media/preview-driver-luca-moretti` | media/previews/driver-luca-moretti.jpg | `game-driver-portraits`, `owner-rebranding-2026-12`, `owner-meet-the-drivers-order` | - |
| `media/preview-driver-leo-cruz` | media/previews/driver-leo-cruz.jpg | `game-driver-portraits`, `owner-rebranding-2026-12`, `owner-meet-the-drivers-order` | - |
| `media/preview-driver-sage-chen` | media/previews/driver-sage-chen.jpg | `game-driver-portraits`, `owner-rebranding-2026-12`, `owner-meet-the-drivers-order` | - |
| `media/preview-driver-valen-koa` | media/previews/driver-valen-koa.jpg | `game-driver-portraits`, `owner-rebranding-2026-12`, `owner-meet-the-drivers-order` | - |
| `media/preview-driver-imani-reed` | media/previews/driver-imani-reed.jpg | `game-driver-portraits`, `owner-rebranding-2026-12`, `owner-meet-the-drivers-order` | - |
| `media/preview-drivers` | media/previews/drivers.jpg | `game-driver-portraits`, `owner-rebranding-2026-12`, `owner-meet-the-drivers-order` | - |
| `media/track-iron-chorus-overview-0-3-0` | media/tracks/riffcharged-racing-world01-iron-chorus-overview-d3caa61-20261230.webp | `captures-0-3-0-alpha-1`, `owner-metal-world-refresh` | - |
| `media/track-iron-chorus-hero-0-3-0` | media/tracks/riffcharged-racing-world01-iron-chorus-hero-d3caa61-20261230.webp | `captures-0-3-0-alpha-1`, `owner-metal-world-refresh` | - |
| `media/track-iron-chorus-grandstand-view-0-3-0` | media/tracks/riffcharged-racing-world01-iron-chorus-grandstand-view-d3caa61-20261230.webp | `captures-0-3-0-alpha-1`, `owner-metal-world-refresh` | - |
| `media/track-razorline-riot-overview-0-3-0` | media/tracks/riffcharged-racing-world01-razorline-riot-overview-d3caa61-20261230.webp | `captures-0-3-0-alpha-1`, `owner-metal-world-refresh` | - |
| `media/track-cathedral-circuit-overview-0-3-0` | media/tracks/riffcharged-racing-world01-cathedral-circuit-overview-d3caa61-20261230.webp | `captures-0-3-0-alpha-1`, `owner-metal-world-refresh` | - |
| `media/track-thunderforge-overview-0-3-0` | media/tracks/riffcharged-racing-world01-thunderforge-overview-d3caa61-20261230.webp | `captures-0-3-0-alpha-1`, `owner-metal-world-refresh` | - |
| `media/track-thunderforge-twelve-bays-0-3-0` | media/tracks/riffcharged-racing-world01-thunderforge-twelve-bays-d3caa61-20261230.webp | `captures-0-3-0-alpha-1`, `owner-metal-world-refresh` | - |
| `media/track-frostfire-run-overview-0-3-0` | media/tracks/riffcharged-racing-world01-frostfire-run-overview-d3caa61-20261230.webp | `captures-0-3-0-alpha-1`, `owner-metal-world-refresh` | - |
| `media/devlog-reforging-metal-world-laps-poster` | devlog/2026-12-reforging-metal-world/metal-world-full-laps-poster.jpg | `youtube-metal-world-full-laps`, `owner-metal-world-video` | - |
| `media/kart-hard-rock-kart` | media/karts/hard-rock-kart.webp | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` | - |
| `media/kart-iron-valkyrie` | media/karts/iron-valkyrie.webp | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` | - |
| `media/kart-backroad-kart` | media/karts/backroad-kart.webp | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` | - |
| `media/kart-indie-pop-kart` | media/karts/indie-pop-kart.webp | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` | - |
| `media/kart-dance-fusion-kart` | media/karts/dance-fusion-kart.webp | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` | - |
| `media/kart-drum-bass-kart` | media/karts/drum-bass-kart.webp | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` | - |
| `media/kart-punk-rock-kart` | media/karts/punk-rock-kart.webp | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` | - |
| `media/kart-italo-disco-kart` | media/karts/italo-disco-kart.webp | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` | - |
| `media/kart-latin-pop-kart` | media/karts/latin-pop-kart.webp | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` | - |
| `media/kart-lofi-kart` | media/karts/lofi-kart.webp | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` | - |
| `media/kart-percussion-kart` | media/karts/percussion-kart.webp | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` | - |
| `media/kart-neo-soul-kart` | media/karts/neo-soul-kart.webp | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` | - |
| `media/devlog-meet-the-drivers-mika-blaze` | devlog/2026-12-meet-the-drivers/mika-blaze-and-kart.webp | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` | - |
| `media/devlog-meet-the-drivers-daniel-stormforge` | devlog/2026-12-meet-the-drivers/daniel-stormforge-and-kart.webp | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` | - |
| `media/devlog-meet-the-drivers-tex-rivers` | devlog/2026-12-meet-the-drivers/tex-rivers-and-kart.webp | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` | - |
| `media/devlog-meet-the-drivers-nia-solara` | devlog/2026-12-meet-the-drivers/nia-solara-and-kart.webp | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` | - |
| `media/devlog-meet-the-drivers-rhythm-kaur` | devlog/2026-12-meet-the-drivers/rhythm-kaur-and-kart.webp | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` | - |
| `media/devlog-meet-the-drivers-zoe-volt` | devlog/2026-12-meet-the-drivers/zoe-volt-and-kart.webp | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` | - |
| `media/devlog-meet-the-drivers-jax-monroe` | devlog/2026-12-meet-the-drivers/jax-monroe-and-kart.webp | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` | - |
| `media/devlog-meet-the-drivers-luca-moretti` | devlog/2026-12-meet-the-drivers/luca-moretti-and-kart.webp | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` | - |
| `media/devlog-meet-the-drivers-leo-cruz` | devlog/2026-12-meet-the-drivers/leo-cruz-and-kart.webp | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` | - |
| `media/devlog-meet-the-drivers-sage-chen` | devlog/2026-12-meet-the-drivers/sage-chen-and-kart.webp | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` | - |
| `media/devlog-meet-the-drivers-valen-koa` | devlog/2026-12-meet-the-drivers/valen-koa-and-kart.webp | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` | - |
| `media/devlog-meet-the-drivers-imani-reed` | devlog/2026-12-meet-the-drivers/imani-reed-and-kart.webp | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` | - |
| `media/banner-twelve-karts` | media/roster/riffcharged-racing-banner-twelve-karts.webp | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` | - |
| `media/roster-twelve-karts` | media/roster/riffcharged-racing-twelve-karts.webp | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` | - |
| `media/roster-twelve-drivers` | media/roster/riffcharged-racing-twelve-drivers.webp | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` | - |
| `media/track-iron-chorus-lead-0-3-2` | media/tracks/riffcharged-racing-world01-iron-chorus-lead-2ae01a1-20261231.webp | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` | - |
| `media/track-iron-chorus-race-start-0-3-2` | media/tracks/riffcharged-racing-world01-iron-chorus-race-start-2ae01a1-20261231.webp | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` | - |
| `media/track-iron-chorus-race-speakers-0-3-2` | media/tracks/riffcharged-racing-world01-iron-chorus-race-speakers-2ae01a1-20261231.webp | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` | - |
| `media/track-iron-chorus-race-grate-0-3-2` | media/tracks/riffcharged-racing-world01-iron-chorus-race-grate-2ae01a1-20261231.webp | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` | - |
| `media/track-razorline-riot-lead-0-3-2` | media/tracks/riffcharged-racing-world01-razorline-riot-lead-2ae01a1-20261231.webp | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` | - |
| `media/track-razorline-riot-race-start-0-3-2` | media/tracks/riffcharged-racing-world01-razorline-riot-race-start-2ae01a1-20261231.webp | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` | - |
| `media/track-razorline-riot-race-bridge-0-3-2` | media/tracks/riffcharged-racing-world01-razorline-riot-race-bridge-2ae01a1-20261231.webp | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` | - |
| `media/track-razorline-riot-race-bend-0-3-2` | media/tracks/riffcharged-racing-world01-razorline-riot-race-bend-2ae01a1-20261231.webp | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` | - |
| `media/track-cathedral-circuit-lead-0-3-2` | media/tracks/riffcharged-racing-world01-cathedral-circuit-lead-2ae01a1-20261231.webp | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` | - |
| `media/track-cathedral-circuit-race-pack-0-3-2` | media/tracks/riffcharged-racing-world01-cathedral-circuit-race-pack-2ae01a1-20261231.webp | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` | - |
| `media/track-cathedral-circuit-race-side-by-side-0-3-2` | media/tracks/riffcharged-racing-world01-cathedral-circuit-race-side-by-side-2ae01a1-20261231.webp | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` | - |
| `media/track-cathedral-circuit-race-bend-0-3-2` | media/tracks/riffcharged-racing-world01-cathedral-circuit-race-bend-2ae01a1-20261231.webp | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` | - |
| `media/track-thunderforge-lead-0-3-2` | media/tracks/riffcharged-racing-world01-thunderforge-lead-2ae01a1-20261231.webp | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` | - |
| `media/track-thunderforge-race-forge-0-3-2` | media/tracks/riffcharged-racing-world01-thunderforge-race-forge-2ae01a1-20261231.webp | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` | - |
| `media/track-thunderforge-race-smoke-0-3-2` | media/tracks/riffcharged-racing-world01-thunderforge-race-smoke-2ae01a1-20261231.webp | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` | - |
| `media/track-thunderforge-race-hall-0-3-2` | media/tracks/riffcharged-racing-world01-thunderforge-race-hall-2ae01a1-20261231.webp | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` | - |
| `media/track-frostfire-run-lead-0-3-2` | media/tracks/riffcharged-racing-world01-frostfire-run-lead-2ae01a1-20261231.webp | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` | - |
| `media/track-frostfire-run-race-boost-0-3-2` | media/tracks/riffcharged-racing-world01-frostfire-run-race-boost-2ae01a1-20261231.webp | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` | - |
| `media/track-frostfire-run-race-chase-0-3-2` | media/tracks/riffcharged-racing-world01-frostfire-run-race-chase-2ae01a1-20261231.webp | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` | - |
| `media/track-frostfire-run-race-ice-0-3-2` | media/tracks/riffcharged-racing-world01-frostfire-run-race-ice-2ae01a1-20261231.webp | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` | - |
| `media/devlog-meet-the-drivers-trailer-poster` | devlog/2026-12-meet-the-drivers/trailer-poster.jpg | `youtube-meet-the-drivers-trailer`, `captures-0-3-2-alpha`, `owner-meet-the-drivers-approval` | - |
| `media/track-iron-chorus-overview-0-3-2` | media/tracks/riffcharged-racing-world01-iron-chorus-overview-2ae01a1-20261231.webp | `captures-0-3-2-alpha`, `owner-final-pictures-order` | - |
| `media/track-iron-chorus-hazard-0-3-2` | media/tracks/riffcharged-racing-world01-iron-chorus-hazard-2ae01a1-20261231.webp | `captures-0-3-2-alpha`, `owner-final-pictures-order` | - |
| `media/track-iron-chorus-pitlane-0-3-2` | media/tracks/riffcharged-racing-world01-iron-chorus-pitlane-2ae01a1-20261231.webp | `captures-0-3-2-alpha`, `owner-final-pictures-order` | - |
| `media/track-iron-chorus-crowd-0-3-2` | media/tracks/riffcharged-racing-world01-iron-chorus-crowd-2ae01a1-20261231.webp | `captures-0-3-2-alpha`, `owner-final-pictures-order` | - |
| `media/track-iron-chorus-grandstand-view-0-3-2` | media/tracks/riffcharged-racing-world01-iron-chorus-grandstand-view-2ae01a1-20261231.webp | `captures-0-3-2-alpha`, `owner-final-pictures-order` | - |
| `media/track-iron-chorus-pitlane-entry-0-3-2` | media/tracks/riffcharged-racing-world01-iron-chorus-pitlane-entry-2ae01a1-20261231.webp | `captures-0-3-2-alpha`, `owner-final-pictures-order` | - |
| `media/track-iron-chorus-pitlane-exit-0-3-2` | media/tracks/riffcharged-racing-world01-iron-chorus-pitlane-exit-2ae01a1-20261231.webp | `captures-0-3-2-alpha`, `owner-final-pictures-order` | - |
| `media/track-razorline-riot-overview-0-3-2` | media/tracks/riffcharged-racing-world01-razorline-riot-overview-2ae01a1-20261231.webp | `captures-0-3-2-alpha`, `owner-final-pictures-order` | - |
| `media/track-razorline-riot-hazard-0-3-2` | media/tracks/riffcharged-racing-world01-razorline-riot-hazard-2ae01a1-20261231.webp | `captures-0-3-2-alpha`, `owner-final-pictures-order` | - |
| `media/track-razorline-riot-pitlane-0-3-2` | media/tracks/riffcharged-racing-world01-razorline-riot-pitlane-2ae01a1-20261231.webp | `captures-0-3-2-alpha`, `owner-final-pictures-order` | - |
| `media/track-razorline-riot-crowd-0-3-2` | media/tracks/riffcharged-racing-world01-razorline-riot-crowd-2ae01a1-20261231.webp | `captures-0-3-2-alpha`, `owner-final-pictures-order` | - |
| `media/track-cathedral-circuit-overview-0-3-2` | media/tracks/riffcharged-racing-world01-cathedral-circuit-overview-2ae01a1-20261231.webp | `captures-0-3-2-alpha`, `owner-final-pictures-order` | - |
| `media/track-cathedral-circuit-race-display-0-3-2` | media/tracks/riffcharged-racing-world01-cathedral-circuit-race-display-2ae01a1-20261231.webp | `captures-0-3-2-alpha`, `owner-final-pictures-order` | - |
| `media/track-cathedral-circuit-hazard-0-3-2` | media/tracks/riffcharged-racing-world01-cathedral-circuit-hazard-2ae01a1-20261231.webp | `captures-0-3-2-alpha`, `owner-final-pictures-order` | - |
| `media/track-cathedral-circuit-pitlane-0-3-2` | media/tracks/riffcharged-racing-world01-cathedral-circuit-pitlane-2ae01a1-20261231.webp | `captures-0-3-2-alpha`, `owner-final-pictures-order` | - |
| `media/track-cathedral-circuit-crowd-0-3-2` | media/tracks/riffcharged-racing-world01-cathedral-circuit-crowd-2ae01a1-20261231.webp | `captures-0-3-2-alpha`, `owner-final-pictures-order` | - |
| `media/track-thunderforge-overview-0-3-2` | media/tracks/riffcharged-racing-world01-thunderforge-overview-2ae01a1-20261231.webp | `captures-0-3-2-alpha`, `owner-final-pictures-order` | - |
| `media/track-thunderforge-hazard-0-3-2` | media/tracks/riffcharged-racing-world01-thunderforge-hazard-2ae01a1-20261231.webp | `captures-0-3-2-alpha`, `owner-final-pictures-order` | - |
| `media/track-thunderforge-pitlane-0-3-2` | media/tracks/riffcharged-racing-world01-thunderforge-pitlane-2ae01a1-20261231.webp | `captures-0-3-2-alpha`, `owner-final-pictures-order` | - |
| `media/track-thunderforge-crowd-0-3-2` | media/tracks/riffcharged-racing-world01-thunderforge-crowd-2ae01a1-20261231.webp | `captures-0-3-2-alpha`, `owner-final-pictures-order` | - |
| `media/track-thunderforge-twelve-bays-0-3-2` | media/tracks/riffcharged-racing-world01-thunderforge-twelve-bays-2ae01a1-20261231.webp | `captures-0-3-2-alpha`, `owner-final-pictures-order` | - |
| `media/track-frostfire-run-overview-0-3-2` | media/tracks/riffcharged-racing-world01-frostfire-run-overview-2ae01a1-20261231.webp | `captures-0-3-2-alpha`, `owner-final-pictures-order` | - |
| `media/track-frostfire-run-hazard-0-3-2` | media/tracks/riffcharged-racing-world01-frostfire-run-hazard-2ae01a1-20261231.webp | `captures-0-3-2-alpha`, `owner-final-pictures-order` | - |
| `media/track-frostfire-run-pitlane-0-3-2` | media/tracks/riffcharged-racing-world01-frostfire-run-pitlane-2ae01a1-20261231.webp | `captures-0-3-2-alpha`, `owner-final-pictures-order` | - |
| `media/track-frostfire-run-crowd-0-3-2` | media/tracks/riffcharged-racing-world01-frostfire-run-crowd-2ae01a1-20261231.webp | `captures-0-3-2-alpha`, `owner-final-pictures-order` | - |
| `faqs/what` | What is Riffcharged Racing? | `itch-page`, `owner-rebranding-2026-12` | - |
| `faqs/who` | Who makes it? | `itch-page` | - |
| `faqs/tech` | What is it made with? | `itch-page` | - |
| `faqs/play` | Can I play it? | `game-changelog`, `project-brief` | `release-dates` |
| `faqs/follow` | How do I follow it? | `itch-page` | - |
| `faqs/platforms` | Where can I get it, and on which platforms? | `owner-roadmap-2026-12`, `itch-alpha-download` | - |
| `devlog/meet-the-drivers` | Meet the Drivers: twelve personalities, twelve karts, one racing world | `owner-meet-the-drivers-order`, `owner-meet-the-drivers-approval`, `youtube-meet-the-drivers-trailer`, `captures-0-3-2-alpha`, `game-forma-racers`, `github-0-3-1-alpha-1-release`, `itch-0-3-2-download` | - |
| `devlog/reforging-metal-world` | Reforging Metal World: what changed on all five tracks | `owner-metal-world-refresh`, `captures-0-3-0-alpha-1`, `github-0-3-0-alpha-1-release`, `itch-0-3-0-download`, `youtube-metal-world-full-laps` | - |
| `devlog/riff-racers-beyond-the-finish-line-championship-career` | Beyond the Finish Line – Building Championships and a Racing Career in Riff Racers | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `devlog/riff-racers-first-public-alpha` | The first public Alpha of Riff Racers | `owner-alpha-release`, `itch-alpha-download` | - |
| `devlog/riff-racers-frostfire-run` | Riff Racers – Building Frostfire Run | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `devlog/riff-racers-into-the-cathedral` | Riff Racers Devlog: Into the Cathedral | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `devlog/riff-racers-iron-chorus-reworked` | Iron Chorus: From Demo Track to Real Circuit | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `devlog/riff-racers-is-becoming-riffcharged-racing` | Riff Racers is becoming Riffcharged Racing! | `owner-rebranding-devlog`, `owner-rebranding-2026-12`, `itch-page` | - |
| `devlog/riff-racers-making-every-lap-count` | Making every lap count – refining Riff Racers after the first Alpha | `owner-sprint-5-devlog`, `itch-macos-download`, `github-0-2-0-alpha-1-release` | - |
| `devlog/riff-racers-razorline-riot` | Razorline Riot – Faster, Tighter, Meaner | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `devlog/riff-racers-road-to-first-demo` | Riff Racers: The Road to the First Demo | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `devlog/riff-racers-the-grid-fights-back` | The Grid Fights Back – Making Racing AI Feel Alive | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `devlog/riff-racers-the-interface-joins-the-race` | The Interface Joins the Race – Fixing the Riff Racers UI in One Week | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `devlog/riff-racers-thunderforge` | Thunderforge – When a Track Starts to Feel Like a Place | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `devlog/riff-racers-under-the-hood` | Under the Hood: How I’m Building Riff Racers | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `devlog/riff-racers-when-the-weather-changes-the-race` | Riff Racers – When the Weather Changes the Race | `brimframe-devlog-assets`, `owner-devlog-migration` | - |
| `changelog/v0-1-0-alpha-1` | v0-1-0-alpha-1 | `github-alpha-release`, `owner-alpha-release`, `itch-alpha-download` | - |
| `changelog/v0-2-0-alpha-1` | v0-2-0-alpha-1 | `github-0-2-0-alpha-1-release`, `itch-macos-download` | - |
| `changelog/v0-3-0-alpha-1` | v0-3-0-alpha-1 | `github-0-3-0-alpha-1-release`, `itch-0-3-0-download` | - |
| `changelog/v0-3-1-alpha-1` | v0-3-1-alpha-1 | `github-0-3-1-alpha-1-release`, `game-forma-racers` | - |
| `changelog/v0-3-2-alpha` | v0-3-2-alpha | `github-0-3-2-alpha-release`, `itch-0-3-2-download` | - |

361 published entries.

## Assets that ship (205)

| Media | File | Licence | Approval | Derived from | Sources |
| --- | --- | --- | --- | --- | --- |
| `banner-twelve-karts` | `src/assets/media/roster/riffcharged-racing-banner-twelve-karts.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` |
| `cathedral-circuit-race-hud` | `src/assets/media/cathedral-circuit-race-hud.webp` | owner-supplied | owner, 2026-11-29, website | - | `capture-record`, `owner-approval` |
| `devlog-cathedral-circuit-bell-tower` | `src/assets/devlog/2026-10-cathedral-circuit/cathedral-circuit-bell-tower.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-cathedral-circuit-close-racing` | `src/assets/devlog/2026-10-cathedral-circuit/cathedral-circuit-close-racing.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-cathedral-circuit-final-approach` | `src/assets/devlog/2026-10-cathedral-circuit/cathedral-circuit-final-approach.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-cathedral-circuit-pitlane` | `src/assets/devlog/2026-10-cathedral-circuit/cathedral-circuit-pitlane.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-championship-career-championship-driver-selection` | `src/assets/devlog/2026-11-championship-career/riff-racers-championship-driver-selection.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-championship-career-championship-race-results` | `src/assets/devlog/2026-11-championship-career/riff-racers-championship-race-results.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-championship-career-championship-standings` | `src/assets/devlog/2026-11-championship-career/riff-racers-championship-standings.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-championship-career-championship-victory` | `src/assets/devlog/2026-11-championship-career/riff-racers-championship-victory.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-championship-career-championship-world-selection` | `src/assets/devlog/2026-11-championship-career/riff-racers-championship-world-selection.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-championship-career-racing-career-records` | `src/assets/devlog/2026-11-championship-career/riff-racers-racing-career-records.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-championship-career-racing-career` | `src/assets/devlog/2026-11-championship-career/riff-racers-racing-career.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-championship-career-trophy-collection` | `src/assets/devlog/2026-11-championship-career/riff-racers-trophy-collection.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-dynamic-weather-after-the-rain` | `src/assets/devlog/2026-10-dynamic-weather/dynamic-weather-after-the-rain.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-dynamic-weather-clear-skies` | `src/assets/devlog/2026-10-dynamic-weather/dynamic-weather-clear-skies.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-dynamic-weather-hero` | `src/assets/devlog/2026-10-dynamic-weather/dynamic-weather-hero.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-dynamic-weather-overcast` | `src/assets/devlog/2026-10-dynamic-weather/dynamic-weather-overcast.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-dynamic-weather-packed-snow` | `src/assets/devlog/2026-10-dynamic-weather/dynamic-weather-packed-snow.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-dynamic-weather-rain-and-lightning` | `src/assets/devlog/2026-10-dynamic-weather/dynamic-weather-rain-and-lightning.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-dynamic-weather-snow-spray` | `src/assets/devlog/2026-10-dynamic-weather/dynamic-weather-snow-spray.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-dynamic-weather-snow-tracks` | `src/assets/devlog/2026-10-dynamic-weather/dynamic-weather-snow-tracks.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-dynamic-weather-sunny-race` | `src/assets/devlog/2026-10-dynamic-weather/dynamic-weather-sunny-race.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-dynamic-weather-trailer-poster` | `src/assets/devlog/2026-10-dynamic-weather/dynamic-weather-trailer-poster.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-dynamic-weather-wet-drift` | `src/assets/devlog/2026-10-dynamic-weather/dynamic-weather-wet-drift.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-dynamic-weather-wet-road` | `src/assets/devlog/2026-10-dynamic-weather/dynamic-weather-wet-road.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-first-alpha-iron-chorus-start-grid` | `src/assets/devlog/2026-12-first-public-alpha/riff-racers-alpha-gameplay-iron-chorus-start-grid.jpg` | owner-supplied | owner, 2026-12-01, website | - | `owner-alpha-release`, `itch-alpha-download` |
| `devlog-first-alpha-razorline-riot-jump` | `src/assets/devlog/2026-12-first-public-alpha/riff-racers-alpha-gameplay-razorline-riot-jump.jpg` | owner-supplied | owner, 2026-12-01, website | - | `owner-alpha-release`, `itch-alpha-download` |
| `devlog-first-alpha-thunderforge-rain` | `src/assets/devlog/2026-12-first-public-alpha/riff-racers-alpha-gameplay-thunderforge-rain.jpg` | owner-supplied | owner, 2026-12-01, website | - | `owner-alpha-release`, `itch-alpha-download` |
| `devlog-first-alpha-track-select` | `src/assets/devlog/2026-12-first-public-alpha/riff-racers-alpha-ui-track-select.jpg` | owner-supplied | owner, 2026-12-01, website | - | `owner-alpha-release`, `itch-alpha-download` |
| `devlog-first-alpha-trailer-poster` | `src/assets/devlog/2026-12-first-public-alpha/riff-racers-alpha-trailer-poster.jpg` | owner-supplied | owner, 2026-12-01, website | - | `owner-alpha-release`, `itch-alpha-download` |
| `devlog-first-demo-driver-kart-wip` | `src/assets/devlog/2026-10-first-demo/riff-racers-devlog-driver-kart-wip.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-first-demo-gameplay-wip` | `src/assets/devlog/2026-10-first-demo/riff-racers-devlog-gameplay-wip.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-first-demo-track-wip` | `src/assets/devlog/2026-10-first-demo/riff-racers-devlog-track-wip.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-frostfire-run-frozen-fang` | `src/assets/devlog/2026-10-frostfire-run/frostfire-run-frozen-fang.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-frostfire-run-inferno-rift` | `src/assets/devlog/2026-10-frostfire-run/frostfire-run-inferno-rift.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-frostfire-run-pitlane` | `src/assets/devlog/2026-10-frostfire-run/frostfire-run-pitlane.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-frostfire-run-split-rune-pass` | `src/assets/devlog/2026-10-frostfire-run/frostfire-run-split-rune-pass.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-frostfire-run-trailer-poster` | `src/assets/devlog/2026-10-frostfire-run/frostfire-run-trailer-poster.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-frostfire-run-valhalla-descent` | `src/assets/devlog/2026-10-frostfire-run/frostfire-run-valhalla-descent.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-grid-fights-back-cathedral-pack` | `src/assets/devlog/2026-10-grid-fights-back/grid-fights-back-cathedral-pack.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-grid-fights-back-catwalk-cut` | `src/assets/devlog/2026-10-grid-fights-back/grid-fights-back-catwalk-cut.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-grid-fights-back-frostfire-attack` | `src/assets/devlog/2026-10-grid-fights-back/grid-fights-back-frostfire-attack.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-grid-fights-back-hero` | `src/assets/devlog/2026-10-grid-fights-back/grid-fights-back-hero.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-grid-fights-back-iron-chorus-side-by-side` | `src/assets/devlog/2026-10-grid-fights-back/grid-fights-back-iron-chorus-side-by-side.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-grid-fights-back-thunderforge-pass` | `src/assets/devlog/2026-10-grid-fights-back/grid-fights-back-thunderforge-pass.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-grid-fights-back-thunderforge-photo-finish` | `src/assets/devlog/2026-10-grid-fights-back/grid-fights-back-thunderforge-photo-finish.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-grid-fights-back-trailer-poster` | `src/assets/devlog/2026-10-grid-fights-back/grid-fights-back-trailer-poster.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-iron-chorus-crowd` | `src/assets/devlog/2026-10-iron-chorus/riff-racers-devlog-iron-chorus-crowd.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-iron-chorus-finale` | `src/assets/devlog/2026-10-iron-chorus/riff-racers-devlog-iron-chorus-finale.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-iron-chorus-forge` | `src/assets/devlog/2026-10-iron-chorus/riff-racers-devlog-iron-chorus-forge.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-iron-chorus-hero-jump` | `src/assets/devlog/2026-10-iron-chorus/riff-racers-devlog-iron-chorus-hero-jump.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-iron-chorus-trailer-poster` | `src/assets/devlog/2026-10-iron-chorus/riff-racers-devlog-iron-chorus-trailer-poster.jpg` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-meet-the-drivers-daniel-stormforge` | `src/assets/devlog/2026-12-meet-the-drivers/daniel-stormforge-and-kart.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` |
| `devlog-meet-the-drivers-imani-reed` | `src/assets/devlog/2026-12-meet-the-drivers/imani-reed-and-kart.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` |
| `devlog-meet-the-drivers-jax-monroe` | `src/assets/devlog/2026-12-meet-the-drivers/jax-monroe-and-kart.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` |
| `devlog-meet-the-drivers-leo-cruz` | `src/assets/devlog/2026-12-meet-the-drivers/leo-cruz-and-kart.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` |
| `devlog-meet-the-drivers-luca-moretti` | `src/assets/devlog/2026-12-meet-the-drivers/luca-moretti-and-kart.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` |
| `devlog-meet-the-drivers-mika-blaze` | `src/assets/devlog/2026-12-meet-the-drivers/mika-blaze-and-kart.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` |
| `devlog-meet-the-drivers-nia-solara` | `src/assets/devlog/2026-12-meet-the-drivers/nia-solara-and-kart.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` |
| `devlog-meet-the-drivers-rhythm-kaur` | `src/assets/devlog/2026-12-meet-the-drivers/rhythm-kaur-and-kart.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` |
| `devlog-meet-the-drivers-sage-chen` | `src/assets/devlog/2026-12-meet-the-drivers/sage-chen-and-kart.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` |
| `devlog-meet-the-drivers-tex-rivers` | `src/assets/devlog/2026-12-meet-the-drivers/tex-rivers-and-kart.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` |
| `devlog-meet-the-drivers-trailer-poster` | `src/assets/devlog/2026-12-meet-the-drivers/trailer-poster.jpg` | owner-supplied | owner, 2026-12-31, website | - | `youtube-meet-the-drivers-trailer`, `captures-0-3-2-alpha`, `owner-meet-the-drivers-approval` |
| `devlog-meet-the-drivers-valen-koa` | `src/assets/devlog/2026-12-meet-the-drivers/valen-koa-and-kart.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` |
| `devlog-meet-the-drivers-zoe-volt` | `src/assets/devlog/2026-12-meet-the-drivers/zoe-volt-and-kart.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` |
| `devlog-razorline-riot-core-pit-hazards` | `src/assets/devlog/2026-10-razorline-riot/riff-racers-devlog-razorline-riot-core-pit-hazards.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-razorline-riot-finale` | `src/assets/devlog/2026-10-razorline-riot/riff-racers-devlog-razorline-riot-finale.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-razorline-riot-outer-ring` | `src/assets/devlog/2026-10-razorline-riot/riff-racers-devlog-razorline-riot-outer-ring.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-razorline-riot-pitlane` | `src/assets/devlog/2026-10-razorline-riot/riff-racers-devlog-razorline-riot-pitlane.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-reforging-metal-world-laps-poster` | `src/assets/devlog/2026-12-reforging-metal-world/metal-world-full-laps-poster.jpg` | owner-supplied | owner, 2026-12-30, website | - | `youtube-metal-world-full-laps`, `owner-metal-world-video` |
| `devlog-thunderforge-forge-interior` | `src/assets/devlog/2026-10-thunderforge/thunderforge-forge-interior.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-thunderforge-maintenance-tunnel` | `src/assets/devlog/2026-10-thunderforge/thunderforge-maintenance-tunnel.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-thunderforge-start-finish` | `src/assets/devlog/2026-10-thunderforge/thunderforge-start-finish.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-thunderforge-the-hammer` | `src/assets/devlog/2026-10-thunderforge/thunderforge-the-hammer.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-thunderforge-thunder-run` | `src/assets/devlog/2026-10-thunderforge/thunderforge-thunder-run.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-thunderforge-trailer-poster` | `src/assets/devlog/2026-10-thunderforge/thunderforge-trailer-poster.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-ui-sprint-accessibility-options` | `src/assets/devlog/2026-11-ui-sprint/riff-racers-ui-accessibility-options.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-ui-sprint-championship-hub-series-card` | `src/assets/devlog/2026-11-ui-sprint/riff-racers-ui-championship-hub-series-card.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-ui-sprint-driver-select-after-720p` | `src/assets/devlog/2026-11-ui-sprint/riff-racers-ui-driver-select-after-720p.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-ui-sprint-driver-select-before-720p` | `src/assets/devlog/2026-11-ui-sprint/riff-racers-ui-driver-select-before-720p.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-ui-sprint-grid-forecast-and-tyres` | `src/assets/devlog/2026-11-ui-sprint/riff-racers-ui-grid-forecast-and-tyres.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-ui-sprint-handheld-track-select-1280x800` | `src/assets/devlog/2026-11-ui-sprint/riff-racers-ui-handheld-track-select-1280x800.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-ui-sprint-photo-finish-podium` | `src/assets/devlog/2026-11-ui-sprint/riff-racers-ui-photo-finish-podium.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-ui-sprint-race-hud-after` | `src/assets/devlog/2026-11-ui-sprint/riff-racers-ui-race-hud-after.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-ui-sprint-race-hud-before` | `src/assets/devlog/2026-11-ui-sprint/riff-racers-ui-race-hud-before.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-ui-sprint-riff-rewind-offer` | `src/assets/devlog/2026-11-ui-sprint/riff-racers-ui-riff-rewind-offer.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-ui-sprint-track-select-after` | `src/assets/devlog/2026-11-ui-sprint/riff-racers-ui-track-select-after.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-ui-sprint-track-select-before` | `src/assets/devlog/2026-11-ui-sprint/riff-racers-ui-track-select-before.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration` |
| `devlog-under-the-hood-image` | `src/assets/devlog/2026-10-under-the-hood/riff-racers-devlog-under-the-hood.webp` | owner-supplied | owner, 2026-11-29, website | - | `brimframe-devlog-assets`, `owner-devlog-migration`, `owner-image-rights` |
| `driver-daniel-stormforge` | `src/assets/media/drivers/daniel-stormforge.png` | owner-supplied | owner, 2026-12-31, website | - | `game-driver-portraits`, `owner-meet-the-drivers-order` |
| `driver-imani-reed` | `src/assets/media/drivers/imani-reed.png` | owner-supplied | owner, 2026-12-31, website | - | `game-driver-portraits`, `owner-meet-the-drivers-order` |
| `driver-jax-monroe` | `src/assets/media/drivers/jax-monroe.png` | owner-supplied | owner, 2026-12-31, website | - | `game-driver-portraits`, `owner-meet-the-drivers-order` |
| `driver-leo-cruz` | `src/assets/media/drivers/leo-cruz.png` | owner-supplied | owner, 2026-12-31, website | - | `game-driver-portraits`, `owner-meet-the-drivers-order` |
| `driver-luca-moretti` | `src/assets/media/drivers/luca-moretti.png` | owner-supplied | owner, 2026-12-31, website | - | `game-driver-portraits`, `owner-meet-the-drivers-order` |
| `driver-mika-blaze` | `src/assets/media/drivers/mika-blaze.png` | owner-supplied | owner, 2026-12-31, website | - | `game-driver-portraits`, `owner-meet-the-drivers-order` |
| `driver-nia-solara` | `src/assets/media/drivers/nia-solara.png` | owner-supplied | owner, 2026-12-31, website | - | `game-driver-portraits`, `owner-meet-the-drivers-order` |
| `driver-rhythm-kaur` | `src/assets/media/drivers/rhythm-kaur.png` | owner-supplied | owner, 2026-12-31, website | - | `game-driver-portraits`, `owner-meet-the-drivers-order` |
| `driver-sage-chen` | `src/assets/media/drivers/sage-chen.png` | owner-supplied | owner, 2026-12-31, website | - | `game-driver-portraits`, `owner-meet-the-drivers-order` |
| `driver-tex-rivers` | `src/assets/media/drivers/tex-rivers.png` | owner-supplied | owner, 2026-12-31, website | - | `game-driver-portraits`, `owner-meet-the-drivers-order` |
| `driver-valen-koa` | `src/assets/media/drivers/valen-koa.png` | owner-supplied | owner, 2026-12-31, website | - | `game-driver-portraits`, `owner-meet-the-drivers-order` |
| `driver-zoe-volt` | `src/assets/media/drivers/zoe-volt.png` | owner-supplied | owner, 2026-12-31, website | - | `game-driver-portraits`, `owner-meet-the-drivers-order` |
| `kart-backroad-kart` | `src/assets/media/karts/backroad-kart.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` |
| `kart-dance-fusion-kart` | `src/assets/media/karts/dance-fusion-kart.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` |
| `kart-drum-bass-kart` | `src/assets/media/karts/drum-bass-kart.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` |
| `kart-hard-rock-kart` | `src/assets/media/karts/hard-rock-kart.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` |
| `kart-indie-pop-kart` | `src/assets/media/karts/indie-pop-kart.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` |
| `kart-iron-valkyrie` | `src/assets/media/karts/iron-valkyrie.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` |
| `kart-italo-disco-kart` | `src/assets/media/karts/italo-disco-kart.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` |
| `kart-latin-pop-kart` | `src/assets/media/karts/latin-pop-kart.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` |
| `kart-lofi-kart` | `src/assets/media/karts/lofi-kart.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` |
| `kart-neo-soul-kart` | `src/assets/media/karts/neo-soul-kart.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` |
| `kart-percussion-kart` | `src/assets/media/karts/percussion-kart.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` |
| `kart-punk-rock-kart` | `src/assets/media/karts/punk-rock-kart.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` |
| `key-art-banner` | `src/assets/brand/riffcharged-racing-key-art.jpg` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-final-pictures-order` |
| `logo` | `src/assets/brand/riffcharged-racing-logo.png` | owner-supplied | owner, 2026-12-22, website | - | `owner-rebranding-2026-12` |
| `preview-driver-daniel-stormforge` | `src/assets/media/previews/driver-daniel-stormforge.jpg` | owner-supplied | owner, 2026-12-31, website | `driver-daniel-stormforge` | `game-driver-portraits`, `owner-rebranding-2026-12`, `owner-meet-the-drivers-order` |
| `preview-driver-imani-reed` | `src/assets/media/previews/driver-imani-reed.jpg` | owner-supplied | owner, 2026-12-31, website | `driver-imani-reed` | `game-driver-portraits`, `owner-rebranding-2026-12`, `owner-meet-the-drivers-order` |
| `preview-driver-jax-monroe` | `src/assets/media/previews/driver-jax-monroe.jpg` | owner-supplied | owner, 2026-12-31, website | `driver-jax-monroe` | `game-driver-portraits`, `owner-rebranding-2026-12`, `owner-meet-the-drivers-order` |
| `preview-driver-leo-cruz` | `src/assets/media/previews/driver-leo-cruz.jpg` | owner-supplied | owner, 2026-12-31, website | `driver-leo-cruz` | `game-driver-portraits`, `owner-rebranding-2026-12`, `owner-meet-the-drivers-order` |
| `preview-driver-luca-moretti` | `src/assets/media/previews/driver-luca-moretti.jpg` | owner-supplied | owner, 2026-12-31, website | `driver-luca-moretti` | `game-driver-portraits`, `owner-rebranding-2026-12`, `owner-meet-the-drivers-order` |
| `preview-driver-mika-blaze` | `src/assets/media/previews/driver-mika-blaze.jpg` | owner-supplied | owner, 2026-12-31, website | `driver-mika-blaze` | `game-driver-portraits`, `owner-rebranding-2026-12`, `owner-meet-the-drivers-order` |
| `preview-driver-nia-solara` | `src/assets/media/previews/driver-nia-solara.jpg` | owner-supplied | owner, 2026-12-31, website | `driver-nia-solara` | `game-driver-portraits`, `owner-rebranding-2026-12`, `owner-meet-the-drivers-order` |
| `preview-driver-rhythm-kaur` | `src/assets/media/previews/driver-rhythm-kaur.jpg` | owner-supplied | owner, 2026-12-31, website | `driver-rhythm-kaur` | `game-driver-portraits`, `owner-rebranding-2026-12`, `owner-meet-the-drivers-order` |
| `preview-driver-sage-chen` | `src/assets/media/previews/driver-sage-chen.jpg` | owner-supplied | owner, 2026-12-31, website | `driver-sage-chen` | `game-driver-portraits`, `owner-rebranding-2026-12`, `owner-meet-the-drivers-order` |
| `preview-driver-tex-rivers` | `src/assets/media/previews/driver-tex-rivers.jpg` | owner-supplied | owner, 2026-12-31, website | `driver-tex-rivers` | `game-driver-portraits`, `owner-rebranding-2026-12`, `owner-meet-the-drivers-order` |
| `preview-driver-valen-koa` | `src/assets/media/previews/driver-valen-koa.jpg` | owner-supplied | owner, 2026-12-31, website | `driver-valen-koa` | `game-driver-portraits`, `owner-rebranding-2026-12`, `owner-meet-the-drivers-order` |
| `preview-driver-zoe-volt` | `src/assets/media/previews/driver-zoe-volt.jpg` | owner-supplied | owner, 2026-12-31, website | `driver-zoe-volt` | `game-driver-portraits`, `owner-rebranding-2026-12`, `owner-meet-the-drivers-order` |
| `preview-drivers` | `src/assets/media/previews/drivers.jpg` | owner-supplied | owner, 2026-12-31, website | - | `game-driver-portraits`, `owner-rebranding-2026-12`, `owner-meet-the-drivers-order` |
| `roster-twelve-drivers` | `src/assets/media/roster/riffcharged-racing-twelve-drivers.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` |
| `roster-twelve-karts` | `src/assets/media/roster/riffcharged-racing-twelve-karts.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` |
| `social-card` | `src/assets/brand/riffcharged-racing-social-card.png` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-rebranding-2026-12`, `owner-meet-the-drivers-order` |
| `track-cathedral-circuit-broken-gallery` | `src/assets/media/tracks/cathedral-circuit-broken-gallery.webp` | owner-supplied | owner, 2026-11-29, website | - | `devlog-captures-documented`, `owner-capture-approval` |
| `track-cathedral-circuit-cloister-cut` | `src/assets/media/tracks/cathedral-circuit-cloister-cut.webp` | owner-supplied | owner, 2026-11-29, website | - | `devlog-captures-documented`, `owner-capture-approval` |
| `track-cathedral-circuit-crowd-0-3-2` | `src/assets/media/tracks/riffcharged-racing-world01-cathedral-circuit-crowd-2ae01a1-20261231.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-final-pictures-order` |
| `track-cathedral-circuit-grand-apse` | `src/assets/media/tracks/cathedral-circuit-grand-apse.webp` | owner-supplied | owner, 2026-11-29, website | - | `devlog-captures-documented`, `owner-capture-approval` |
| `track-cathedral-circuit-hazard-0-3-2` | `src/assets/media/tracks/riffcharged-racing-world01-cathedral-circuit-hazard-2ae01a1-20261231.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-final-pictures-order` |
| `track-cathedral-circuit-lead-0-3-2` | `src/assets/media/tracks/riffcharged-racing-world01-cathedral-circuit-lead-2ae01a1-20261231.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` |
| `track-cathedral-circuit-overview-0-3-0` | `src/assets/media/tracks/riffcharged-racing-world01-cathedral-circuit-overview-d3caa61-20261230.webp` | owner-supplied | owner, 2026-12-30, website | - | `captures-0-3-0-alpha-1`, `owner-metal-world-refresh` |
| `track-cathedral-circuit-overview-0-3-2` | `src/assets/media/tracks/riffcharged-racing-world01-cathedral-circuit-overview-2ae01a1-20261231.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-final-pictures-order` |
| `track-cathedral-circuit-pitlane-0-3-2` | `src/assets/media/tracks/riffcharged-racing-world01-cathedral-circuit-pitlane-2ae01a1-20261231.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-final-pictures-order` |
| `track-cathedral-circuit-race-bend-0-3-2` | `src/assets/media/tracks/riffcharged-racing-world01-cathedral-circuit-race-bend-2ae01a1-20261231.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` |
| `track-cathedral-circuit-race-display-0-3-2` | `src/assets/media/tracks/riffcharged-racing-world01-cathedral-circuit-race-display-2ae01a1-20261231.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-final-pictures-order` |
| `track-cathedral-circuit-race-pack-0-3-2` | `src/assets/media/tracks/riffcharged-racing-world01-cathedral-circuit-race-pack-2ae01a1-20261231.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` |
| `track-cathedral-circuit-race-side-by-side-0-3-2` | `src/assets/media/tracks/riffcharged-racing-world01-cathedral-circuit-race-side-by-side-2ae01a1-20261231.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` |
| `track-cathedral-circuit` | `src/assets/media/tracks/cathedral-circuit.webp` | owner-supplied | owner, 2026-11-29, website | - | `devlog-captures-documented`, `owner-capture-approval` |
| `track-frostfire-run-crowd-0-3-2` | `src/assets/media/tracks/riffcharged-racing-world01-frostfire-run-crowd-2ae01a1-20261231.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-final-pictures-order` |
| `track-frostfire-run-dragons-maw` | `src/assets/media/tracks/frostfire-run-dragons-maw.webp` | owner-supplied | owner, 2026-11-29, website | - | `devlog-captures-documented`, `owner-capture-approval` |
| `track-frostfire-run-glacier-cut` | `src/assets/media/tracks/frostfire-run-glacier-cut.webp` | owner-supplied | owner, 2026-11-29, website | - | `devlog-captures-documented`, `owner-capture-approval` |
| `track-frostfire-run-hazard-0-3-2` | `src/assets/media/tracks/riffcharged-racing-world01-frostfire-run-hazard-2ae01a1-20261231.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-final-pictures-order` |
| `track-frostfire-run-hellfire-leap` | `src/assets/media/tracks/frostfire-run-hellfire-leap.webp` | owner-supplied | owner, 2026-11-29, website | - | `devlog-captures-documented`, `owner-capture-approval` |
| `track-frostfire-run-lead-0-3-2` | `src/assets/media/tracks/riffcharged-racing-world01-frostfire-run-lead-2ae01a1-20261231.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` |
| `track-frostfire-run-overview-0-3-0` | `src/assets/media/tracks/riffcharged-racing-world01-frostfire-run-overview-d3caa61-20261230.webp` | owner-supplied | owner, 2026-12-30, website | - | `captures-0-3-0-alpha-1`, `owner-metal-world-refresh` |
| `track-frostfire-run-overview-0-3-2` | `src/assets/media/tracks/riffcharged-racing-world01-frostfire-run-overview-2ae01a1-20261231.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-final-pictures-order` |
| `track-frostfire-run-pitlane-0-3-2` | `src/assets/media/tracks/riffcharged-racing-world01-frostfire-run-pitlane-2ae01a1-20261231.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-final-pictures-order` |
| `track-frostfire-run-race-boost-0-3-2` | `src/assets/media/tracks/riffcharged-racing-world01-frostfire-run-race-boost-2ae01a1-20261231.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` |
| `track-frostfire-run-race-chase-0-3-2` | `src/assets/media/tracks/riffcharged-racing-world01-frostfire-run-race-chase-2ae01a1-20261231.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` |
| `track-frostfire-run-race-ice-0-3-2` | `src/assets/media/tracks/riffcharged-racing-world01-frostfire-run-race-ice-2ae01a1-20261231.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` |
| `track-frostfire-run` | `src/assets/media/tracks/frostfire-run.webp` | owner-supplied | owner, 2026-11-29, website | - | `devlog-captures-documented`, `owner-capture-approval` |
| `track-iron-chorus-amp-canyon` | `src/assets/media/tracks/iron-chorus-amp-canyon.webp` | owner-supplied | owner, 2026-11-29, website | - | `devlog-captures-undocumented`, `owner-capture-approval` |
| `track-iron-chorus-backstage-cut` | `src/assets/media/tracks/iron-chorus-backstage-cut.webp` | owner-supplied | owner, 2026-11-29, website | - | `devlog-captures-undocumented`, `owner-capture-approval` |
| `track-iron-chorus-crowd-0-3-2` | `src/assets/media/tracks/riffcharged-racing-world01-iron-chorus-crowd-2ae01a1-20261231.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-final-pictures-order` |
| `track-iron-chorus-grandstand-view-0-3-0` | `src/assets/media/tracks/riffcharged-racing-world01-iron-chorus-grandstand-view-d3caa61-20261230.webp` | owner-supplied | owner, 2026-12-30, website | - | `captures-0-3-0-alpha-1`, `owner-metal-world-refresh` |
| `track-iron-chorus-grandstand-view-0-3-2` | `src/assets/media/tracks/riffcharged-racing-world01-iron-chorus-grandstand-view-2ae01a1-20261231.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-final-pictures-order` |
| `track-iron-chorus-hazard-0-3-2` | `src/assets/media/tracks/riffcharged-racing-world01-iron-chorus-hazard-2ae01a1-20261231.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-final-pictures-order` |
| `track-iron-chorus-hero-0-3-0` | `src/assets/media/tracks/riffcharged-racing-world01-iron-chorus-hero-d3caa61-20261230.webp` | owner-supplied | owner, 2026-12-30, website | - | `captures-0-3-0-alpha-1`, `owner-metal-world-refresh` |
| `track-iron-chorus-lead-0-3-2` | `src/assets/media/tracks/riffcharged-racing-world01-iron-chorus-lead-2ae01a1-20261231.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` |
| `track-iron-chorus-overview-0-3-0` | `src/assets/media/tracks/riffcharged-racing-world01-iron-chorus-overview-d3caa61-20261230.webp` | owner-supplied | owner, 2026-12-30, website | - | `captures-0-3-0-alpha-1`, `owner-metal-world-refresh` |
| `track-iron-chorus-overview-0-3-2` | `src/assets/media/tracks/riffcharged-racing-world01-iron-chorus-overview-2ae01a1-20261231.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-final-pictures-order` |
| `track-iron-chorus-pitlane-0-3-2` | `src/assets/media/tracks/riffcharged-racing-world01-iron-chorus-pitlane-2ae01a1-20261231.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-final-pictures-order` |
| `track-iron-chorus-pitlane-entry-0-3-2` | `src/assets/media/tracks/riffcharged-racing-world01-iron-chorus-pitlane-entry-2ae01a1-20261231.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-final-pictures-order` |
| `track-iron-chorus-pitlane-exit-0-3-2` | `src/assets/media/tracks/riffcharged-racing-world01-iron-chorus-pitlane-exit-2ae01a1-20261231.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-final-pictures-order` |
| `track-iron-chorus-race-grate-0-3-2` | `src/assets/media/tracks/riffcharged-racing-world01-iron-chorus-race-grate-2ae01a1-20261231.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` |
| `track-iron-chorus-race-speakers-0-3-2` | `src/assets/media/tracks/riffcharged-racing-world01-iron-chorus-race-speakers-2ae01a1-20261231.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` |
| `track-iron-chorus-race-start-0-3-2` | `src/assets/media/tracks/riffcharged-racing-world01-iron-chorus-race-start-2ae01a1-20261231.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` |
| `track-iron-chorus-service-lane` | `src/assets/media/tracks/iron-chorus-service-lane.webp` | owner-supplied | owner, 2026-11-29, website | - | `devlog-captures-undocumented`, `owner-capture-approval` |
| `track-iron-chorus` | `src/assets/media/tracks/iron-chorus.webp` | owner-supplied | owner, 2026-11-29, website | - | `devlog-captures-undocumented`, `owner-capture-approval` |
| `track-razorline-riot-catwalk-jump` | `src/assets/media/tracks/razorline-riot-catwalk-jump.webp` | owner-supplied | owner, 2026-11-29, website | - | `devlog-captures-undocumented`, `owner-capture-approval` |
| `track-razorline-riot-crowd-0-3-2` | `src/assets/media/tracks/riffcharged-racing-world01-razorline-riot-crowd-2ae01a1-20261231.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-final-pictures-order` |
| `track-razorline-riot-hazard-0-3-2` | `src/assets/media/tracks/riffcharged-racing-world01-razorline-riot-hazard-2ae01a1-20261231.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-final-pictures-order` |
| `track-razorline-riot-knife-alley` | `src/assets/media/tracks/razorline-riot-knife-alley.webp` | owner-supplied | owner, 2026-11-29, website | - | `devlog-captures-undocumented`, `owner-capture-approval` |
| `track-razorline-riot-lead-0-3-2` | `src/assets/media/tracks/riffcharged-racing-world01-razorline-riot-lead-2ae01a1-20261231.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` |
| `track-razorline-riot-overview-0-3-0` | `src/assets/media/tracks/riffcharged-racing-world01-razorline-riot-overview-d3caa61-20261230.webp` | owner-supplied | owner, 2026-12-30, website | - | `captures-0-3-0-alpha-1`, `owner-metal-world-refresh` |
| `track-razorline-riot-overview-0-3-2` | `src/assets/media/tracks/riffcharged-racing-world01-razorline-riot-overview-2ae01a1-20261231.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-final-pictures-order` |
| `track-razorline-riot-pitlane-0-3-2` | `src/assets/media/tracks/riffcharged-racing-world01-razorline-riot-pitlane-2ae01a1-20261231.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-final-pictures-order` |
| `track-razorline-riot-race-bend-0-3-2` | `src/assets/media/tracks/riffcharged-racing-world01-razorline-riot-race-bend-2ae01a1-20261231.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` |
| `track-razorline-riot-race-bridge-0-3-2` | `src/assets/media/tracks/riffcharged-racing-world01-razorline-riot-race-bridge-2ae01a1-20261231.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` |
| `track-razorline-riot-race-start-0-3-2` | `src/assets/media/tracks/riffcharged-racing-world01-razorline-riot-race-start-2ae01a1-20261231.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` |
| `track-razorline-riot-razor-bridge` | `src/assets/media/tracks/razorline-riot-razor-bridge.webp` | owner-supplied | owner, 2026-11-29, website | - | `devlog-captures-undocumented`, `owner-capture-approval` |
| `track-razorline-riot` | `src/assets/media/tracks/razorline-riot.webp` | owner-supplied | owner, 2026-11-29, website | - | `devlog-captures-undocumented`, `owner-capture-approval` |
| `track-thunderforge-broken-bridge` | `src/assets/media/tracks/thunderforge-broken-bridge.webp` | owner-supplied | owner, 2026-11-29, website | - | `devlog-captures-documented`, `owner-capture-approval` |
| `track-thunderforge-crowd-0-3-2` | `src/assets/media/tracks/riffcharged-racing-world01-thunderforge-crowd-2ae01a1-20261231.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-final-pictures-order` |
| `track-thunderforge-furnace-cut` | `src/assets/media/tracks/thunderforge-furnace-cut.webp` | owner-supplied | owner, 2026-11-29, website | - | `devlog-captures-documented`, `owner-capture-approval` |
| `track-thunderforge-hazard-0-3-2` | `src/assets/media/tracks/riffcharged-racing-world01-thunderforge-hazard-2ae01a1-20261231.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-final-pictures-order` |
| `track-thunderforge-lead-0-3-2` | `src/assets/media/tracks/riffcharged-racing-world01-thunderforge-lead-2ae01a1-20261231.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` |
| `track-thunderforge-lightning-climb` | `src/assets/media/tracks/thunderforge-lightning-climb.webp` | owner-supplied | owner, 2026-11-29, website | - | `devlog-captures-documented`, `owner-capture-approval` |
| `track-thunderforge-overview-0-3-0` | `src/assets/media/tracks/riffcharged-racing-world01-thunderforge-overview-d3caa61-20261230.webp` | owner-supplied | owner, 2026-12-30, website | - | `captures-0-3-0-alpha-1`, `owner-metal-world-refresh` |
| `track-thunderforge-overview-0-3-2` | `src/assets/media/tracks/riffcharged-racing-world01-thunderforge-overview-2ae01a1-20261231.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-final-pictures-order` |
| `track-thunderforge-pitlane-0-3-2` | `src/assets/media/tracks/riffcharged-racing-world01-thunderforge-pitlane-2ae01a1-20261231.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-final-pictures-order` |
| `track-thunderforge-race-forge-0-3-2` | `src/assets/media/tracks/riffcharged-racing-world01-thunderforge-race-forge-2ae01a1-20261231.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` |
| `track-thunderforge-race-hall-0-3-2` | `src/assets/media/tracks/riffcharged-racing-world01-thunderforge-race-hall-2ae01a1-20261231.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` |
| `track-thunderforge-race-smoke-0-3-2` | `src/assets/media/tracks/riffcharged-racing-world01-thunderforge-race-smoke-2ae01a1-20261231.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-meet-the-drivers-order` |
| `track-thunderforge-twelve-bays-0-3-0` | `src/assets/media/tracks/riffcharged-racing-world01-thunderforge-twelve-bays-d3caa61-20261230.webp` | owner-supplied | owner, 2026-12-30, website | - | `captures-0-3-0-alpha-1`, `owner-metal-world-refresh` |
| `track-thunderforge-twelve-bays-0-3-2` | `src/assets/media/tracks/riffcharged-racing-world01-thunderforge-twelve-bays-2ae01a1-20261231.webp` | owner-supplied | owner, 2026-12-31, website | - | `captures-0-3-2-alpha`, `owner-final-pictures-order` |
| `track-thunderforge` | `src/assets/media/tracks/thunderforge.webp` | owner-supplied | owner, 2026-11-29, website | - | `devlog-captures-documented`, `owner-capture-approval` |

## Release state (5)

| Release | Phase | State | Version | Date | Platforms | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| `alpha` | alpha | archived | 0.1.0-alpha.1 | 2026-11-30 | windows/itch-io (available), linux/itch-io (available) | `itch-alpha-download`, `github-alpha-release` |
| `sprint-05` | alpha | archived | 0.2.0-alpha.1 | 2026-12-06 | windows/itch-io (available), linux/itch-io (available), macos/itch-io (available) | `itch-macos-download`, `github-0-2-0-alpha-1-release` |
| `sprint-06` | alpha | archived | 0.3.0-alpha.1 | 2026-12-30 | windows/itch-io (available), linux/itch-io (available), macos/itch-io (available) | `itch-0-3-0-download`, `github-0-3-0-alpha-1-release` |
| `alpha-0-3-1` | alpha | archived | 0.3.1-alpha.1 | 2026-12-30 | windows/itch-io (available), linux/itch-io (available), macos/itch-io (available) | `github-0-3-1-alpha-1-release` |
| `alpha-0-3-2` | alpha | available | 0.3.2-alpha | 2026-12-31 | windows/itch-io (available), linux/itch-io (available), macos/itch-io (available) | `itch-0-3-2-download`, `github-0-3-2-alpha-release` |

