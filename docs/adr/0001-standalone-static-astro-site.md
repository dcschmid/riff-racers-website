# ADR 0001: Standalone, static-first Astro project

- Status: accepted (work package A01, 2026-11-29)

## Context

The Riff Racers website is a content-first site for `https://riff-racers.brimframe.de/`. The
Defold game and the Brimframe Studio site/devlog (`https://brimframe.de/`) are separate projects
with their own repositories and release cadence.

## Decision

- The website is its own repository and Astro project (`riff-racers-website`). It does not import
  from, vendor, or modify the game or Brimframe repositories. Game assets arrive only as explicit,
  approved copies (see `docs/inventory.md`).
- Output is `static`. No adapter, no SSR, no server runtime. Any hosting that serves a folder of
  files works, which keeps the hosting decision reversible.
- Client JavaScript is opt-in per island, with a stated reason. The A01 build ships none.
- Brimframe and the devlog are linked, not embedded or mirrored.

## Consequences

- Response headers (CSP, caching) must come from the host or from Astro's built-in CSP meta
  support; they cannot be set by a server we do not run. See `docs/open-decisions.md`.
- Anything needing per-request data (forms, accounts, live counters) is out of scope unless a new
  ADR changes the rendering mode.
