/**
 * Navigation logic: pure functions over the route registry and site settings, so that what
 * the shell shows is testable without a browser. Only `ready` routes and verified links can
 * ever be returned.
 */
import {
  ROUTES,
  fillPath,
  getRoute,
  isContentRoute,
  matchRoute,
  readyRoutes,
  routeParams,
} from '../config/routes';
import type { SiteRoute } from '../config/routes';
import { EXTERNAL_LINKS, getLinksByGroup } from '../config/site';
import type { ExternalLink } from '../config/site';

export type ActiveState = 'page' | 'section' | false;

export interface NavAction {
  readonly label: string;
  readonly href: string;
  /** `available` when a build exists, otherwise a status page. Drives the button wording. */
  readonly state: 'available' | 'not-available';
}

export interface Crumb {
  readonly label: string;
  /** Absent on the current page. */
  readonly href?: string;
}

export interface FooterGroup {
  readonly title: string;
  readonly items: readonly {
    readonly label: string;
    readonly href: string;
    readonly external: boolean;
  }[];
}

/** Main navigation: ready routes that opted into the primary nav, in registry order. */
export function getPrimaryNav(routes: readonly SiteRoute[] = ROUTES): readonly SiteRoute[] {
  return routes.filter((r) => r.status === 'ready' && r.nav === 'primary');
}

/** Pages that are linked from the footer only (the header has no room): media and the press kit. */
export function getFooterNav(routes: readonly SiteRoute[] = ROUTES): readonly SiteRoute[] {
  return routes.filter((r) => r.status === 'ready' && r.nav === 'footer');
}

/**
 * The status-aware call to action. Always points at the Download page, which is the one place
 * that explains the real state; only the wording changes when a build exists.
 */
export function getPrimaryAction(alphaAvailable: boolean): NavAction {
  const download = getRoute('download');
  return alphaAvailable
    ? { label: 'Play Alpha', href: download.path, state: 'available' }
    : { label: 'Alpha status', href: download.path, state: 'not-available' };
}

/** Pathnames arrive with or without a trailing slash or `index.html`; normalise to registry form. */
export function normalizePath(pathname: string): string {
  const withoutIndex = pathname.replace(/index\.html$/, '');
  return withoutIndex.endsWith('/') ? withoutIndex : `${withoutIndex}/`;
}

/**
 * `page`: this link is the current page. `section`: the current page is a descendant of this
 * link's route (for example a world page under Worlds). Never both for different items at once.
 */
export function getActiveState(route: SiteRoute, pathname: string): ActiveState {
  const path = normalizePath(pathname);
  if (route.path === path) return 'page';
  let current = matchRoute(path);
  while (current?.parent) {
    if (current.parent === route.id) return 'section';
    current = ROUTES.find((r) => r.id === current!.parent);
  }
  return false;
}

/**
 * Breadcrumb trail for detail pages (routes with a parent); empty for top-level pages. `currentLabel` names
 * the current page when it comes from content (a track's name). `labels` names the content pages above it by
 * route id (`{ world: 'Metal World 1' }`); their links are filled from the current path, so a parent that
 * comes from content always links to a real page.
 */
export function getBreadcrumbs(
  pathname: string,
  currentLabel?: string,
  labels: Readonly<Record<string, string>> = {},
): readonly Crumb[] {
  const path = normalizePath(pathname);
  const route = matchRoute(path);
  if (!route || route.status !== 'ready' || !route.parent) return [];
  const trail: SiteRoute[] = [];
  for (let r: SiteRoute | undefined = route; r; r = r.parent ? getRoute(r.parent) : undefined) {
    trail.unshift(r);
  }
  const params = routeParams(route, path);
  const home = getRoute('home');
  return [
    { label: home.label, href: home.path },
    ...trail.map((r, i) => {
      if (i === trail.length - 1) return { label: currentLabel ?? r.label };
      if (isContentRoute(r) && labels[r.id] === undefined)
        throw new Error(`Breadcrumb: pass a label for the content route "${r.id}"`);
      return { label: labels[r.id] ?? r.label, href: fillPath(r.path, params) };
    }),
  ];
}

/** Footer groups: site pages first, then follow, studio and legal links, all verified. */
export function getFooterGroups(
  links: readonly ExternalLink[] = EXTERNAL_LINKS,
): readonly FooterGroup[] {
  const pages = [...getPrimaryNav(), getRoute('download'), ...getFooterNav()];
  const ext = (group: ExternalLink['group']) =>
    getLinksByGroup(group, links).map((l) => ({ label: l.label, href: l.url, external: true }));
  return [
    {
      title: 'Explore',
      items: pages.map((r) => ({ label: r.label, href: r.path, external: false })),
    },
    { title: 'Follow', items: ext('follow') },
    { title: 'Studio', items: ext('studio') },
    { title: 'Legal', items: ext('legal') },
  ].filter((g) => g.items.length > 0);
}

/** External links offered inside the mobile menu (the desktop header leaves them to the footer). */
export function getMenuExtras(links: readonly ExternalLink[] = EXTERNAL_LINKS) {
  return [
    ...getLinksByGroup('follow', links).filter((l) => l.id !== 'itch-io'),
    ...getLinksByGroup('studio', links),
  ];
}

export { readyRoutes };
