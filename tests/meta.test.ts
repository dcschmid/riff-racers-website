import { describe, expect, it } from 'vitest';
import { SITE } from '../src/config/site';
import { buildMeta, formatTitle } from '../src/lib/meta';

describe('title', () => {
  it('appends the site name once', () => {
    expect(formatTitle('Roadmap')).toBe('Roadmap | Riffcharged Racing');
    expect(formatTitle('Riffcharged Racing | something')).toBe('Riffcharged Racing | something');
  });
});

describe('buildMeta', () => {
  const base = { title: 'Roadmap', description: 'A description.', pathname: '/roadmap/' };

  it('builds an absolute canonical URL on the production origin', () => {
    expect(buildMeta(base).canonicalUrl).toBe(`${SITE.url}/roadmap/`);
  });

  it('omits the canonical for non-destinations', () => {
    expect(buildMeta({ ...base, canonical: false }).canonicalUrl).toBeNull();
  });

  it('is noindex while the site is pre-release, and whenever a page forces it', () => {
    expect(buildMeta({ ...base, indexable: false }).robots).toBe('noindex, nofollow');
    expect(buildMeta({ ...base, indexable: true, noindex: true }).robots).toBe('noindex, nofollow');
    expect(buildMeta({ ...base, indexable: true }).robots).toBeNull();
    // The real setting decides the default.
    expect(buildMeta(base).robots).toBe(SITE.indexable ? null : 'noindex, nofollow');
  });

  it('adds social tags, with an image card only when there is an image', () => {
    const plain = buildMeta(base);
    expect(plain.og['og:title']).toBe('Roadmap | Riffcharged Racing');
    expect(plain.twitter['twitter:card']).toBe('summary');
    const withImage = buildMeta({ ...base, imageUrl: `${SITE.url}/x.jpg`, imageAlt: 'Alt text' });
    expect(withImage.twitter['twitter:card']).toBe('summary_large_image');
    expect(withImage.og['og:image']).toBe(`${SITE.url}/x.jpg`);
    expect(withImage.og['og:image:alt']).toBe('Alt text');
  });
});
