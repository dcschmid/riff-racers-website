import { describe, expect, it } from 'vitest';
import { externalLinks, judge } from '../scripts/links-lib.mjs';

describe('external link check', () => {
  const html = `<a href="/game/">x</a><a href="https://example.test/a#top">a</a><a href="https://example.test/a">a</a>
    <a href="https://riff-racers.brimframe.de/devlog/">own</a><a href="https://example.test/b?x=1&amp;y=2">b</a>
    <link rel="icon" href="data:,"><a href="mailto:x@example.test">m</a>`;

  it('finds each outside address once, without the fragment, and skips this site and non-web links', () => {
    expect(externalLinks(html, 'https://riff-racers.brimframe.de')).toEqual([
      'https://example.test/a',
      'https://example.test/b?x=1&y=2',
    ]);
  });

  it('judges only a plain 200 as fine', () => {
    expect(judge(200)).toBe('ok');
    expect(judge(301)).toBe('moved');
    expect(judge(308)).toBe('moved');
    expect(judge(404)).toBe('broken');
    expect(judge(500)).toBe('broken');
    expect(judge(204)).toBe('broken');
  });
});
