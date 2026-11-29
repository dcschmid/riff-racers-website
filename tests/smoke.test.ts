import { describe, expect, it } from 'vitest';
import {
  headerProblems,
  pageProblems,
  promisedHeaders,
  redirectsTo,
  sitemapPaths,
} from '../scripts/smoke-lib.mjs';

const page = (extra = '') =>
  `<html lang="en"><head><title>T</title><link rel="canonical" href="https://riff-racers.brimframe.de/game/"><meta http-equiv="content-security-policy" content="default-src 'self'">${extra}</head><body><h1>x</h1></body></html>`;

describe('smoke test helpers', () => {
  it('reads the paths of a sitemap whatever its origin', () => {
    expect(
      sitemapPaths(
        '<urlset><url><loc>https://a.test/</loc></url><url><loc>https://a.test/game/</loc></url></urlset>',
      ),
    ).toEqual(['/', '/game/']);
    expect(sitemapPaths('<urlset></urlset>')).toEqual([]);
  });

  it('accepts a right page and names what is wrong with a bad one', () => {
    expect(pageProblems(page(), '/game/', true)).toEqual([]);
    expect(
      pageProblems(page('<meta name="robots" content="noindex, nofollow">'), '/game/', false),
    ).toEqual([]);
    expect(
      pageProblems(page('<meta name="robots" content="noindex, nofollow">'), '/game/', true),
    ).toContain('noindex although the site is open');
    expect(pageProblems(page(), '/game/', false)).toContain(
      'no noindex although the site is not open',
    );
    expect(pageProblems(page(), '/other/', true)).toEqual([expect.stringContaining('canonical')]);
    expect(
      pageProblems('<html lang="de"><body><h1>a</h1><h1>b</h1></body></html>', '/', true),
    ).toEqual(
      expect.arrayContaining([
        'no <title>',
        'no canonical address',
        'no lang="en"',
        'not exactly one <h1>',
        'no Content Security Policy',
      ]),
    );
  });

  it('compares the headers of a blueprint with the answer', () => {
    const blueprint = {
      services: [
        {
          headers: [
            { path: '/*', name: 'X-Frame-Options', value: 'DENY' },
            { path: '/*', name: 'Referrer-Policy', value: 'no-referrer' },
            { path: '/_astro/*', name: 'Cache-Control', value: 'immutable' },
          ],
        },
      ],
    };
    const promised = promisedHeaders(blueprint, '/*');
    expect(promised).toEqual([
      ['x-frame-options', 'DENY'],
      ['referrer-policy', 'no-referrer'],
    ]);
    expect(
      headerProblems(
        promised,
        new Map([
          ['x-frame-options', 'DENY'],
          ['referrer-policy', 'no-referrer'],
        ]),
      ),
    ).toEqual([]);
    expect(headerProblems(promised, new Map([['x-frame-options', 'SAMEORIGIN']]))).toEqual([
      'x-frame-options: promised "DENY", got "SAMEORIGIN"',
      'referrer-policy: promised "no-referrer", got nothing',
    ]);
  });

  it('accepts only a permanent redirect to the same path on the new origin', () => {
    const origin = 'https://new.test';
    expect(redirectsTo(301, 'https://new.test/devlog/a/', origin, '/devlog/a/')).toBe(true);
    expect(redirectsTo(308, '/devlog/a/', origin, '/devlog/a/')).toBe(true);
    expect(redirectsTo(302, 'https://new.test/devlog/a/', origin, '/devlog/a/')).toBe(false);
    expect(redirectsTo(301, 'https://old.test/devlog/a/', origin, '/devlog/a/')).toBe(false);
    expect(redirectsTo(200, null, origin, '/devlog/a/')).toBe(false);
  });
});
