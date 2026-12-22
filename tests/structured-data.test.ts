import { describe, expect, it } from 'vitest';
import {
  blogPostingLd,
  breadcrumbLd,
  serializeJsonLd,
  videoGameLd,
  websiteLd,
} from '../src/lib/structured-data';

const studio = { name: 'BrimFrame', url: 'https://brimframe.de/' };
const origin = 'https://game.example.test';

describe('structured data', () => {
  it('names the site and nothing else', () => {
    expect(websiteLd({ name: 'Riffcharged Racing', url: origin, lang: 'en' })).toEqual({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Riffcharged Racing',
      url: `${origin}/`,
      inLanguage: 'en',
    });
  });

  it('states the game as a video game by the studio, with no platform, price, date or rating', () => {
    const data = videoGameLd({
      name: 'Riffcharged Racing',
      url: `${origin}/game/`,
      description: 'An arcade kart racer.',
      genre: 'Arcade kart racing',
      studio,
      lang: 'en',
    });
    expect(data['@type']).toBe('VideoGame');
    expect(Object.keys(data).sort()).toEqual(
      [
        '@context',
        '@type',
        'creator',
        'description',
        'genre',
        'inLanguage',
        'name',
        'publisher',
        'url',
      ].sort(),
    );
    expect(JSON.stringify(data)).not.toMatch(
      /offers|price|gamePlatform|operatingSystem|datePublished|aggregateRating|review/,
    );
  });

  it('states a post with its day and lead image, and a byline only when the post has one', () => {
    const base = {
      headline: 'A post',
      description: 'About a post.',
      url: `${origin}/devlog/a-post/`,
      datePublished: '2026-10-16',
      image: `${origin}/_astro/a.webp`,
      studio,
      lang: 'en',
    };
    expect(blogPostingLd(base)).not.toHaveProperty('author');
    expect(blogPostingLd({ ...base, author: 'A Person' })).toMatchObject({
      author: { '@type': 'Person', name: 'A Person' },
    });
    expect(blogPostingLd({ ...base, author: 'BrimFrame' })).toMatchObject({
      author: { '@type': 'Organization', name: 'BrimFrame' },
    });
    expect(blogPostingLd(base)).toMatchObject({
      publisher: { '@type': 'Organization', url: 'https://brimframe.de/' },
      datePublished: '2026-10-16',
    });
  });

  it('numbers the breadcrumbs and leaves the current page without an address', () => {
    const data = breadcrumbLd(
      [
        { label: 'Home', href: '/' },
        { label: 'Devlog posts', href: '/devlog/' },
        { label: 'A post' },
      ],
      origin,
    ) as { itemListElement: { position: number; item?: string; name: string }[] };
    expect(data.itemListElement.map((i) => i.position)).toEqual([1, 2, 3]);
    expect(data.itemListElement[1]?.item).toBe(`${origin}/devlog/`);
    expect(data.itemListElement[2]).not.toHaveProperty('item');
  });

  it('cannot close the script element or break a line, whatever the text says', () => {
    const text = serializeJsonLd({ name: '</script><script>alert(1)</script>  ' });
    expect(text).not.toContain('<');
    expect(text).not.toContain(' ');
    expect(text).not.toContain(' ');
    expect(JSON.parse(text)).toEqual({ name: '</script><script>alert(1)</script>  ' });
  });
});
