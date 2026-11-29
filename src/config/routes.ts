/**
 * Route registry: the single source of truth for which pages exist, which are public-ready,
 * and what navigation may show.
 *
 * Rules (enforced in tests/routes.test.ts):
 *  - Only `ready` routes can appear in navigation, breadcrumbs, the footer or a sitemap.
 *    A `ready` route must have a page file and verified content.
 *  - `planned` and `blocked` routes have NO page file and NO navigation entry, and say why.
 *    Nothing in the public site may link to them, so no dead or empty destinations exist.
 *  - Titles and descriptions are English and written for search and social previews.
 */

export type RouteStatus = 'ready' | 'planned' | 'blocked';

export interface SiteRoute {
  readonly id: string;
  /** Absolute path with a trailing slash, matching `trailingSlash: 'always'`. */
  readonly path: string;
  /** Short label for navigation and breadcrumbs. */
  readonly label: string;
  /** Document title without the site name (the layout appends it). */
  readonly title: string;
  /** Meta description, 50 to 160 characters. */
  readonly description: string;
  readonly status: RouteStatus;
  /** Where it appears: the main navigation, or not at all (reached from a parent page). */
  readonly nav: 'primary' | null;
  /** Parent route id, for breadcrumbs. */
  readonly parent?: string;
  /** Why it is not ready, and what unblocks it. Required unless ready. */
  readonly reason?: string;
}

export const ROUTES: readonly SiteRoute[] = [
  {
    id: 'home',
    path: '/',
    label: 'Home',
    title: 'A fast arcade racing game',
    description:
      'Riff Racers is a fast arcade racing game built around speed, heavy music and tracks with their own personality. Currently in development.',
    status: 'ready',
    nav: null,
  },
  {
    id: 'game',
    path: '/game/',
    label: 'Game',
    title: 'About the game',
    description:
      'What Riff Racers is: an arcade racing game with tracks that each feel different, made as a solo project by BrimFrame with Defold and Blender.',
    status: 'ready',
    nav: 'primary',
  },
  {
    id: 'worlds',
    path: '/worlds/',
    label: 'Worlds',
    title: 'Music worlds',
    description:
      'Riff Racers is built around music worlds. Metal World 1 is the first one, with five tracks that each have their own genre flavour.',
    status: 'ready',
    nav: 'primary',
  },
  {
    id: 'world-metal-1',
    path: '/worlds/metal-world-1/',
    label: 'Metal World 1',
    title: 'Metal World 1',
    description:
      'Metal World 1 is the first Riff Racers world: five tracks, from Iron Chorus to Frostfire Run, each with its own genre flavour.',
    status: 'ready',
    nav: null,
    parent: 'worlds',
  },
  {
    id: 'tracks',
    path: '/worlds/metal-world-1/tracks/',
    label: 'Tracks',
    title: 'Tracks',
    description: 'Individual track pages.',
    status: 'planned',
    nav: null,
    parent: 'world-metal-1',
    reason:
      'Per-track pages need approved captures and track facts per track. The five track names are listed on the world page.',
  },
  {
    id: 'drivers',
    path: '/drivers/',
    label: 'Drivers',
    title: 'Drivers',
    description: 'The Riff Racers drivers.',
    status: 'planned',
    nav: null,
    reason:
      'Roster size and art maturity differ between documents and builds, and no driver art is approved for this site. Needs an owner-approved roster and images.',
  },
  {
    id: 'media',
    path: '/media/',
    label: 'Media',
    title: 'Media',
    description: 'Screenshots and trailers.',
    status: 'planned',
    nav: null,
    reason:
      'Only one capture is approved for this site, and it already appears on the home and world pages. A media page needs more approved captures with credits.',
  },
  {
    id: 'download',
    path: '/download/',
    label: 'Download',
    title: 'Download and play',
    description:
      'Where to follow and, once it exists, get the Riff Racers Alpha. There is no downloadable build yet; itch.io is the first distribution target.',
    status: 'ready',
    nav: null,
  },
  {
    id: 'roadmap',
    path: '/roadmap/',
    label: 'Roadmap',
    title: 'Roadmap',
    description:
      'The Riff Racers milestones: Alpha, Beta and a final demo. These are targets, not promises, and no release dates are confirmed.',
    status: 'ready',
    nav: 'primary',
  },
  {
    id: 'changelog',
    path: '/changelog/',
    label: 'Changelog',
    title: 'Changelog',
    description: 'Release notes.',
    status: 'planned',
    nav: null,
    reason:
      'Nothing has been released. Becomes ready with the first public build; development news lives in the devlog.',
  },
  {
    id: 'faq',
    path: '/faq/',
    label: 'FAQ',
    title: 'Frequently asked questions',
    description:
      'Short answers about Riff Racers: what it is, who makes it, what it is built with, where to follow it, and what is not confirmed yet.',
    status: 'ready',
    nav: 'primary',
  },
];

export function getRoute(id: string): SiteRoute {
  const route = ROUTES.find((r) => r.id === id);
  if (!route) throw new Error(`Unknown route id: ${id}`);
  return route;
}

export function getRouteByPath(path: string): SiteRoute | undefined {
  return ROUTES.find((r) => r.path === path);
}

export const readyRoutes = (): readonly SiteRoute[] => ROUTES.filter((r) => r.status === 'ready');
