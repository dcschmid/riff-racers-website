# Source and asset inventory

State of A01 (2026-11-29). Status: **verified** (checked this session), **planned**, **blocked**,
**unavailable** (could not be located or was not inspected).

## Repository state

| Item                               | Status                                             | Evidence                   |
| ---------------------------------- | -------------------------------------------------- | -------------------------- |
| Website repo at start              | verified: empty, not a git repository              | `ls -la` showed no entries |
| Existing project/docs/user changes | verified: none to preserve                         | same                       |
| Git                                | initialised in A01 (`main`), no remote, no commits | `git init -b main`         |

## Nearby repositories

Read-only access to the game repository and the Brimframe repository was granted on 2026-11-29. Neither
was modified. The audit (what was read, what was copied, licence notes, stale claims) is in
`docs/brand-audit.md`.

## Branding and assets

| Item                                | Status                                                                                                                                                                       |
| ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Logo                                | verified in the game and Brimframe repos (owner-supplied). Copied to `src/assets/brand/`; **approved for public use on this site** by the owner (2026-11-29). Used unchanged |
| Key-art banner                      | verified on the public itch.io page; copied; **approved for this site** (2026-11-29); provenance undocumented                                                                |
| Colour palette                      | verified from the game's Core tokens and the itch.io theme (`docs/brand-audit.md`)                                                                                           |
| Typography                          | Lato (game UI face, itch.io font), OFL-1.1, files and hashes in `src/assets/fonts/README.md`                                                                                 |
| Game captures                       | the Cathedral Circuit capture is used (`src/assets/media/`) and approved. Others exist in Brimframe with provenance files                                                    |
| Music/audio                         | not used; none copied                                                                                                                                                        |
| Licence/provenance of copied assets | recorded per file in `docs/brand-audit.md`                                                                                                                                   |

## External links

| Link                                  | Status                                                            | Source |
| ------------------------------------- | ----------------------------------------------------------------- | ------ |
| https://brimframe.de/                 | verified (URL from the A01 brief)                                 | brief  |
| https://brimframe.de/devlog/          | verified (URL from the A01 brief)                                 | brief  |
| https://brimframe.itch.io/riff-racers | verified: supplied by the owner, fetched on 2026-11-29 (HTTP 200) | owner  |
| Steam                                 | blocked until confirmed                                           | n/a    |
| HTML5 build                           | blocked until confirmed                                           | n/a    |

Reachability of the two brimframe.de URLs was **not** tested; the itch.io URL was (HTTP 200).

## Deployment conventions

None found in this repo. `https://riff-racers.brimframe.de/` is the intended origin. DNS, hosting
and deploy are not touched (open decision).

## Skills used (local skillset: `~/dev/github/skillset/skills`)

