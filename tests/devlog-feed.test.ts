import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { REPO_ROOT } from '../src/lib/content/load-raw';
import {
  compareWithFeed,
  daysBetween,
  decodeXml,
  draftEntry,
  parseFeed,
} from '../scripts/devlog-feed.mjs';

const item = (slug: string, title: string, date: string, extra = '') =>
  `<item><title>${title}</title><link>https://brimframe.de/devlog/${slug}/</link><pubDate>${date}</pubDate><category>riff-racers</category>${extra}</item>`;
const feed = (...items: string[]) =>
  `<?xml version="1.0"?><rss><channel><title>Devlog</title>${items.join('')}</channel></rss>`;

describe('devlog feed', () => {
  it('decodes CDATA, named and numeric entities', () => {
    expect(decodeXml('<![CDATA[Fast & <loud>]]>')).toBe('Fast & <loud>');
    expect(decodeXml('Under the Hood: How I&#8217;m Building &amp; Testing &quot;it&quot;')).toBe(
      'Under the Hood: How I’m Building & Testing "it"',
    );
    expect(decodeXml('&#x1F3CE; &unknown;')).toBe('\u{1F3CE} &unknown;');
  });

  it('reads title, address, day and categories, and skips anything that is not a post of the devlog', () => {
    const xml = feed(
      item('first-post', 'First', 'Wed, 14 Oct 2026 16:00:00 GMT'),
      item('second-post', 'Second &amp; third', 'Fri, 16 Oct 2026 08:30:00 GMT'),
      '<item><title>Elsewhere</title><link>https://example.com/devlog/x/</link><pubDate>Fri, 16 Oct 2026 08:30:00 GMT</pubDate></item>',
      '<item><title>No date</title><link>https://brimframe.de/devlog/no-date/</link></item>',
      '<item><title>Bad slug</title><link>https://brimframe.de/devlog/Bad_Slug/</link><pubDate>Fri, 16 Oct 2026 08:30:00 GMT</pubDate></item>',
    );
    expect(parseFeed(xml)).toEqual([
      {
        id: 'first-post',
        url: 'https://brimframe.de/devlog/first-post/',
        title: 'First',
        date: '2026-10-14',
        categories: ['riff-racers'],
      },
      {
        id: 'second-post',
        url: 'https://brimframe.de/devlog/second-post/',
        title: 'Second & third',
        date: '2026-10-16',
        categories: ['riff-racers'],
      },
    ]);
    expect(parseFeed('not xml at all')).toEqual([]);
  });

  it('says what is missing, gone or different between the list and the feed', () => {
    const posts = parseFeed(
      feed(
        item('a-post', 'A', 'Wed, 14 Oct 2026 10:00:00 GMT'),
        item('b-post', 'B', 'Thu, 15 Oct 2026 10:00:00 GMT'),
      ),
    );
    const listed = [
      { url: 'https://brimframe.de/devlog/a-post/', title: 'A', date: '2026-10-14' },
      { url: 'https://brimframe.de/devlog/b-post/', title: 'B renamed', date: '2026-10-15' },
      { url: 'https://brimframe.de/devlog/gone-post/', title: 'Gone', date: '2026-10-01' },
    ];
    const result = compareWithFeed(listed, posts);
    expect(result.missing).toEqual([]);
    expect(result.orphaned.map((p: { url: string }) => p.url)).toEqual([
      'https://brimframe.de/devlog/gone-post/',
    ]);
    expect(result.differing.map((p: { url: string }) => p.url)).toEqual([
      'https://brimframe.de/devlog/b-post/',
    ]);
    expect(compareWithFeed([], posts).missing).toHaveLength(2);
    expect(compareWithFeed(posts, posts)).toEqual({ missing: [], orphaned: [], differing: [] });
  });

  it('makes a new post a draft, so nothing is published unseen', () => {
    const [post] = parseFeed(feed(item('new-post', 'New', 'Wed, 14 Oct 2026 10:00:00 GMT')));
    expect(draftEntry(post)).toEqual({
      publish: 'draft',
      date: '2026-10-14',
      title: 'New',
      url: 'https://brimframe.de/devlog/new-post/',
      sources: ['brimframe-devlog-feed'],
    });
    expect(daysBetween('2026-11-01', '2026-11-29')).toBe(28);
  });
});

describe('failure of the optional feed', () => {
  it('stops with exit 2 and changes nothing when the feed cannot be read', () => {
    const before = readdirSync(join(REPO_ROOT, 'src/content/devlog'))
      .map((f) => readFileSync(join(REPO_ROOT, 'src/content/devlog', f), 'utf8'))
      .join();
    for (const command of ['check', 'sync']) {
      const result = spawnSync('node', ['scripts/devlog.mjs', command, '--write'], {
        cwd: REPO_ROOT,
        env: { ...process.env, DEVLOG_FEED_URL: 'http://127.0.0.1:9/rss.xml' },
        encoding: 'utf8',
      });
      expect(result.status, command).toBe(2);
      expect(result.stderr, command).toContain('could not read');
      expect(result.stderr, command).toContain('Nothing was changed');
    }
    const after = readdirSync(join(REPO_ROOT, 'src/content/devlog'))
      .map((f) => readFileSync(join(REPO_ROOT, 'src/content/devlog', f), 'utf8'))
      .join();
    expect(after).toBe(before);
  });

  it('is never needed by the build: no page, layout or library code fetches anything', () => {
    const walk = (dir: string): string[] =>
      readdirSync(dir).flatMap((name) => {
        const full = join(dir, name);
        return statSync(full).isDirectory() ? walk(full) : [full];
      });
    const offenders = walk(join(REPO_ROOT, 'src'))
      .filter((f) => /\.(ts|astro|mjs)$/.test(f))
      .filter((f) =>
        /\bfetch\s*\(|XMLHttpRequest|node:https?|node:net\b/.test(readFileSync(f, 'utf8')),
      );
    expect(offenders).toEqual([]);
    expect(execFileSync('node', ['-e', 'process.exit(0)'])).toBeDefined();
  });
});
