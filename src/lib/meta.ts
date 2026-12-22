/**
 * Metadata primitives: title, description, canonical, indexing and social tags for one page.
 * Pure, so it is unit-tested. The layout renders the result; pages only pass title/description.
 */
import { SITE } from '../config/site';

export interface MetaInput {
  /** Page title without the site name. */
  readonly title: string;
  readonly description: string;
  /** Pathname of the page, for the canonical URL. */
  readonly pathname: string;
  /** Skip the canonical link (404). */
  readonly canonical?: boolean;
  /** Force noindex regardless of SITE.indexable (internal pages). */
  readonly noindex?: boolean;
  /** Whether the site is open to search engines; the site setting unless a test says otherwise. */
  readonly indexable?: boolean;
  /** Absolute URL of the social image, if any. */
  readonly imageUrl?: string;
  readonly imageAlt?: string;
}

export interface Meta {
  readonly title: string;
  readonly description: string;
  readonly canonicalUrl: string | null;
  readonly robots: string | null;
  readonly og: Record<string, string>;
  readonly twitter: Record<string, string>;
}

/** `Page | Riffcharged Racing`; the home page keeps its own descriptive title. */
export function formatTitle(title: string, siteName: string = SITE.name): string {
  return title.includes(siteName) ? title : `${title} | ${siteName}`;
}

export function buildMeta(input: MetaInput): Meta {
  const title = formatTitle(input.title);
  const canonicalUrl = input.canonical === false ? null : new URL(input.pathname, SITE.url).href;
  const noindex = input.noindex === true || !(input.indexable ?? SITE.indexable);
  const og: Record<string, string> = {
    'og:type': 'website',
    'og:site_name': SITE.name,
    'og:title': title,
    'og:description': input.description,
    'og:locale': 'en_GB',
  };
  const twitter: Record<string, string> = {
    'twitter:card': input.imageUrl ? 'summary_large_image' : 'summary',
    'twitter:title': title,
    'twitter:description': input.description,
  };
  if (canonicalUrl) og['og:url'] = canonicalUrl;
  if (input.imageUrl) {
    og['og:image'] = input.imageUrl;
    twitter['twitter:image'] = input.imageUrl;
    if (input.imageAlt) {
      og['og:image:alt'] = input.imageAlt;
      twitter['twitter:image:alt'] = input.imageAlt;
    }
  }
  return {
    title,
    description: input.description,
    canonicalUrl,
    robots: noindex ? 'noindex, nofollow' : null,
    og,
    twitter,
  };
}
