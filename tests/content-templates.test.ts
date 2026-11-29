import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { REPO_ROOT } from '../src/lib/content/load-raw';
import { MARKDOWN_COLLECTIONS, extensionOf, splitFrontmatter } from '../src/lib/content/markdown';
import { COLLECTIONS, SCHEMAS } from '../src/lib/content/schemas';

const dir = join(REPO_ROOT, 'docs/content-templates');
const EXTENSIONS = /\.(yaml|md)$/;

/** The template as an object: YAML as is; for Markdown the front matter plus `summary` when a body is present. */
function readTemplate(collection: (typeof COLLECTIONS)[number]): Record<string, unknown> {
  const source = readFileSync(join(dir, `${collection}.${extensionOf(collection)}`), 'utf8');
  if (extensionOf(collection) === 'yaml') return parse(source) as Record<string, unknown>;
  const { frontmatter, body } = splitFrontmatter(source);
  const data = parse(frontmatter) as Record<string, unknown>;
  const field = MARKDOWN_COLLECTIONS.get(collection)?.field ?? 'summary';
  return body.replace(/<!--[\s\S]*?-->/g, '').trim() === '' ? data : { ...data, [field]: 'body' };
}

describe('editorial templates', () => {
  it('exist for every collection, in the format of that collection', () => {
    const files = readdirSync(dir)
      .filter((f) => EXTENSIONS.test(f) && f !== 'README.md')
      .map((f) => f.replace(EXTENSIONS, ''));
    expect(files.sort()).toEqual([...COLLECTIONS].sort());
    for (const collection of COLLECTIONS)
      expect(readdirSync(dir), collection).toContain(`${collection}.${extensionOf(collection)}`);
  });

  for (const collection of COLLECTIONS) {
    it(`${collection}: lists every schema field and no unknown one`, () => {
      const template = readTemplate(collection);
      const fields = Object.keys(
        (SCHEMAS[collection] as unknown as { shape: Record<string, unknown> }).shape,
      );
      expect(Object.keys(template).sort()).toEqual([...fields].sort());
    });
  }

  it('start as drafts where the collection has a publish state', () => {
    for (const collection of COLLECTIONS) {
      const template = readTemplate(collection);
      if ('publish' in template) expect(template.publish, collection).toBe('draft');
    }
  });
});
