/**
 * Structured data (schema.org JSON-LD), only for facts the site's own records state: the site and its name, the
 * game as a video game by the studio, a devlog post as a blog post with its day and lead image, and the breadcrumb
 * trail. Nothing that is not confirmed appears: no platform, no price or offer, no release date, no rating, no
 * review, no download. Pure functions; the layout renders the result (src/layouts/Base.astro).
 */
export type JsonLd = Readonly<Record<string, unknown>>;

const CONTEXT = 'https://schema.org';

export interface Studio {
  readonly name: string;
  readonly url: string;
}

const organization = (studio: Studio): JsonLd => ({
  '@type': 'Organization',
  name: studio.name,
  url: studio.url,
});

export function websiteLd(site: { name: string; url: string; lang: string }): JsonLd {
  return {
    '@context': CONTEXT,
    '@type': 'WebSite',
    name: site.name,
    url: `${site.url}/`,
    inLanguage: site.lang,
  };
}

export function videoGameLd(game: {
  name: string;
  url: string;
  description: string;
  genre: string;
  studio: Studio;
  lang: string;
}): JsonLd {
  return {
    '@context': CONTEXT,
    '@type': 'VideoGame',
    name: game.name,
    url: game.url,
    description: game.description,
    genre: game.genre,
    inLanguage: game.lang,
    creator: organization(game.studio),
    publisher: organization(game.studio),
  };
}

export function blogPostingLd(post: {
  headline: string;
  description: string;
  url: string;
  datePublished: string;
  /** Absolute address of the lead image. */
  image: string;
  /** The byline as written; `BrimFrame` is the studio, any other name a person. Omitted when the post has none. */
  author?: string;
  studio: Studio;
  lang: string;
}): JsonLd {
  const author =
    post.author === undefined
      ? undefined
      : post.author === post.studio.name
        ? organization(post.studio)
        : { '@type': 'Person', name: post.author };
  return {
    '@context': CONTEXT,
    '@type': 'BlogPosting',
    headline: post.headline,
    description: post.description,
    datePublished: post.datePublished,
    image: post.image,
    inLanguage: post.lang,
    mainEntityOfPage: post.url,
    ...(author ? { author } : {}),
    publisher: organization(post.studio),
  };
}

/** A breadcrumb list. The last crumb is the current page and carries no address. */
export function breadcrumbLd(
  crumbs: readonly { readonly label: string; readonly href?: string }[],
  origin: string,
): JsonLd {
  return {
    '@context': CONTEXT,
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.label,
      ...(crumb.href ? { item: new URL(crumb.href, origin).href } : {}),
    })),
  };
}

/** The text of a JSON-LD script: JSON that cannot close the script element or break a line terminator. */
export function serializeJsonLd(data: JsonLd): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .split(String.fromCharCode(0x2028))
    .join('\\u2028')
    .split(String.fromCharCode(0x2029))
    .join('\\u2029');
}
