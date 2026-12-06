/**
 * Astro content collections: one per entity, loaded from src/content/<name>/ (YAML files; Markdown files for the collections in lib/content/markdown.ts).
 * Schemas are shared with the unit tests and scripts (src/lib/content/schemas.ts). Cross-entry rules
 * (references, publishing, release fields, claims) run on every build in src/lib/content/index.ts.
 * Authoring guide: docs/content.md.
 */
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { extensionOf } from './lib/content/markdown';
import { SCHEMAS } from './lib/content/schemas';
import type { CollectionName } from './lib/content/schemas';

const collection = <K extends CollectionName>(name: K) =>
  defineCollection({
    loader: glob({ pattern: `**/*.${extensionOf(name)}`, base: `./src/content/${name}` }),
    schema: SCHEMAS[name],
  });

export const collections = {
  sources: collection('sources'),
  copy: collection('copy'),
  worlds: collection('worlds'),
  tracks: collection('tracks'),
  drivers: collection('drivers'),
  karts: collection('karts'),
  features: collection('features'),
  releases: collection('releases'),
  phases: collection('phases'),
  roadmap: collection('roadmap'),
  scope: collection('scope'),
  media: collection('media'),
  faqs: collection('faqs'),
  devlog: collection('devlog'),
  changelog: collection('changelog'),
};
