# ADR 0005: Brand direction "Tempo Grid"

- Status: accepted (work package A02, 2026-11-29); **superseded in part by ADR 0007** (palette, typefaces, light theme and the lane rule were replaced once the real brand sources were available).

## Context

Riff Racers is a music-world arcade kart racer. Each world is a genre; Metal World 1 is only the
first. The identity must therefore work for any genre, read as racing and as music, and avoid a
template look. No approved logo, palette or game capture exists in this repository (see
`docs/inventory.md`), so the direction rests on type, colour and structure only.

## Options (historical captures in `docs/design/screenshots/direction-*.png`; the HTML sources were removed)

|                | Idea                                                                                     | Verdict                                                                                                             |
| -------------- | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| A. Pit Board   | Timing-board rows, condensed numerals.                                                   | Reads as motorsport only; says nothing about music. Its label style was kept for status labels.                     |
| B. Tempo Grid  | A score: bar lines, a four-beat grid, a dashed lane marking that is also a row of beats. | **Chosen.**                                                                                                         |
| C. Kerb Poster | Red/white kerb stripes, slanted flat-colour type.                                        | Instantly "racing", but the red stripe fights every non-red world and slanted display type does not hold at length. |

## Decision

Direction B, with these concrete consequences:

1. **Signature element:** the lane rule, a dashed line in the accent colour. Road marking and
   rhythm at once, and genre-neutral.
2. **Layout:** content is organised in "bars" (FeatureBlock): a narrow label rail, a bar line, then
   content. Asymmetric, no cards, no shadows.
3. **Type:** Big Shoulders Display (condensed, signage-like, uppercase) for display, Atkinson
   Hyperlegible Next for text. Chosen for tone (fast, loud, readable) and because Atkinson is
   designed for legibility. Both OFL-1.1.
4. **Colour:** cool asphalt and green-grey chalk neutrals plus road-marking yellow. Deliberately
   not violet/indigo, and not cream with rust. Light and dark are both designed.
5. **Worlds:** a world replaces only the accent trio (and an optional texture) on a block.

## Consequences

- The wordmark is plain display type until a logo exists. It is not presented as a logo.
- Yellow fills fail 3:1 against light paper (1.39:1), so every button keeps a text-colour border
  (about 15:1) to identify it (WCAG 1.4.11).
- Metal World colours are a placeholder proposal and must be replaced from approved game art.
