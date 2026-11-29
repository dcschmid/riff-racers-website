/**
 * Typed site settings: the single source of truth for site identity,
 * release status and external links.
 *
 * Rules (see docs/architecture.md):
 *  - Public copy is English only.
 *  - Nothing here may be invented. A link is public only when `status` is
 *    'verified' AND it has a URL. Everything else stays out of rendered output.
 *  - Milestones are targets, not promised dates.
 */

/** Where a fact or link stands. Mirrors the A01 verified / planned / blocked vocabulary. */
export type FactStatus = 'verified' | 'planned' | 'blocked';

/** Public release phase of the *website*, driven by game milestones. */
export type ReleasePhase = 'pre-alpha' | 'alpha' | 'beta' | 'demo';

/** Where an external link is placed: follow the game, the studio, or legal notices. */
export type LinkGroup = 'follow' | 'studio' | 'legal';

export interface ExternalLink {
  readonly id: string;
  readonly label: string;
  readonly group: LinkGroup;
  readonly url: string | null;
  readonly status: FactStatus;
  /** Why the link has this status; shown in docs, never rendered publicly. */
  readonly note: string;
}

export interface ReleaseMilestone {
  readonly phase: Exclude<ReleasePhase, 'pre-alpha'>;
  /** Game sprint after which the build is a target. A target, not a date. */
  readonly afterGameSprint: number;
  /** Concrete public date. null until the owner confirms one. */
  readonly date: string | null;
}

export const SITE = {
  name: 'Riff Racers',
  /** Production origin. Must equal `site` in astro.config.mjs. */
  url: 'https://riff-racers.brimframe.de',
  /** Document language. English only; no locale routes or switcher. */
  lang: 'en',
  /** Pre-release pages must not be indexed. Flip only at the public release gate. */
  indexable: false,
} as const;

export const RELEASE = {
  current: 'pre-alpha',
  /**
   * Whether a downloadable or playable Alpha build is confirmed. Drives the status-aware
   * primary action (see src/lib/navigation.ts). The itch.io page currently offers "Follow"
   * and a devlog, no download (checked 2026-11-29). Flip only when a build is really there.
   */
  alphaAvailable: false,
  milestones: [
    { phase: 'alpha', afterGameSprint: 4, date: null },
    { phase: 'beta', afterGameSprint: 8, date: null },
    { phase: 'demo', afterGameSprint: 14, date: null },
  ],
} as const satisfies {
  current: ReleasePhase;
  alphaAvailable: boolean;
  milestones: readonly ReleaseMilestone[];
};

export const EXTERNAL_LINKS = [
  {
    id: 'itch-io',
    label: 'Riff Racers on itch.io',
    group: 'follow',
    url: 'https://brimframe.itch.io/riff-racers',
    status: 'verified',
    note: 'URL supplied by the project owner; page fetched on 2026-11-29 (HTTP 200).',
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
    id: 'brimframe-devlog',
    label: 'Devlog',
    group: 'follow',
    url: 'https://brimframe.de/devlog/',
    status: 'verified',
    note: 'Devlog URL taken from the work package brief; separate project.',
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
    label: 'Riff Racers on Steam',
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
