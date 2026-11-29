import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROUTES, getRoute, isContentRoute, matchRoute } from '../src/config/routes';
import type { SiteRoute } from '../src/config/routes';
import { EXTERNAL_LINKS } from '../src/config/site';
import {
  getActiveState,
  getBreadcrumbs,
  getFooterGroups,
  getMenuExtras,
  getPrimaryAction,
  getPrimaryNav,
  normalizePath,
} from '../src/lib/navigation';

const pagesDir = new URL('../src/pages/', import.meta.url).pathname;

/** `/worlds/metal-world-1/` -> src/pages/worlds/metal-world-1.astro or .../index.astro */
function pageFileFor(route: SiteRoute): string | null {
  const trimmed = route.path.replace(/^\/|\/$/g, '');
  const candidates = trimmed
    ? [join(pagesDir, `${trimmed}.astro`), join(pagesDir, trimmed, 'index.astro')]
    : [join(pagesDir, 'index.astro')];
  return candidates.find((c) => existsSync(c)) ?? null;
}

describe('route registry', () => {
  it('has unique ids and paths, absolute with a trailing slash', () => {
    expect(new Set(ROUTES.map((r) => r.id)).size).toBe(ROUTES.length);
    expect(new Set(ROUTES.map((r) => r.path)).size).toBe(ROUTES.length);
    for (const r of ROUTES) expect(r.path).toMatch(/^\/(([a-z0-9-]+|\[[a-z-]+\])\/)*$/);
  });

  it('gives every ready route a page file and no other route one', () => {
    for (const r of ROUTES) {
      const file = pageFileFor(r);
      if (r.status === 'ready') expect(file, `${r.path} has no page file`).not.toBeNull();
      else expect(file, `${r.path} is ${r.status} but has a page file`).toBeNull();
    }
  });

  it('explains every route that is not ready', () => {
    for (const r of ROUTES.filter((x) => x.status !== 'ready')) {
      expect(r.reason, `${r.id} needs a reason`).toBeTruthy();
      expect(r.nav).toBeNull();
    }
  });

  it('has parents that exist and are ready when the child is ready', () => {
    for (const r of ROUTES.filter((x) => x.parent)) {
      const parent = getRoute(r.parent!);
      if (r.status === 'ready') expect(parent.status).toBe('ready');
    }
  });

  it('has titles and 50 to 160 character descriptions on ready static routes', () => {
    for (const r of ROUTES.filter((x) => x.status === 'ready' && !isContentRoute(x))) {
      expect(r.title?.length ?? 0, r.id).toBeGreaterThan(2);
      expect(r.description?.length ?? 0, r.id).toBeGreaterThanOrEqual(50);
      expect(r.description?.length ?? 0, r.id).toBeLessThanOrEqual(160);
    }
  });

  it('takes title and description of content routes from their entries, not the registry', () => {
    for (const r of ROUTES.filter(isContentRoute)) {
      expect(r.title, r.id).toBeUndefined();
      expect(r.description, r.id).toBeUndefined();
    }
  });

  it('never hard-codes an internal link to a route that is not ready', () => {
    const readyPaths = new Set(ROUTES.filter((r) => r.status === 'ready').map((r) => r.path));
    const bad: string[] = [];
    const walk = (dir: string) => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const full = join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (/\.astro$/.test(entry.name)) {
          for (const m of readFileSync(full, 'utf8').matchAll(/href="(\/[^"#?]*)"/g)) {
            if (!readyPaths.has(m[1]!)) bad.push(`${full}: ${m[1]}`);
          }
        }
      }
    };
    walk(new URL('../src/', import.meta.url).pathname);
    expect(bad).toEqual([]);
  });
});