| Skill                                   | Used   | How                                                                                                                                                                                                                                                                                               |
| --------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| astro                                   | yes    | read SKILL.md, `workflows/new-project.md`, `references/versions.md`, `architecture.md`, `fundamentals.md`                                                                                                                                                                                         |
| documentation-technical-writing         | yes    | read SKILL.md; evidence tiers and ADR structure applied by hand; its `docs_check.py` was **not run**                                                                                                                                                                                              |
| ultimate-security-hardening             | yes    | read SKILL.md; semgrep and `npm audit` run directly; gitleaks/osv-scanner unavailable                                                                                                                                                                                                             |
| ultimate-code-quality-refactoring       | partly | read SKILL.md; ran `scripts/detect_project.py` only; no audit/refactor run (nothing to refactor)                                                                                                                                                                                                  |
| design-authenticity                     | yes    | read SKILL.md, `workflows/create.md`, `references/design-directions.md`, `typography.md`, `color-and-composition.md`, `visual-quality-gates.md`; ran `scripts/slop_scan.mjs` (0 candidates) and did the manual E/F/I checks                                                                       |
| design-system-ui                        | partly | read SKILL.md and `references/design-tokens.md`; its `ds.mjs` CLI and DTCG builder were **not run** (ADR 0006: tokens are hand-written CSS)                                                                                                                                                       |
| accessibility                           | partly | read SKILL.md; applied its Build workflow by hand. Its `tooling/a11y-audit` was **not** installed; the project's own Playwright + axe lane was used. No screen-reader test                                                                                                                        |
| skill-orchestrator                      | partly | read SKILL.md; ran `route` for this task (selected astro, then ultimate-security-hardening); `doctor`/`audit` not run                                                                                                                                                                             |
| astro (A03)                             | yes    | re-read `references/accessibility.md` for landmarks, keyboard and menu rules                                                                                                                                                                                                                      |
| accessibility (A03)                     | partly | read `references/aria-patterns.md` (disclosure) and the keyboard rules in `do-dont.md`; its `tooling/a11y-audit` was not installed, the project's Playwright and axe lane was used                                                                                                                |
| design-authenticity (A03)               | partly | ran `scripts/slop_scan.mjs` (0 candidates); manual identity, removal and squint checks on the renders; the full workflow files were not re-read                                                                                                                                                   |
| design-system-ui (A03)                  | no     | not re-read; the A02 reading still applies and no new tokens beyond `--header-h` were added                                                                                                                                                                                                       |
| astro (A04)                             | yes    | read `references/content-cms.md`; its example imports `z` from `astro:content`, which is stale for Astro 7: the official docs (checked 2026-11-29) say `import { z } from 'astro/zod'` (Zod 4)                                                                                                    |
| documentation-technical-writing (A04)   | partly | applied its rules (code is the source of truth, evidence tiers, no invented facts); its scripts `docs_check.py` and `docs_sync.py` were not run                                                                                                                                                   |
| human-writing (A04)                     | yes    | ran `scripts/lint_text.py` on all published copy: one repetition finding, fixed by rewording                                                                                                                                                                                                      |
| ultimate-code-quality-refactoring (A04) | partly | read SKILL.md; the change was verified with the project's own checks and a text baseline diff; its audit scripts were not run                                                                                                                                                                     |
| human-writing (A05)                     | yes    | ran `scripts/lint_text.py` on the new copy and the seven feature texts: 0 findings                                                                                                                                                                                                                |
| seo-performance (A05)                   | partly | ran `scripts/seo.mjs audit` on every page and `performance` on the local server (usage read from SKILL.md); both only report the intended `noindex` and the production canonical. No Lighthouse is installed, so LCP and CLS were measured with my own Firefox script (lab values, no throttling) |
| design-authenticity (A05)               | partly | ran `scripts/slop_scan.mjs` (1 candidate, see the A05 report); SKILL.md was not re-read in this package, no visual-gate score was computed, review was by screenshots at five widths                                                                                                              |
| accessibility (A05)                     | partly | the existing axe lane (WCAG 2.2 AA at three viewports, overflow at five widths) covers the two pages; the skill's own audit tool and screen reader harness were not run                                                                                                                           |
| astro (A05)                             | no     | not re-read; the pages use APIs already used in A03 and A04 (`astro:assets` Image, content collections)                                                                                                                                                                                           |
| human-writing (A06)                     | yes    | ran `scripts/lint_text.py` on all new copy, track fields, alt texts and captions: the findings were repetitions across independent strings; the three gallery alt texts per page were rewritten to vary                                                                                           |
| seo-performance (A06)                   | partly | ran `scripts/seo.mjs audit` on the worlds overview, the world page and two track pages from a copy of `dist`: only the intended `noindex` and the production canonical. Titles, descriptions and canonicals of all five track pages are asserted by browser tests; no Lighthouse is installed     |
| design-system-ui (A06)                  | partly | read no new reference; reused the existing tokens, the label-rail block and the world accent scope, added no token. The new `TrackList` component and the track page use only existing tokens                                                                                                     |
| accessibility (A06)                     | partly | the existing axe lane (WCAG 2.2 AA) and the overflow check now cover the five track pages; it found a real 23 px overflow at 320 px, fixed. The skill's own audit tool and a screen reader run were not run                                                                                       |
| astro (A06)                             | no     | not re-read; the nested dynamic route `worlds/[world]/tracks/[track].astro` with `getStaticPaths` is plain file-based routing, proved by the build and the dist gate                                                                                                                              |
| human-writing (A07)                     | yes    | ran `scripts/lint_text.py` on the five new copy entries: 0 findings                                                                                                                                                                                                                               |
| design-system-ui (A07)                  | partly | reused the tokens, the label-rail block, the status label and the media frame; no new token, no new component (the profile layout lives in the page). The skill's `ds.mjs` audit was not run                                                                                                      |
| accessibility (A07)                     | partly | the existing axe lane (WCAG 2.2 AA) and the overflow check now cover the twelve driver pages; keyboard use is asserted by a browser test; the skill's own audit tool and a screen reader run were not run                                                                                         |
| astro (A07)                             | no     | not re-read; the driver pages use the file-based dynamic route and `getStaticPaths` the same way as the world and track pages, proved by the build and the dist gate                                                                                                                              |
