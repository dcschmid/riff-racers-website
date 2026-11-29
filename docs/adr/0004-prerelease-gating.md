# ADR 0004: Pre-release gating and verified-only public content

- Status: accepted (work package A01, 2026-11-29)

## Decision

- `SITE.indexable` in `src/config/site.ts` is `false`. The base layout then emits
  `<meta name="robots" content="noindex, nofollow">`. It flips only at the public release gate,
  by the owner. `robots.txt` is deliberately not used for this (a disallow would stop crawlers from
  ever seeing the `noindex`).
- External links carry a status (`verified` / `planned` / `blocked`). Only `verified` links with a
  URL are returned by `getPublicLinks()` and rendered. Tests enforce this.
- Release milestones record game sprint targets with `date: null`. No date is published until the
  owner supplies one.
- Nothing is deployed, published, or DNS-changed by this repository without owner approval.
