/**
 * Typed site settings: the single source of truth for site identity and external links.
 * Release data (state, version, dates, platforms) is content, not configuration: see
 * src/content/releases and docs/content.md.
 *
 * Rules (see docs/architecture.md):
 *  - Public copy is English only.
 *  - Nothing here may be invented. A link is public only when `status` is
 *    'verified' AND it has a URL. Everything else stays out of rendered output.
 */

/** Where a fact or link stands. Mirrors the A01 verified / planned / blocked vocabulary. */
export type FactStatus = 'verified' | 'planned' | 'blocked';

/** Where an external link is placed: follow the game, the studio, or legal notices. */
export type LinkGroup = 'follow' | 'studio' | 'legal';

export interface ExternalLink {
  readonly id: string;
  readonly label: string;
  readonly group: LinkGroup;
  readonly url: string | null;
  readonly status: FactStatus;
  /** An earlier address that redirects to `url`. Older devlog posts keep it; nothing else links to it. */
  readonly formerUrl?: string;
  /** Why the link has this status; shown in docs, never rendered publicly. */
  readonly note: string;
}

export const SITE = {
  name: 'Riffcharged Racing',
  /** Production origin. Must equal `site` in astro.config.mjs. */
  url: 'https://riffcharged-racing.brimframe.de',
  /** Document language. English only; no locale routes or switcher. */
  lang: 'en',
  /** Whether search engines may index the pages. Pre-release it is false; it was opened at the public release (2026-11-29). */
  indexable: true,
} as const;

export const EXTERNAL_LINKS = [
  {
    id: 'itch-io',
    label: 'Riffcharged Racing on itch.io',
    group: 'follow',
    url: 'https://brimframe.itch.io/riffcharged-racing',
    status: 'verified',
    formerUrl: 'https://brimframe.itch.io/riff-racers',
    note: 'URL supplied by the project owner; page fetched on 2026-12-22 (HTTP 200) with the Alpha download.',
  },
  {
    id: 'brimframe-studio',
    label: 'BrimFrame Studio',
    group: 'studio',
    url: 'https://brimframe.de/',
    status: 'verified',
    note: 'Studio site URL taken from the work package brief; separate project.',
  },
  {
    id: 'brimframe-imprint',
    label: 'Imprint',
    group: 'legal',
    url: 'https://brimframe.de/impressum/',
    status: 'verified',
    note: "The operator's live imprint (HTTP 200, 2026-11-29). Linked, not copied: it holds personal data.",
  },
  {
    id: 'brimframe-privacy',
    label: 'Privacy',
    group: 'legal',
    url: 'https://brimframe.de/datenschutz/',
    status: 'verified',
    note: "The operator's live privacy policy (HTTP 200, 2026-11-29). The owner decided on 2026-11-29 that it applies to this site too; revisit if hosting, analytics or other providers change.",
  },
  {
    id: 'steam',
    label: 'Riffcharged Racing on Steam',
    group: 'follow',
    url: null,
    status: 'blocked',
    note: 'Only after Steam distribution is actually confirmed.',
  },
  {
    id: 'html5-demo',
    label: 'Play in browser',
    group: 'follow',
    url: null,
    status: 'blocked',
    note: 'Only after an HTML5 build is actually confirmed.',
  },
] as const satisfies readonly ExternalLink[];

/** Verified, public links in one group, in registry order. */
/** The studio behind the game, as structured data names it. Its address is the verified studio link. */
const studioLink = EXTERNAL_LINKS.find((link) => link.id === 'brimframe-studio');
export const STUDIO = {
  name: 'BrimFrame',
  url:
    studioLink?.status === 'verified' && studioLink.url ? studioLink.url : 'https://brimframe.de/',
} as const;

export function getLinksByGroup(
  group: LinkGroup,
  links: readonly ExternalLink[] = EXTERNAL_LINKS,
): readonly (ExternalLink & { readonly url: string })[] {
  return getPublicLinks(links).filter((link) => link.group === group);
}

/** Links safe to render publicly: verified status and a real URL. */
export function getPublicLinks(
  links: readonly ExternalLink[] = EXTERNAL_LINKS,
): readonly (ExternalLink & { readonly url: string })[] {
  return links.filter(
    (link): link is ExternalLink & { readonly url: string } =>
      link.status === 'verified' && typeof link.url === 'string' && link.url.length > 0,
  );
}
