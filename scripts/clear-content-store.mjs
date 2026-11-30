// Deletes Astro's cached content store before a build.
//
// Astro re-parses a content entry only when the file's digest changes. A new schema field (with a default) does not
// change the digest of the files that were not touched, so a cached store (Render keeps node_modules between builds)
// serves those entries without the new field and the build fails at render time ("Cannot read properties of
// undefined"). This happened on 2026-11-30 when the roadmap got a `focus` list. Clearing the store costs about a second.
import { rmSync } from 'node:fs';

rmSync(new URL('../node_modules/.astro/data-store.json', import.meta.url), { force: true });
