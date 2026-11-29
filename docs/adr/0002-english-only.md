# ADR 0002: English-only public site, no i18n infrastructure

- Status: accepted (work package A01, 2026-11-29)

## Decision

All site copy, metadata, alt text, error messages and public documentation are English.
`<html lang="en">` is set from `SITE.lang`. There are no locale prefixes, translation files,
language switcher or i18n dependency, and Astro's `i18n` config is not used.

## Consequences

- Localisation is re-evaluated only after the final demo, as a separate decision. Adding it later
  means a routing change, which is accepted as cheaper than carrying unused infrastructure now.
- Internal developer docs (this folder) are also English.
