/**
 * What the public site is allowed to contain, derived from content. Everything a route, sitemap or feed
 * needs goes through here, so a draft can never leak into any of them (see tests/content.test.ts).
 */
import { ROUTES, fillPath, isContentRoute } from '../../config/routes';
import type { SiteRoute } from '../../config/routes';
import { driverDescription, driverTitle } from './driver-meta';
import { isPublic } from './rules';
import type { ContentSet, Entry } from './schemas';

export interface PublicPage {
  readonly path: string;
  readonly title: string;
  readonly description: string;
  readonly kind: 'static' | 'content';
  /** The registry route this page belongs to. */
  readonly routeId: string;
}

/** Entries that may be shown publicly, ordered by their explicit `order`. */
export function publicEntries<
  K extends
    | 'worlds'
    | 'tracks'
    | 'drivers'
    | 'karts'
    | 'features'
    | 'roadmap'
    | 'phases'
    | 'scope'
    | 'media'
    | 'faqs'
    | 'copy'
    | 'releases'
    | 'devlog'
    | 'changelog',
>(set: ContentSet, collection: K): Entry<K>[] {
  const entries = (set[collection] as readonly Entry<K>[]).filter((e) =>
    isPublic(collection, e.data as never),
  );
  return [...entries].sort((a, b) => {
    const oa = (a.data as { order?: number }).order ?? 0;
    const ob = (b.data as { order?: number }).order ?? 0;
    return oa - ob || a.id.localeCompare(b.id);
  });
}

/** Every public page: ready static routes plus one page per published entry of a content route. */
export function listPublicPages(
  set: ContentSet,
  routes: readonly SiteRoute[] = ROUTES,
): PublicPage[] {
  const pages: PublicPage[] = [];
  for (const route of routes) {
    if (route.status !== 'ready') continue;
    if (!isContentRoute(route)) {
      pages.push({
        path: route.path,
        title: route.title ?? route.label,
        description: route.description ?? '',
        kind: 'static',
        routeId: route.id,
      });
    } else if (route.content === 'worlds') {
      for (const world of publicEntries(set, 'worlds')) {
        pages.push({
          path: fillPath(route.path, { world: world.id }),
          title: world.data.name,
          description: world.data.description,
          kind: 'content',
          routeId: route.id,
        });
      }
    } else if (route.content === 'drivers') {
      for (const driver of publicEntries(set, 'drivers')) {
        pages.push({
          path: fillPath(route.path, { driver: driver.id }),
          title: driverTitle(driver.data),
          description: driverDescription(driver.data),
          kind: 'content',
          routeId: route.id,
        });
      }
    } else if (route.content === 'devlog') {
      for (const post of publicEntries(set, 'devlog')) {
        pages.push({
          path: fillPath(route.path, { post: post.id }),
          title: post.data.seoTitle ?? post.data.title,
          description: post.data.description,
          kind: 'content',
          routeId: route.id,
        });
      }
    } else if (route.content === 'tracks') {
      const worlds = new Set(publicEntries(set, 'worlds').map((w) => w.id));
      for (const track of publicEntries(set, 'tracks')) {
        if (!worlds.has(track.data.world)) continue;
        pages.push({
          path: fillPath(route.path, { world: track.data.world, track: track.id }),
          title: track.data.name,
          description: track.data.description ?? track.data.summary,
          kind: 'content',
          routeId: route.id,
        });
      }
    }
  }
  return pages;
}

/** True when a release of this phase can really be obtained: the only input to "Play Alpha". */
export function isPhaseAvailable(set: ContentSet, phase: 'alpha' | 'beta' | 'demo'): boolean {
  return set.releases.some((r) => r.data.phase === phase && r.data.state === 'available');
}

/**
 * True when an image shows the given game version: its context starts with "Game build <version>". A new release
 * therefore turns every older capture into an earlier one by itself; nothing has to be relabelled.
 */
export const showsVersion = (media: Entry<'media'>, version: string | null | undefined): boolean =>
  !!version && (media.data.context ?? '').startsWith(`Game build ${version} `);

/**
 * The release a phase stands for on the site: its live one (available or upcoming, at most one per phase, rules.ts),
 * otherwise the latest by order, so an archived earlier build never speaks for the phase.
 */
export function currentRelease(set: ContentSet, phase: string): Entry<'releases'> | undefined {
  const own = set.releases
    .filter((r) => r.data.phase === phase && isPublic('releases', r.data))
    .sort((a, b) => b.data.order - a.data.order);
  return own.find((r) => r.data.state === 'available' || r.data.state === 'upcoming') ?? own[0];
}
