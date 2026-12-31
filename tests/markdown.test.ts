import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { REPO_ROOT, loadContentFromDisk, validateContentOnDisk } from '../src/lib/content/load-raw';
import {
  MARKDOWN_SYNTAX,
  bodyToText,
  mergeBody,
  splitFrontmatter,
} from '../src/lib/content/markdown';
import { COLLECTIONS } from '../src/lib/content/schemas';

describe('markdown entries', () => {
  it('splits front matter from the body', () => {
    expect(splitFrontmatter('---\na: 1\n---\n\nHello')).toEqual({
      frontmatter: 'a: 1',
      body: '\nHello',
    });
    expect(splitFrontmatter('---\na: 1\n---')).toEqual({ frontmatter: 'a: 1', body: '' });
    expect(splitFrontmatter('No front matter')).toEqual({
      frontmatter: '',
      body: 'No front matter',
    });
  });

  it('turns a body into plain paragraphs', () => {
    expect(bodyToText('\n One line\nstill the same paragraph.\n\n\n  Second paragraph. \n')).toBe(
      'One line still the same paragraph.\n\nSecond paragraph.',
    );
    expect(bodyToText('  \n ')).toBe('');
  });

  it('merges the body of a driver as story and flags a second story', () => {
    expect(mergeBody({ name: 'A' }, 'Text')).toEqual({
      data: { name: 'A', story: 'Text' },
      conflict: false,
    });
    expect(mergeBody({ name: 'A' }, '').data).toEqual({ name: 'A' });
    expect(mergeBody({ story: 'x' }, 'Text').conflict).toBe(true);
  });

  it('keeps a devlog body as written, under the body field, and flags a second body', () => {
    expect(mergeBody({ title: 'A' }, '\n## Heading\n\nOne **bold** line.\n\n', 'devlog')).toEqual({
      data: { title: 'A', body: '## Heading\n\nOne **bold** line.' },
      conflict: false,
    });
    expect(mergeBody({ body: 'x' }, 'Text', 'devlog').conflict).toBe(true);
    // A driver still gets plain paragraphs under `story`; the short text is a field of its own.
    expect(mergeBody({ summary: 'x' }, 'a\nb', 'drivers')).toEqual({
      data: { summary: 'x', story: 'a b' },
      conflict: false,
    });
  });

  it('recognises Markdown syntax that would show as raw characters', () => {
    for (const bad of [
      '**bold**',
      'a `code` b',
      '# Heading',
      'see [x](y)',
      '- item',
      '1. item',
      '<b>x</b>',
    ])
      expect(MARKDOWN_SYNTAX.test(bad), bad).toBe(true);
    for (const ok of [
      'Neo Soul / R&B / Funk',
      'Mika drives: loud, brave; and "bold".',
      'Half-way there',
    ])
      expect(MARKDOWN_SYNTAX.test(ok), ok).toBe(false);
  });

  it('keeps the real drivers as Markdown files whose body is their story', () => {
    const file = readFileSync(join(REPO_ROOT, 'src/content/drivers/mika-blaze.md'), 'utf8');
    expect(file).toMatch(/^summary:/m);
    expect(file).not.toMatch(/^story:/m);
    const { set, schemaIssues } = loadContentFromDisk();
    expect(schemaIssues).toEqual([]);
    const mika = set.drivers.find((d) => d.id === 'mika-blaze')?.data;
    expect(mika?.summary).toContain('every last lap');
    expect(mika?.story?.split('\n\n')).toHaveLength(3);
  });
});

describe('markdown entries on disk (temporary copy of the content)', () => {
  /** A content tree with only the minimum, to exercise the loader without touching the real files. */
  function tree(driver: string): string {
    const root = mkdtempSync(join(tmpdir(), 'rr-md-'));
    for (const c of COLLECTIONS) mkdirSync(join(root, 'src/content', c), { recursive: true });
    writeFileSync(join(root, 'src/content/drivers/sample-driver.md'), driver);
    return root;
  }
  const front = 'publish: draft\norder: 1\nname: Test Driver\nsources: []\n';

  it('reads front matter and body', () => {
    const root = tree(`---\n${front}---\n\nA short text.\n`);
    const { set, schemaIssues } = loadContentFromDisk(root);
    expect(schemaIssues).toEqual([]);
    expect(set.drivers[0]?.data.story).toBe('A short text.');
  });

  it('rejects a text in both the body and the front matter', () => {
    const root = tree(`---\n${front}story: one\n---\n\nTwo\n`);
    expect(loadContentFromDisk(root).schemaIssues.map((i) => i.code)).toContain('body-conflict');
  });

  it('rejects Markdown syntax in the body with a named rule', () => {
    const root = tree(`---\n${front.replace('draft', 'published')}---\n\nSome **bold** text.\n`);
    const { issues } = validateContentOnDisk(root);
    expect(issues.map((i) => i.code)).toContain('markdown-syntax');
  });

  it('ignores a .yaml file in a Markdown collection and a .md file in a YAML collection', () => {
    const root = tree(`---\n${front}---\n\nText.\n`);
    writeFileSync(join(root, 'src/content/drivers/extra.yaml'), 'name: x\n');
    writeFileSync(join(root, 'src/content/faqs/extra.md'), '---\nquestion: x\n---\n');
    const { set } = loadContentFromDisk(root);
    expect(set.drivers).toHaveLength(1);
    expect(set.faqs).toHaveLength(0);
  });
});