describe('navigation', () => {
  it('lists only ready routes, without duplicates', () => {
    const nav = getPrimaryNav();
    expect(nav.length).toBeGreaterThan(0);
    for (const r of nav) expect(r.status).toBe('ready');
    expect(new Set(nav.map((r) => r.path)).size).toBe(nav.length);
  });

  it('never includes planned routes even if they ask for navigation', () => {
    const sneaky: SiteRoute = { ...getRoute('tracks'), nav: 'primary' };
    expect(getPrimaryNav([sneaky])).toEqual([]);
  });

  it('marks at most one primary item active on every ready page', () => {
    for (const page of ROUTES.filter((r) => r.status === 'ready')) {
      const active = getPrimaryNav().filter((n) => getActiveState(n, page.path) !== false);
      expect(active.length, `active items on ${page.path}`).toBeLessThanOrEqual(1);
    }
  });

  it('distinguishes the current page from its section', () => {
    expect(getActiveState(getRoute('worlds'), '/worlds/')).toBe('page');
    expect(getActiveState(getRoute('worlds'), '/worlds/metal-world-1/')).toBe('section');
    expect(getActiveState(getRoute('game'), '/worlds/metal-world-1/')).toBe(false);
  });

  it('normalises paths', () => {
    expect(normalizePath('/game')).toBe('/game/');
    expect(normalizePath('/game/index.html')).toBe('/game/');
    expect(normalizePath('/')).toBe('/');
  });

  it('builds breadcrumbs for detail pages only', () => {
    expect(getBreadcrumbs('/game/')).toEqual([]);
    expect(getBreadcrumbs('/')).toEqual([]);
    expect(getBreadcrumbs('/worlds/metal-world-1/', 'Metal World 1')).toEqual([
      { label: 'Home', href: '/' },
      { label: 'Worlds', href: '/worlds/' },
      { label: 'Metal World 1' },
    ]);
    expect(getBreadcrumbs('/worlds/another-world/', 'Another World').at(-1)).toEqual({
      label: 'Another World',
    });
  });

  it('has no breadcrumbs for routes that are not ready', () => {
    expect(getBreadcrumbs('/worlds/metal-world-1/tracks/')).toEqual([]);
  });
});

describe('status-aware primary action', () => {
  it('points at the Download page in both states and changes only the wording', () => {
    const before = getPrimaryAction(false);
    const after = getPrimaryAction(true);
    expect(before.href).toBe('/download/');
    expect(after.href).toBe('/download/');
    expect(before.label).toBe('Alpha status');
    expect(after.label).toBe('Play Alpha');
    expect(before.state).toBe('not-available');
    expect(after.state).toBe('available');
  });

  it('matches content route patterns for any entry id', () => {
    expect(matchRoute('/worlds/metal-world-1/')?.id).toBe('world');
    expect(matchRoute('/worlds/some-future-world/')?.id).toBe('world');
    expect(matchRoute('/worlds/')?.id).toBe('worlds');
    expect(matchRoute('/nothing/here/')).toBeUndefined();
  });
});

describe('footer and menu links', () => {
  const groups = getFooterGroups();
  const external = groups.flatMap((g) => g.items.filter((i) => i.external));

  it('offers only verified https destinations', () => {
    expect(external.length).toBeGreaterThan(0);
    for (const i of external) expect(i.href.startsWith('https://')).toBe(true);
  });

  it('never exposes unconfirmed Steam or browser destinations', () => {
    const blocked = EXTERNAL_LINKS.filter((l) => l.status !== 'verified').map((l) => l.id);
    expect(blocked).toEqual(expect.arrayContaining(['steam', 'html5-demo']));
    expect(getFooterGroups().flatMap((g) => g.items.map((i) => i.label.toLowerCase()))).not.toEqual(
      expect.arrayContaining(['riff racers on steam']),
    );
    for (const l of getMenuExtras()) expect(l.status).toBe('verified');
  });

  it('has no duplicate links within the footer', () => {
    const hrefs = groups.flatMap((g) => g.items.map((i) => i.href));
    expect(new Set(hrefs).size).toBe(hrefs.length);
  });

  it('links to the studio and to the itch.io page', () => {
    const hrefs = groups.flatMap((g) => g.items.map((i) => i.href));
    expect(hrefs).toContain('https://brimframe.de/');
    expect(hrefs).toContain('https://brimframe.itch.io/riff-racers');
  });
});
