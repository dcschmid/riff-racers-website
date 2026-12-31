/**
 * Markdown entries: a collection listed in MARKDOWN_COLLECTIONS keeps its fields in the front matter and its
 * running text in the body of a `.md` file. The body becomes one field of the entry (`story` of a driver, `body` of a post), so the schema and every
 * rule see the same shape as for a YAML entry. Pure functions, shared by the Astro loader and the Node loader.
 *
 * The body is plain paragraphs: blank lines separate paragraphs, single line breaks are joined, and Markdown
 * syntax (emphasis, links, headings, lists, code) is rejected by the `markdown-syntax` rule, so nothing is
 * ever shown as raw characters.
 */
import type { CollectionName } from './schemas';

/**
 * Which field the body fills, and how it is read. `paragraphs`: plain paragraphs, no Markdown (drivers). `raw`: the
 * text as written, for a collection that has its own strict reader (the devlog, src/lib/content/post-text.ts).
 */
export interface MarkdownBody {
  readonly field: 'story' | 'body';
  readonly mode: 'paragraphs' | 'raw';
}
export const MARKDOWN_COLLECTIONS: ReadonlyMap<CollectionName, MarkdownBody> = new Map([
  ['drivers', { field: 'story', mode: 'paragraphs' }],
  ['devlog', { field: 'body', mode: 'raw' }],
]);
const PLAIN: MarkdownBody = { field: 'story', mode: 'paragraphs' };

export const formatOf = (collection: CollectionName): 'md' | 'yaml' =>
  MARKDOWN_COLLECTIONS.has(collection) ? 'md' : 'yaml';

export const extensionOf = (collection: CollectionName): string =>
  formatOf(collection) === 'md' ? 'md' : 'yaml';

/** Front matter and body of a `.md` file. A file without front matter has an empty front matter. */
export function splitFrontmatter(source: string): { frontmatter: string; body: string } {
  const match = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n([\s\S]*))?$/.exec(source);
  return match
    ? { frontmatter: match[1] ?? '', body: match[2] ?? '' }
    : { frontmatter: '', body: source };
}

/** Plain paragraphs: trimmed, one paragraph per blank-line block, line breaks inside a paragraph joined. */
export function bodyToText(body: string): string {
  return body
    .trim()
    .split(/\r?\n[ \t]*\r?\n/)
    .map((paragraph) => paragraph.replace(/\s*\r?\n\s*/g, ' ').trim())
    .filter((paragraph) => paragraph.length > 0)
    .join('\n\n');
}

/** Markdown syntax that would show up as raw characters on the page. */
export const MARKDOWN_SYNTAX = /[*`#<>[\]]|(?:^|\n)\s*(?:[-+]|\d+\.)\s/;

/** Merge the body into the data (`story` for plain paragraphs, `body` for raw text). The same field in the front matter as well is a conflict. */
export function mergeBody(
  data: Record<string, unknown>,
  body: string,
  collection: CollectionName = 'drivers',
): { data: Record<string, unknown>; conflict: boolean } {
  const { field, mode } = MARKDOWN_COLLECTIONS.get(collection) ?? PLAIN;
  const text = mode === 'raw' ? body.replace(/\r\n/g, '\n').trim() : bodyToText(body);
  if (text === '') return { data, conflict: false };
  return { data: { ...data, [field]: text }, conflict: field in data };
}
