# Brand source audit

Date: 2026-11-29. Status legend: **verified** (read or fetched this session), **pending** (needs the
owner), **not copied** (deliberately left out).

> **Superseded in part (2026-12-22):** the game is now Riffcharged Racing with a new logo, key art, social card and icons
> (`src/assets/brand/riffcharged-racing-*`, `public/`). The files `riff-racers-*` named below were removed from the site
> and remain in the git history. Colours, type and tokens are unchanged.

## Scope and permission

The project owner granted read access to the game repository and the Brimframe repository on
2026-11-29, and later supplied the itch.io page URL. Everything below was **read only**; no file in
either repository was changed (both had uncommitted work from other sessions before and after).
The audit is partial by design: it covers brand, licence, capture and content sources, not the whole
repositories.

Read: game `CLAUDE.md`, `AGENTS.md`, `README.md`, `docs/art-style.md`, `docs/ui-design-system.md`,
`docs/credits-audit.md`, `docs/worlds/metal-world-1.md`, `docs/distribution.md`, `docs/releases.md`,
`docs/images/devlog/**/devlog-screenshot-notes.md`, `game/ui/common/tokens.lua`,
`game/content/ui_themes.lua`, `game/ui/presentation/palette.lua`, `assets/licenses/RIFF-LOGO.txt`,
`assets/licenses/lato-ofl-1.1.txt`, `THIRD_PARTY_NOTICES.txt`, and the logo files. Brimframe:
`README.md`, `AGENTS.md`, `src/config/{games,site,privacy}.ts`, `src/assets/**/README.md`, a
`sources.json`, `render.yaml`, the head of `global.css`, and one devlog capture. Public:
`https://brimframe.itch.io/riff-racers` (HTTP 200) and its two banner images.

## Brand sources (verified)

| Source                                                                                                                  | What it gives                                                                                                                                                      | Used for                                                   |
| ----------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------- |
| Official logo (`docs/reference/riff-racers-logo.png` in the game, `src/assets/games/riff-racers/logo.png` in Brimframe) | Neon chrome lettering, orange to pink gradient, cyan outline, equaliser                                                                                            | Shown unchanged in the style guide                         |
| Game UI tokens (`tokens.lua`)                                                                                           | Brand trio cyan `#0AD9FF`, pink `#FF0FA6`, orange `#FF7A14`; action cyan `#5DE4FF`; focus amber `#FFD166`; status colours; type floor of 18 units; 4px accent edge | Core accent, focus ring, waveform colours, status markers  |
| Game Metal theme (`ui_themes.lua`)                                                                                      | Metal accent `#FF380B`, secondary `#FF7A14`, background `#1B1D37`, motif "stage"; default motif "waveform"                                                         | Metal World accent (secondary and background not used yet) |
| Game art direction (`art-style.md`)                                                                                     | "Global Riff Racers branding remains genre-neutral; Metal imagery belongs to its world." Art direction changed on 2026-11-08 to true low-poly stylised 3D          | Confirms the core/world split                              |
| itch.io page theme                                                                                                      | Page `#0B0B12`, column `#17141F`, raised `#2E2B36`, border `#3A344A`, text `#F2F2F5`, accent coral `#FF5A5F`, Lato, weight 900 headings                            | Surfaces, text, column layout, copy                        |
| Lato (game UI face, itch.io font)                                                                                       | Black Italic for display, Bold for text; OFL-1.1 with Reserved Font Name "Lato"                                                                                    | The site's only typeface                                   |

The Brimframe studio brand (orange `#F97316`, Inter, its own wordmark) is a **separate brand** and is
deliberately not used here.

## Assets copied into this repository

All are local only; nothing is deployed. Hashes were compared with the sources after copying.

