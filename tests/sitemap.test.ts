import { describe, expect, it } from 'vitest';
import { loadContentFromDisk } from '../src/lib/content/load-raw';
import { listPublicPages } from '../src/lib/content/public';
import { renderRobots } from '../src/lib/robots';
import { renderSitemap } from '../src/lib/sitemap';
import { build } from './support/content-fixtures';

describe('sitemap', () => {
  const origin = 'https://riff-racers.brimframe.de';

  it('offers nothing while the site is pre-release, and says why', () => {
    const xml = renderSitemap(listPublicPages(loadContentFromDisk().set), origin, false);
    expect(xml).not.toContain('<url>');
    expect(xml).toContain('Pre-release');
    expect(xml).toContain('<urlset');
  });

  it('lists exactly the public pages once the site is open, and never a draft', () => {
    const real = listPublicPages(loadContentFromDisk().set);
    const urls = [...renderSitemap(real, origin, true).matchAll(/<loc>(.*?)<\/loc>/g)].map(
      (m) => m[1],
    );
    expect(urls.sort()).toEqual(real.map((p) => `${origin}${p.path}`).sort());
    expect(urls).toContain(`${origin}/changelog/`);
    expect(urls).toContain(`${origin}/devlog/`);
    // A draft world and its draft track are not in it.
    const draft = build({
      worlds: { 'world-one': { publish: 'draft' } },
    });
    const fromDraft = renderSitemap(listPublicPages(draft), origin, true);
    expect(fromDraft).not.toContain('/worlds/world-one/');
    expect(fromDraft).not.toContain('/tracks/');
  });

  it('is well formed: unique, escaped, sorted', () => {
    const xml = renderSitemap([{ path: '/b/' }, { path: '/a&b/' }, { path: '/b/' }], origin, true);
    expect([...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1])).toEqual([
      `${origin}/a&amp;b/`,
      `${origin}/b/`,
    ]);
  });
});

describe('robots.txt', () => {
  const origin = 'https://riff-racers.brimframe.de';

  it('lets crawlers read the noindex tag before release and announces no sitemap', () => {
    const text = renderRobots(origin, false);
    expect(text).toContain('User-agent: *\nAllow: /\n');
    expect(text).not.toMatch(/Disallow:\s*\//);
    expect(text).not.toContain('Sitemap:');
  });

  it('announces the sitemap once the site is open, and still blocks nothing', () => {
    const text = renderRobots(origin, true);
    expect(text).toContain(`Sitemap: ${origin}/sitemap.xml`);
    expect(text).not.toMatch(/Disallow:\s*\//);
  });
});
