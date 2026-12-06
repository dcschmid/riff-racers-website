# Roadmap overhaul: 35 sprints, five phases, a release version per sprint

- Date: 2026-12-06
- Status: **DONE locally, not committed, not pushed, not deployed.** Render deploys every push to `main`
  (`autoDeployTrigger: commit`), so pushing publishes the site: that stays the owner's decision.
- Input: the owner's brief "Public Development Roadmap & Release Versioning Overhaul", with one correction from the owner
  on the same day: **Sprint 05 is already in development** (the brief said TODO – Up Next). The site follows the owner's
  correction.

## What changed

- **Data model (single source of truth).**
  - `src/content/phases/` (new collection, 5 entries): title, summary, milestone.
  - `src/content/roadmap/` (reworked): one file per sprint, `sprint-05.yaml` to `sprint-35.yaml`, plus `sprints-01-04.yaml`
    for the released Alpha. Fields: phase, sprint (and `lastSprint` for a range), title, summary, `status` (nine values),
    `targetVersion`, `milestone`, `musicWorld`, `dlc`, `features`, `note`, `devlog`, `targetDate` with `dateSource`.
  - `src/content/releases/`: release records are now only what exists. `alpha.yaml` names its sprint (`roadmap:`), and a
    release has a `kind` (sprint, maintenance, hotfix). The placeholder records `beta.yaml` and `final-demo.yaml`
    ("The second milestone.") were removed: the plan lives in the roadmap as target versions.
  - `src/content/scope/planned.yaml` (new): tracks per world, the four layouts, drivers, planned native platforms.
  - `src/lib/content/roadmap.ts`: the view every page reads (phases with sprint ranges, phase status, milestone version,
    latest release, current sprint, scope counts) and the status vocabulary `STATUS_META`.
  - `src/lib/content/semver.ts`: semantic version precedence. The changelog now sorts versions with it.
- **Validation** (`rules.ts`, on every build): unique and gap-free sprint numbers, valid phase references, phases numbered
  without gaps and in sprint order, rising target versions (semver), exactly one milestone per phase, DLC numbers without
  gaps and with a music world, unique music worlds, released sprint ⇔ shipped release record, unique release versions,
  maintenance and hotfix releases tied to a sprint, dates only with a source, no download offer in a plan; roadmap and
  phase texts now go through the public-text checks (dates, placeholders, duplicates, availability).
- **Roadmap page** (`/roadmap/`, same address): hero with the brief's copy and the disclaimer; "Current development" with
  the latest release (Public Alpha, 0.1.0-alpha.1, 30 November 2026, itch.io download, release notes) and the next release
  (Sprint 05, Ultimate Racing Experience, 0.2.0-alpha.1, In Development, date not announced); "The long-term plan" with the
  planned scope (35 / 10 / 50 / 200 / 12 / 5, base game versus DLC, the four layouts); the timeline of five phases
  (native `<details>`, Phase 02 open by default, Expand all / Collapse all, jump list, deep links open their phase);
  the roadmap / changelog / devlog navigation.
- **Components** (`src/components/roadmap/`): `ReleaseStatus`, `ReleaseOverview` (cards, or `compact` for the start page),
  `RoadmapScope`, `RoadmapTimeline`, `RoadmapPhase`, `RoadmapSprint`.
- **Other pages.** Start page: compact development overview in "Where it stands" (latest release, next release, target
  version, status); the Play Alpha button is unchanged. Changelog: each entry links back to its sprint; versions sort
  semantically. Download: Windows and Linux "Available in the Alpha", macOS "Planned for future releases"; Steam and
  browser rows removed. FAQ: "Is it on Steam, or in the browser?" became "Where can I get it, and on which platforms?".
  Driver and track pages: roadmap link text. Route descriptions of `/roadmap/` and `/download/`.
- **Tokens:** `--color-roadmap-<status>` for the nine statuses, each checked at 3:1 on every surface.
- **Dist gate:** the roadmap's small inline script is allow-listed like the lightbox and the video facade (small, no
  addresses, no `innerHTML` or `eval`).
- **Docs:** `docs/roadmap.md` (maintenance guide), `docs/content.md`, `docs/design-system.md`, templates for `roadmap`,
  `phases`, `scope` and `releases`, `docs/open-decisions.md` (64 replaces 46; 65; 66), regenerated `docs/source-register.md`,
  `README.md`.

## Wording

Sprint summaries are conservative and come from the sprint titles and the confirmed directions of the brief. No
mechanics were invented; feature lists only name directions the brief confirms, attached where the sprint title names
them. "Dynamic weather and racing conditions" is not attached to a sprint (the brief does not say which one); the phase
summary of Phase 03 mentions "dynamic racing conditions" as the brief does. No dates, prices or monetisation.

## Checks run (2026-12-06, clean copy in the scratchpad, Node 22, pnpm 12.14.0)

| Check                                                                                          | Result                                                                                                                                                 |
| ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm run verify` (check, lint, format, unit, build, dist gate, production gate)               | **pass**: 0 type errors, 503 unit tests passed (1 skipped by design), dist gate OK for both builds                                                     |
| `pnpm run test:e2e` (Firefox + consent flow)                                                   | 396 passed, **5 failed**: the five track pages expect 4 images and find 5. Pre-existing since commit `a42682f` (track maps); not caused by this change |
| Roadmap and a11y e2e in Chromium                                                               | 15 passed                                                                                                                                              |
| WebKit                                                                                         | **not run**: the browser cannot start on this machine (missing system libraries), as before (decision 62)                                              |
| axe WCAG 2.2 AA on `/roadmap/` (3 viewports, phases closed and all open)                       | no violations; heading levels never skip                                                                                                               |
| Keyboard: summary toggles with Enter and Space; Expand/Collapse all; deep link opens its phase | pass (e2e)                                                                                                                                             |
| Without JavaScript: controls hidden, Phase 02 open, all 32 entries in the HTML                 | pass (e2e)                                                                                                                                             |
| 320 px, long titles, no sideways scrolling                                                     | pass (e2e and the existing overflow test at every width)                                                                                               |
| Screenshots, desktop 1366 px and mobile 375 px                                                 | checked by eye: no overlap; the header's translucent glass is the existing design                                                                      |
| Semgrep                                                                                        | **not run**: the local install is broken (`ModuleNotFoundError: No module named 'semgrep'`)                                                            |
| External link check (`pnpm run links:check`)                                                   | not run (network); internal links are checked by the dist gate                                                                                         |

## Open points

- Decision 66: the roadmap page is about 76 KB of the 80 KB HTML budget; at about 38 sprints the gate fails.
- The five failing track-page tests (track maps, commit `a42682f`) need the owner's call: update the test to allow the
  map, or change the page.
- A future Beta channel: the header's "Play Alpha" reads the Alpha channel only; publishing a Beta needs that decision.
- The blocked placeholder links `steam` and `html5-demo` stay in `src/config/site.ts` (never rendered).
