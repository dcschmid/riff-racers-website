# Content templates

One template per collection. Copy a file into `src/content/<collection>/`, rename it to the entry's permanent
id (`kebab-case.yaml`, or `kebab-case.md` for drivers), and replace every `<...>` value. Templates are documentation: they are not loaded by the
site, and `tests/content-templates.test.ts` fails if a template drifts from its schema.

Rules of thumb (the full guide is [docs/content.md](../content.md)):

- English only. Plain, specific sentences. No hype, no filler, no invented facts.
- Every published entry needs at least one **verified** source in `sources`.
- Never write a date, a platform or an availability by hand. Use release and roadmap records, and the tokens
  `{{release:alpha}}`, `{{link:id}}`, `{{route:id}}`, `{{copy:id}}`.
- Start new entries as `publish: draft`. Publishing is a deliberate, reviewed change.
