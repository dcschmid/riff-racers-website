# ADR 0007: Align the design system with the existing Riff Racers brand

- Status: accepted (work package A02 follow-up, 2026-11-29). Supersedes the palette, typeface and
  light-theme parts of ADR 0005 and the font choice in ADR 0006.

## Context

ADR 0005 chose a palette and typefaces because no approved brand sources were available. The owner
then allowed the game and Brimframe repositories to be read and pointed to the itch.io page
(`docs/brand-audit.md`). They contain an official logo, a documented Core palette, Lato as the UI
face, a Metal world theme, and an itch.io theme. The proposal conflicted with all of them (yellow on
asphalt versus neon cyan, pink and orange on navy; no light theme in the brand).

## Decision

- **Keep** the structure that was independent of those sources: the "Tempo Grid" idea (bars,
  label rail, waveform), the three-tier token model, the world allow-list, the component set, the
  tests and the style guide gating.
- **Replace** the proposal with the real brand: dark only; surfaces and text from the itch.io
  theme; accent, focus, status and the decorative brand trio from the game's Core tokens; Lato (900
  italic display, 700, 400) instead of Big Shoulders and Atkinson; the waveform rule (echoing the
  logo's equaliser and the game's "waveform" motif) instead of the dashed lane.
- **Core accent is the itch.io coral `#FF5A5F`** (owner decision, 2026-11-29; the first recommendation
  was the game's action cyan). Text on the coral fill is ink (6.42:1), never white (3.05:1, below AA
  for normal text, which is what itch.io's own buttons use). Cyan remains the info/status colour and
  part of the decorative brand trio.
- **Known cost: Metal is less separable from the core.** Coral is hue 358 degrees, Metal's ember
  `#FF380B` is hue 11 degrees (13 degrees apart; lightness 68 versus 52). Side by side they are
  distinguishable, but colour alone no longer carries the core/world difference. What still marks a
  world block is structural: a 4px accent edge and a coloured rail label, which core blocks do not
  have. If Metal needs to read as clearly different in context, options are Metal's own secondary
  orange `#FF7A14`, or a texture/background from approved Metal art (open decision 16).
- **Layout follows the itch.io page**: a centred column on a darker page, the key-art banner first,
  copy on the left and captures stacked on the right.
- **Metal World** uses the game's own Metal accent. Its secondary colour, background and textures
  are not used until needed or approved.

## Consequences

- No light theme and no `light-dark()`: simpler tokens and tests.
- The logo, banner and capture were confirmed for public use by the owner on 2026-11-29. The banner's
  provenance is still undocumented (open decision 20).
- The three direction mockups from the first pass are history; their screenshots stay, their HTML
  sources were removed because they depended on fonts that no longer ship.
