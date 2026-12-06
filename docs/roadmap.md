# Maintaining the roadmap

The roadmap page (`/roadmap/`), the development overview on the start page, the download page's platform list and the
link from each changelog entry back to its sprint all read **one set of files**. A status change is a one-line edit in
one YAML file; no page is edited by hand.

## Where the data lives

| What                                       | File                                                            | Notes                                                                                                                 |
| ------------------------------------------ | --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| A sprint and its planned release           | `src/content/roadmap/sprint-NN.yaml` (Alpha: `sprints-01-04`)   | The file name is the id and the page anchor (`/roadmap/#sprint-05`). Template: `docs/content-templates/roadmap.yaml`. |
| A development phase                        | `src/content/phases/<id>.yaml`                                  | Title, summary, milestone. Sprint range, status and target version are counted from the sprints.                      |
| A release that exists (or is announced)    | `src/content/releases/<id>.yaml`                                | The actual version, date, platforms, evidence. `roadmap:` names the sprint it ships.                                  |
| Release notes                              | `src/content/changelog/<id>.yaml`                               | Only for a release that can be obtained.                                                                              |
| Planned scope (tracks, layouts, platforms) | `src/content/scope/planned.yaml`                                | Sprints, music worlds and DLC are counted from the sprints; this adds tracks per world, layouts, drivers, platforms.  |
| Hero, disclaimer and explanatory sentences | `src/content/copy/roadmap-*.yaml`                               | `roadmap-intro`, `roadmap-lead`, `roadmap-disclaimer`, `roadmap-versions`, `roadmap-scope`.                           |
| Status labels, icons and colours           | `src/lib/content/roadmap.ts` (`STATUS_META`), `tokens.css`      | One vocabulary for every page. Colours: `--color-roadmap-<status>`.                                                   |
| Validation rules                           | `src/lib/content/rules.ts` (section "releases and the roadmap") | Run on every build and by `pnpm run content:check`.                                                                   |

The source of the plan is the owner's roadmap of 2026-12-06 (`src/content/sources/owner-roadmap-2026-12.yaml`), and for
the sprint texts the owner's content brief of the same day (`owner-roadmap-content-2026-12`). Sprints 05 and 06 also
cite their own design briefs (`game-sprint-5-plan`, `game-sprint-6-plan`). Cite a new source when the owner changes the
plan.

## What a sprint entry says

| Field              | Shown as                                                      | Rule of thumb                                                                                     |
| ------------------ | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `summary`          | The overview, always visible (and in the "Next release" card) | Two to four plain sentences: what is planned, why it matters, how a race changes. No jargon.      |
| `features`         | "Explore planned features" (open for the current sprint only) | Four to six player-facing highlights, at most 90 characters each. Never internal work packages.   |
| `playerExperience` | "What changes for you:" inside that panel                     | Optional, one or two sentences.                                                                   |
| `milestoneContext` | "Towards <milestone>:" inside that panel                      | Optional, only where it says something new about the milestone. Not on every sprint.              |
| `contentStatus`    | `provisional` adds "Early plan: the details may change …"     | `documented` only when a project-brief or game-doc source for that sprint is cited.               |
| `worldOverview`    | "Explore the music world" (only with `musicWorld`)            | The world's music, look and feel. Write what is known; do not invent tracks, genres or mechanics. |
| `plannedTracks`    | The track list in the world panel                             | Only approved names, with their genre. Without them the panel says the names are not announced.   |

A world that has a published world page (Metal World) shows its published tracks, linked, instead of `plannedTracks`.

**After a release** the highlights stay as they were written: the panel then says they are the original plan and the
release notes say what shipped. Never edit the highlights into a list of delivered features; delivered features are
confirmed in the changelog only.

**Refining a sprint while it is in development.** Rewrite `summary` and `features` as the design firms up, set
`contentStatus: documented` once the sprint's own brief is cited, and keep everything a plan ("is planned", "should").

**Writing.** English, for players, in the voice of a developer talking to the community: concrete, calm, no hype words,
no promises, no dates, no prices. Each sprint gets its own wording; do not reuse a sentence from another sprint. The
build refuses dates, availability claims ("out now") and repeated copy in all of these fields.

## Statuses

| Value            | Public label   | Use it when                                                                         |
| ---------------- | -------------- | ----------------------------------------------------------------------------------- |
| `planned`        | Planned        | The sprint is in the plan and work has not started.                                 |
| `todo`           | TODO – Up Next | The sprint is next in line and queued, but work has not started.                    |
| `in-development` | In Development | Work on the sprint has started.                                                     |
| `testing`        | Testing & QA   | The sprint's build is being tested.                                                 |
| `release-ready`  | Release Ready  | The build is approved and waits for publication.                                    |
| `released`       | Released       | A release record with `state: available` (or `archived`) names this sprint.         |
| `on-hold`        | On Hold        | Work stopped for now and will continue.                                             |
| `postponed`      | Postponed      | The sprint moved later in the plan.                                                 |
| `cancelled`      | Cancelled      | The sprint will not happen. Keep the file so the sprint number stays accounted for. |

