# Roadmap content: an overview, highlights and world text for every sprint

- Date: 2026-12-06
- Status: **DONE locally, not committed, not pushed, not deployed** (the brief says not to push; Render deploys every push).
- Input: the owner's brief "Public Roadmap Content Enhancement", a follow-up to [roadmap-overhaul.md](roadmap-overhaul.md).

## What changed

- **Every sprint from 05 to 35** has a new overview of two to four sentences (always visible), four to six planned
  highlights, and where it adds something a "What changes for you" line and a "Towards <milestone>" line. All 31
  overviews are different; the build and a unit test check that.
- **Music worlds 02 to 10** each have a world text of their own in an "Explore the music world" panel. No track names
  exist for them yet, so the panel says the names are not announced. Metal World (the Alpha entry) lists its five
  published tracks with their genres and links.
- **Sprint 05** (still _In Development_, see below): its overview is in the "Next release" card, and its highlights are
  open on arrival. Every other highlight panel is closed.
- **Released items** keep their highlights as the original plan; the panel then points to the release notes for what
  shipped. Nothing turns into a delivered feature by a status change.
- **Data model** (`roadmapSchema`, one source of truth as before): `summary` is the overview (now up to 480 characters),
  `features` the highlights; new optional `playerExperience`, `milestoneContext`, `worldOverview`, `plannedTracks`, and
  `contentStatus` (`documented` | `provisional`). New rules: `roadmap-world` (world text only with a music world) and
  `roadmap-basis` (`documented` needs a design brief as source). All new fields go through the public-text checks.
- **UI:** two native `<details>` per sprint at most ("Explore planned features", "Explore the music world"), each with a
  hidden "of Sprint NN" so screen readers hear which sprint a control belongs to. No new JavaScript.
- **HTML budget (decision 66, resolved):** the roadmap page has its own budget of 140 KB; it is about 100 KB (17 KB
  compressed). Every other page keeps 80 KB.
- **Sources:** `owner-roadmap-content-2026-12` (this brief), `game-sprint-5-plan`, `game-sprint-6-plan`.

## Sources and what they cover

| Sprints                | Basis                                                                                                                                                                                                                                          |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 05                     | The owner's Sprint 5 brief and the game repository's Sprint 5 work: driving feel, tyres and pit strategy by race length, pit advice, shortcuts and jumps, five difficulty tiers, no scripted drama. `documented`.                              |
| 06                     | The owner's Sprint 6 package: per track two risky shortcuts, two optional jumps with a safe way round, at least four warned hazards, twelve pit bays, crowds and pit areas. Draft names of shortcuts and jumps are **not** used. `documented`. |
| 07, 08, 09             | The sprint boundaries in the Sprint 5 brief (rivalry reactions; pit strategy overhaul; a longer Riff Rewind) and what the Alpha already has (its release notes). `provisional`.                                                                |
| 14, 17, 27, 28, 29, 30 | The owner's own example highlights in this brief. No design documents exist yet. `provisional`.                                                                                                                                                |
| all others             | The sprint title and the confirmed directions of the roadmap brief, kept general. `provisional`.                                                                                                                                               |
| worlds 02–10           | Only the world names. The texts describe what the name says and that the world is still being designed. No track names, genres per track or mechanics were invented.                                                                           |

Corrections made while writing: Sprint 13 does not say co-op was tested only with virtual controllers (the owner
confirmed controller support on 2026-11-30, and a test guards that), and Sprint 31 does not mention dates (the page
disclaimer says once that no date is announced; the build asked for a source otherwise).

## Sprint 05 status

The brief says Sprint 05 is "TODO – Up Next" and that no status may change. The owner said earlier the same day that
Sprint 05 is in development, and the live site says so. The site keeps **In Development** and records the conflict as
decision 67. Switching is one line: `status: todo` in `src/content/roadmap/sprint-05.yaml`.

## Checks run (2026-12-06, clean copy, Node 22, pnpm 12.14.0)

| Check                                                                      | Result                                                                                        |
| -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `pnpm run verify` (types, lint, format, unit, build, both dist gates)      | **pass**: 0 type errors, 506 unit tests passed (1 skipped by design)                          |
| E2E, Firefox, whole suite                                                  | 458 passed, **5 failed**: the known track-page image count since `a42682f`, unrelated         |
| E2E, roadmap and accessibility, Firefox and Chromium                       | 162 passed in each                                                                            |
| axe WCAG 2.2 AA with every phase and every sprint panel open, 3 viewports  | no violations, no skipped heading level                                                       |
| Keyboard and no-JS: panels open with Enter and natively without JavaScript | pass (e2e)                                                                                    |
| Writing lint (human-writing skill) over all new texts                      | overall 97/100; remaining flags are proper names and the per-world "Five new original tracks" |
| Screenshots desktop 1366 px and mobile 375 px                              | checked by eye                                                                                |
| WebKit, Semgrep, external link check                                       | **not run** (WebKit and Semgrep cannot start on this machine; links need the network)         |

## Open points

- Decision 67 (Sprint 05 status) and 68 (replace early-plan texts once sprints and worlds are designed).
- The five failing track-page tests from `a42682f` still need the owner's call.
