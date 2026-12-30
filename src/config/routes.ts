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
  /**
   * Absolute path with a trailing slash, matching `trailingSlash: 'always'`. A `[param]` segment marks a
   * route whose pages come from content (one per published entry), see `content`.
   */
  readonly path: string;
  /** Short label for navigation and breadcrumbs (content routes use the entry's name instead). */
  readonly label: string;
  /** Document title without the site name (the layout appends it). Absent on content routes. */
  readonly title?: string;
  /** Meta description, 50 to 160 characters. Absent on content routes. */
  readonly description?: string;
  readonly status: RouteStatus;
  /** Where it appears: the main navigation, or not at all (reached from a parent page). */
  readonly nav: 'primary' | 'footer' | null;
  /** Parent route id, for breadcrumbs. */
  readonly parent?: string;
  /** Set on routes generated from a content collection; title and description come from the entry. */
  readonly content?: 'worlds' | 'tracks' | 'drivers' | 'devlog';
  /** Why it is not ready, and what unblocks it. Required unless ready. */
  readonly reason?: string;
}

export const ROUTES: readonly SiteRoute[] = [
  {
    id: 'home',
    path: '/',
    label: 'Home',
    title: 'Riffcharged Racing | Free Arcade Kart Racer',
    description:
      'A fast arcade kart racer built around heavy music and tracks with their own personality. Play the free Alpha on Windows, Linux and macOS.',
    status: 'ready',
    nav: null,
  },
  {
    id: 'game',
    path: '/game/',
    label: 'Game',
    title: 'About the game',
    description:
      'What Riffcharged Racing is: an arcade racing game with tracks that each feel different, made as a solo project by BrimFrame with Defold and Blender.',
    status: 'ready',
    nav: 'primary',
  },
  {
    id: 'worlds',
    path: '/worlds/',
    label: 'Worlds',
    title: 'Music worlds and tracks',
    description:
      'Every world in Riffcharged Racing starts with a kind of music. The first is Metal World: five tracks, from a festival stage to a road between ice and fire.',
    status: 'ready',
    nav: 'primary',
  },
  {
    id: 'world',
    path: '/worlds/[world]/',
    label: 'World',
    status: 'ready',
    nav: null,
    parent: 'worlds',
    content: 'worlds',
  },
  {
    id: 'track',
    path: '/worlds/[world]/tracks/[track]/',
    label: 'Track',
    status: 'ready',
    nav: null,
    parent: 'world',
    content: 'tracks',
  },
  {
    id: 'drivers',
    path: '/drivers/',
    label: 'Drivers',
    title: 'Drivers',
    description:
      'Meet the twelve Riffcharged Racing drivers and the music style each one comes with.',
    status: 'ready',
    nav: 'primary',
  },
  {
    id: 'driver',
    path: '/drivers/[driver]/',
    label: 'Driver',
    status: 'ready',
    nav: null,
    parent: 'drivers',
    content: 'drivers',
  },
  {
    id: 'media',
    path: '/media/',
    label: 'Media',
    title: 'Media',
    description:
      'Screenshots, drivers, key art and the logo of Riffcharged Racing, with captions and credits, and the build of each image where it is recorded.',
    status: 'ready',
    nav: 'footer',
  },
  {
    id: 'press-kit',
    path: '/press-kit/',
    label: 'Press kit',
    title: 'Press kit',
    description:
      'Facts about Riffcharged Racing, a short description, the studio and downloadable logo, key art and screenshots for writing about the game.',
    status: 'ready',
    nav: 'footer',
  },
  {
    id: 'download',
    path: '/download/',
    label: 'Download',
    title: 'Download and play',
    description: 'Get the free Riffcharged Racing Alpha for Windows, Linux and macOS on itch.io.',
    status: 'ready',
    nav: null,
  },
  {
    id: 'roadmap',
    path: '/roadmap/',
    label: 'Roadmap',
    title: 'Roadmap',
    description:
      'The Riffcharged Racing roadmap: the released Alpha, the sprint in development and every planned release up to the full game and its expansions.',
    status: 'ready',
    nav: 'primary',
  },
  {
    id: 'changelog',
    path: '/changelog/',
    label: 'Changelog',
    title: 'Changelog',
    description:
      'Release notes for official Riffcharged Racing releases, with version, date and known issues. What is only planned lives on the roadmap.',
    status: 'ready',
    nav: 'footer',
  },
  {
    id: 'devlog',
    path: '/devlog/',
    label: 'Devlog posts',
    title: 'Devlog',
    description:
      'The Riffcharged Racing devlog: how the tracks, drivers, racing AI, weather and interface were built, with screenshots and trailers.',
    status: 'ready',
    nav: 'footer',
  },
  {
    id: 'devlog-post',
    path: '/devlog/[post]/',
    label: 'Devlog post',
    status: 'ready',
    nav: null,
    parent: 'devlog',
    content: 'devlog',
  },
  {
    id: 'faq',
    path: '/faq/',
    label: 'FAQ',
    title: 'Frequently asked questions',
    description:
      'Short answers about Riffcharged Racing: what it is, who makes it, what it is built with, where to follow it, and what is not confirmed yet.',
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

export const isContentRoute = (route: SiteRoute): boolean => route.content !== undefined;

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Does `path` fit a pattern such as `/worlds/[world]/`? Compares segment by segment; no dynamic regex. */
function matchesPattern(pattern: string, path: string): boolean {
  const want = pattern.split('/');
  const got = path.split('/');
  return (
    want.length === got.length &&
    want.every((segment, i) =>
      /^\[[a-z-]+\]$/.test(segment) ? SLUG.test(got[i] ?? '') : segment === got[i],
    )
  );
}

/** The registry route for a pathname: an exact match first, then a content route pattern. */
export function matchRoute(path: string): SiteRoute | undefined {
  return (
    ROUTES.find((r) => r.path === path) ??
    ROUTES.find((r) => r.path.includes('[') && matchesPattern(r.path, path))
  );
}

const PARAM = /\[([a-z-]+)\]/g;

/** The parameter names of a pattern, in order: `/worlds/[world]/tracks/[track]/` -> `['world', 'track']`. */
export function paramNames(path: string): string[] {
  return [...path.matchAll(PARAM)].map((m) => m[1] as string);
}

/** The parameter values of a concrete path that fits the route's pattern. Empty for a static route. */
export function routeParams(route: SiteRoute, path: string): Record<string, string> {
  const want = route.path.split('/');
  const got = path.split('/');
  const params: Record<string, string> = {};
  want.forEach((segment, i) => {
    const name = /^\[([a-z-]+)\]$/.exec(segment)?.[1];
    if (name) params[name] = got[i] ?? '';
  });
  return params;
}

/** Fill a pattern with named values. A missing value is an error, so no `[placeholder]` ever becomes a link. */
export function fillPath(path: string, params: Readonly<Record<string, string>>): string {
  return path.replace(PARAM, (_, name: string) => {
    const value = params[name];
    if (value === undefined) throw new Error(`No value for [${name}] in ${path}`);
    return value;
  });
}

/** Concrete path of a content route: one id per parameter, in the order of the pattern. */
export function contentPath(route: SiteRoute, ...ids: string[]): string {
  const names = paramNames(route.path);
  if (ids.length !== names.length)
    throw new Error(`${route.path} needs ${names.length} id(s), got ${ids.length}`);
  return fillPath(route.path, Object.fromEntries(names.map((name, i) => [name, ids[i] as string])));
}