The **current sprint** (the "Next release" card, "Current focus" and the open phase) is chosen automatically: the first
sprint in `todo`, `in-development`, `testing` or `release-ready`, otherwise the first `planned` one.

## Recipes

**Change a sprint's status.** Edit `status:` in its file. That is all; the roadmap, the start page and the phase status
follow. Example, Sprint 06 is queued next: `src/content/roadmap/sprint-06.yaml`, `status: todo`.

**Start a sprint** (for example Sprint 06 after Sprint 05). Set `status: in-development` in `sprint-06.yaml`. Sprint 05 is
already `in-development` since 2026-12-06 (owner).

**Move a sprint into testing.** `status: testing`.

**Mark a sprint release ready.** `status: release-ready`. No download appears: that needs a release record.

**Publish a real release** (only once the build can be downloaded):

1. Add a verified source that proves the build exists (the GitHub release, the itch.io download page) under
   `src/content/sources/`, and make sure the store link is a verified link in `src/config/site.ts`.
2. Add `src/content/releases/<id>.yaml` (template: `docs/content-templates/releases.yaml`) with `state: available`,
   `roadmap: sprint-NN`, the **actual** `version`, `releaseDate` with `dateSource`, `platforms` (each with its verified
   `link`) and `evidence`. The `phase` is the public channel (`alpha`, `beta` or `demo`); only one release per channel can
   be live, so set the previous release of that channel to `state: archived` in the same change.
3. Set the sprint's `status: released`. The build refuses a released sprint without such a record, and a record of a
   shipped build whose sprint is not `released`.
4. Add the release notes (next recipe).
5. Run the checks (below). The "Latest release" card, the download link on the sprint and the start page follow.

The actual version may differ from the target: the sprint then shows "Version x" and "Planned as y".

**Associate release notes.** Add `src/content/changelog/<id>.yaml` with `release: <release-id>` and the same version and
date as the release record. The sprint links it automatically, and the changelog entry links back to the sprint.

**Associate devlog posts.** Add the post id to the sprint's `devlog:` list (`devlog: [riff-racers-first-public-alpha]`). Only
published posts are accepted. Never write a post for a sprint that has not happened.

**Add a maintenance or hotfix release.** Add another release record with `kind: maintenance` (or `hotfix`),
`roadmap: <the sprint it fixes>`, its own version (versions are never reused) and the rest as above; archive the release
it replaces. The sprint lists it under its first release. No new sprint file is needed.

**Change a target version.** Edit `targetVersion:`. Target versions must rise from sprint to sprint in semantic version
order (`0.9.0` < `0.10.0`, `1.0.0-beta.1` < `1.0.0`); the build names the conflict otherwise.

**Add Sprint 36 and later.** Copy `docs/content-templates/roadmap.yaml` to `src/content/roadmap/sprint-36.yaml`, set
`phase`, `sprint: 36`, `title`, `summary`, `status: planned`, a `targetVersion` after Sprint 35's, and
`sources: [<the owner's source>]`. Sprints are numbered without gaps. For a new phase, add `src/content/phases/<id>.yaml`
with the next `order`, and mark exactly one of its sprints `milestone: true`.

**Add a DLC expansion.** A sprint with `dlc: 6` and `musicWorld: 11` (DLC numbers and music worlds run without gaps). The
planned scope counts the new world, its tracks and layouts by itself. Never add pricing or dates.

**Change the planned scope.** Edit `src/content/scope/planned.yaml` (tracks per world, layouts, drivers, planned platforms).

**Announce a date.** Only a confirmed date: `targetDate` plus `dateSource` (a verified source). A released sprint takes
its date from the release record instead.

## What the build refuses

Unknown phases or posts, duplicate or missing sprint numbers, overlapping ranges, target versions out of order, a phase
without exactly one milestone, DLC numbers with gaps or without a music world, a released sprint without a release, a
shipped release whose sprint is not released, duplicate release versions, a maintenance release without its sprint, a date
without a source, a plan that offers a download ("play it now"), dates, placeholders and repeated sentences in public text,
a world text or track list on a sprint without a music world, and `contentStatus: documented` without a design brief.

## Checks

```bash
pnpm run content:check   # the content rules and the roadmap tests, in a second
pnpm run verify          # type check, lint, format, unit tests, build and the dist gate
pnpm run test:e2e        # browser tests (Firefox), including the roadmap page
pnpm dev                 # preview at http://localhost:4321/roadmap/
```

## Limits to know

- **HTML budget.** The dist gate allows 80 KB of HTML per page, but the roadmap page has its own budget of 140 KB
  (`PAGE_HTML_BUDGETS` in `scripts/check-dist.mjs`, decision 66). With 35 sprints and their texts it is about 100 KB
  (17 KB compressed); every further sprint adds about 2 KB, so there is room for about 18 more.
- **One live release per channel.** `phase` on a release (`alpha`, `beta`, `demo`) is the public channel the start page
  and "Play Alpha" read. A Beta channel needs `{{release:beta}}` texts and a decision about the header action.
- The roadmap never shows percentages, progress bars or invented dates, and the changelog never holds plans.