| File                                                           | Source                                                                                                                                                           | SHA-256                                                            | Status                                                                  |
| -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ----------------------------------------------------------------------- |
| `src/assets/brand/riff-racers-logo.png` (2172x724)             | Brimframe copy of the owner's original ("Neon Chrome Riff Racers Logo.png"), unchanged                                                                           | `52c6ccd6533a0a7a95a5a867dea58f39b9be643758617e9e8c57f7a73fc6bcde` | **approved for this site** (owner, 2026-11-29); see licence note        |
| `src/assets/brand/riff-racers-itch-banner.png` (2172x724)      | Public banner on the itch.io page, downloaded unchanged                                                                                                          | `378ffb4528fe3fbe0c477d65ffe55b53c82872b0979dc0809be99e38cec11e7e` | **approved for this site** (owner, 2026-11-29); provenance undocumented |
| `src/assets/brand/riff-racers-social-card.jpg` (1200x630)      | **Derived** from the itch.io banner: the unaltered banner scaled to 1200 wide and centred on the page background colour `#0B0B12` (nothing cropped or retouched) | `0ac14ed1f4d192d979029380b3575740ef3fddb38e6a6bbe82afd0e1943304bd` | approved with the banner (owner, 2026-11-29)                            |
| `src/assets/media/cathedral-circuit-race-hud.webp` (1920x1080) | Brimframe devlog UI-sprint capture, unchanged                                                                                                                    | `28b429d7aa584dbc5bb5d7733c11ea829b80553b8a60ba5f5fedf569a83975f7` | **approved for this site** (owner, 2026-11-29)                          |
| `src/assets/fonts/lato/*.woff2` (3 files)                      | `@fontsource/lato@5.3.0`, unmodified                                                                                                                             | see `src/assets/fonts/README.md`                                   | verified OFL-1.1                                                        |

**Logo licence note.** The game's `RIFF-LOGO.txt` says the owner supplied the logo and authorised it
as the title-screen logo of the game, that "no third-party or public redistribution license is
asserted", and that copyright remains with its owners. On 2026-11-29 the owner explicitly approved
public use of the logo on this website. The game repository's note was not changed (it is not
this repository's file); the owner may want to update it so the permission is recorded in one place.

**Banner provenance.** The banner and the 1408x1117 cover image on the itch.io page are polished key
art. The files do not say how they were produced (render, composite or concept art). The owner
approved the banner for this site; its provenance stays undocumented (open decision 20). The cover
image was not copied.

**Capture.** A real frame from a development build of the game (Cathedral Circuit, captured
2026-11-18 per the Brimframe README). Its HUD shows development-build values, so the caption and alt
text do not repeat them.

## Facts verified for public copy

- Public copy on the home page is the owner's own itch.io text, quoted verbatim: "Riff Racers is a
  fast arcade racing game built around speed, heavy music and tracks with their own personality." and
  "Currently in development."
- Metal World 1 has five tracks: Iron Chorus, Razorline Riot, Cathedral Circuit, Thunderforge, Frostfire
  Run (game `docs/worlds/metal-world-1.md`). Not used in copy yet.
- The game is built with Defold and Blender (itch.io text, game README).

## Do not repeat (stale or unconfirmed)

- "The first public demo is currently targeted for December 2026" and "six drivers and five karts":
  October 2026 capture notes, superseded. Release dates stay unconfirmed.
- Driver, kart and lap counts: they differ between documents and builds. Not published.
- Steam and an HTML5 build: the game's distribution doc says store integration is optional and
  nothing is published automatically. Both stay "not confirmed".

## Not copied (deliberately)

Brimframe's config holds the operator's contact and address data behind `legal.ready: false`
("keep false until ... reviewed"), plus its analytics and privacy provider list. None of it was
copied. Imprint, privacy notice and analytics for this site remain owner decisions (open decisions 7
and 8).

## Discrepancies noted

- Two logo exports exist (2048x682 in the game, 2172x724 in Brimframe). Same artwork (mean difference
  1.6 of 255 after normalising), different sizes. The larger Brimframe file, described as the
  unchanged owner original, was used.
- The itch.io page uses white text on its coral buttons: 3.05:1, below WCAG AA for normal text. The
  website does not copy that pairing.
- Coral `#FF5A5F` (itch.io accent) is hue-adjacent to Metal's ember `#FF380B` (13 degrees apart). The
  owner chose coral as the core accent anyway (ADR 0007), so the separation is now structural rather
  than by colour alone.
