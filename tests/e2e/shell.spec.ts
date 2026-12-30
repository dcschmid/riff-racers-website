import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { getPrimaryNav } from '../../src/lib/navigation';
import { ROUTES } from '../../src/config/routes';
import { SITE } from '../../src/config/site';
import { PUBLIC_PAGES, VIEWPORTS, css, expectRobotsMeta } from './helpers';

const READY = PUBLIC_PAGES;
const DESKTOP = { width: 1280, height: 800 };

/** Which element has focus, described so failures are readable. */
const focused = (page: Page) =>
  page.evaluate(() => {
    const el = document.activeElement as HTMLElement | null;
    return el
      ? `${el.tagName.toLowerCase()}:${(el.getAttribute('aria-label') ?? el.textContent ?? '').trim().slice(0, 40)}`
      : 'none';
  });

test.describe('desktop navigation', () => {
  test.use({ viewport: DESKTOP });

  test('shows the primary links and the status-aware action, with no menu button', async ({
    page,
  }) => {
    await page.goto('/');
    const nav = page.getByRole('navigation', { name: 'Main' });
    for (const r of getPrimaryNav())
      await expect(nav.getByRole('link', { name: r.label, exact: true })).toBeVisible();
    await expect(nav.getByRole('link', { name: 'Play Alpha' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Menu' })).toBeHidden();
  });

  test('fits on one line at the narrowest width that shows it', async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto('/');
    const nav = page.getByRole('navigation', { name: 'Main' });
    await expect(nav.getByRole('link', { name: 'Devlog', exact: true })).toHaveAttribute(
      'href',
      '/devlog/',
    );
    const boxes = await nav
      .getByRole('link')
      .evaluateAll((els) => els.map((el) => el.getBoundingClientRect().toJSON()));
    const middles = boxes.map((b) => Math.round(b.top + b.height / 2));
    expect(Math.max(...middles) - Math.min(...middles)).toBeLessThanOrEqual(1);
    expect(Math.max(...boxes.map((b) => b.right))).toBeLessThanOrEqual(1024);
  });

  for (const route of READY) {
    test(`active state on ${route.path}: at most one current item`, async ({ page }) => {
      await page.goto(route.path);
      const current = page.locator('header [aria-current]');
      expect(await current.count(), 'header current items').toBeLessThanOrEqual(1);
      const pageCurrent = page.locator('[aria-current="page"]');
      // header + breadcrumb can each carry one; never more than two across the document
      expect(await pageCurrent.count()).toBeLessThanOrEqual(2);
      const navItem = getPrimaryNav().find((n) => n.path === route.path);
      if (navItem) {
        await expect(
          page.locator('header').getByRole('link', { name: navItem.label, exact: true }),
        ).toHaveAttribute('aria-current', 'page');
      }
      await expect(page.locator('footer [aria-current]')).toHaveCount(0);
    });
  }

  test('a world page marks its section, not the page, in the navigation', async ({ page }) => {
    await page.goto('/worlds/metal-world/');
    const worlds = page.locator('header').getByRole('link', { name: 'Worlds', exact: true });
    await expect(worlds).toHaveAttribute('aria-current', 'true');
    await expect(page.locator('header [aria-current="page"]')).toHaveCount(0);
  });

  test('keyboard order: skip link, logo, navigation, action, then the page', async ({ page }) => {
    await page.goto('/game/');
    const seen: string[] = [];
    for (let i = 0; i < getPrimaryNav().length + 3; i++) {
      await page.keyboard.press('Tab');
      seen.push(await focused(page));
    }
    expect(seen[0]).toContain('Skip to content');
    expect(seen[1]).toContain('Riffcharged Racing, home');
    expect(seen.slice(2, 2 + getPrimaryNav().length).map((s) => s.split(':')[1])).toEqual(
      getPrimaryNav().map((r) => r.label),
    );
    expect(seen[2 + getPrimaryNav().length]).toContain('Play Alpha');
  });

  test('every nav link shows a visible 3px focus ring', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab'); // skip link
    await page.keyboard.press('Tab'); // logo
    for (let i = 0; i < getPrimaryNav().length + 1; i++) {
      await page.keyboard.press('Tab');
      const el = page.locator(':focus');
      expect(await css(el, 'outline-style')).toBe('solid');
      expect(await css(el, 'outline-width')).toBe('3px');
    }
  });

  test('focus rings are never clipped by the viewport edges', async ({ page }) => {
    await page.goto('/');
    // Skip link, logo, every nav link, then the action button.
    for (let i = 0; i < getPrimaryNav().length + 3; i++) {
      await page.keyboard.press('Tab');
      const ring = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement;
        const r = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        const reach = parseFloat(cs.outlineOffset) + parseFloat(cs.outlineWidth);
        return {
          name: el.textContent?.trim() || el.getAttribute('aria-label'),
          top: r.top - reach,
          left: r.left - reach,
        };
      });
      expect(ring.top, `ring of "${ring.name}" is cut off at the top`).toBeGreaterThanOrEqual(0);
      expect(ring.left, `ring of "${ring.name}" is cut off at the left`).toBeGreaterThanOrEqual(0);
    }
  });

  test('skip link moves focus past the header into the page', async ({ page }) => {
    await page.goto('/faq/');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    const inMain = await page.evaluate(() => !!document.activeElement?.closest('main'));
    expect(inMain, `focus is on ${await focused(page)}`).toBe(true);
  });

  test('links hover with an edge and stay readable', async ({ page }) => {
    await page.goto('/');
    const link = page.locator('header').getByRole('link', { name: 'Game', exact: true });
    const rest = await css(link, 'border-bottom-color');
    await link.hover();
    await expect.poll(() => css(link, 'border-bottom-color')).not.toBe(rest);
  });
});

test.describe('mobile menu', () => {
  test.use({ viewport: VIEWPORTS.mobile });

  test('is collapsed at first and opens with the button', async ({ page }) => {
    await page.goto('/');
    const button = page.getByRole('button', { name: 'Menu' });
    await expect(button).toBeVisible();
    await expect(page.locator('#site-menu')).toBeHidden();
    await button.click();
    await expect(page.locator('#site-menu')).toBeVisible();
    await expect(button).toHaveAttribute('aria-expanded', 'true');
    for (const r of getPrimaryNav())
      await expect(
        page.locator('#site-menu').getByRole('link', { name: r.label, exact: true }),
      ).toBeVisible();
    await expect(
      page.locator('#site-menu').getByRole('link', { name: 'Play Alpha' }),
    ).toBeVisible();
  });

  test('Escape closes it and returns focus to the button', async ({ page }) => {
    await page.goto('/');
    const button = page.getByRole('button', { name: 'Menu' });
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#site-menu')).toBeVisible();
    await page.keyboard.press('Tab');
    expect(await focused(page)).toContain('Game');
    await page.keyboard.press('Escape');
    await expect(page.locator('#site-menu')).toBeHidden();
    await expect(button).toBeFocused();
    await expect(button).toHaveAttribute('aria-expanded', 'false');
  });

  test('has no focus trap: Tab leaves the menu', async ({ page }) => {
    await page.goto('/');
    const button = page.getByRole('button', { name: 'Menu' });
    await button.focus();
    await page.keyboard.press('Enter');
    let leftMenu = false;
    for (let i = 0; i < 20 && !leftMenu; i++) {
      await page.keyboard.press('Tab');
      leftMenu = await page.evaluate(() => !document.activeElement?.closest('#site-menu'));
    }
    expect(leftMenu, 'focus never left the menu').toBe(true);
  });

  test('a click outside closes it', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Menu' }).click();
    await expect(page.locator('#site-menu')).toBeVisible();
    await page.mouse.click(20, 700);
    await expect(page.locator('#site-menu')).toBeHidden();
  });

  test('menu links are at least 44px tall and the panel fits the viewport', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Menu' }).click();
    const links = page.locator('#site-menu a');
    for (let i = 0; i < (await links.count()); i++) {
      const box = await links.nth(i).boundingBox();
      expect(box!.height).toBeGreaterThanOrEqual(44);
    }
    const panel = await page.locator('#site-menu').boundingBox();
    expect(panel!.x).toBeGreaterThanOrEqual(0);
    expect(panel!.x + panel!.width).toBeLessThanOrEqual(VIEWPORTS.mobile.width);
  });

  test('offers the studio link, and not unconfirmed destinations', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Menu' }).click();
    const menu = page.locator('#site-menu');
    await expect(menu.getByRole('link', { name: /BrimFrame Studio/ })).toBeVisible();
    // The devlog lives on this site now: it is a footer page, not an outside link.
    await expect(menu.locator('a[href^="https://brimframe.de/devlog"]')).toHaveCount(0);
    await expect(menu.getByText(/steam/i)).toHaveCount(0);
  });
});

test.describe('without JavaScript', () => {
  test.use({ viewport: VIEWPORTS.mobile, javaScriptEnabled: false });

  test('the menu still opens and closes natively', async ({ page }) => {
    await page.goto('/');
    const button = page.getByRole('button', { name: 'Menu' });
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#site-menu')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#site-menu')).toBeHidden();
    await expect(button).toBeFocused();
  });

  for (const route of READY) {
    test(`${route.path} is readable`, async ({ page }) => {
      await page.goto(route.path);
      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
      expect((await page.locator('main').innerText()).length).toBeGreaterThan(30);
      await expect(page.locator('footer a').first()).toBeVisible();
    });
  }
});

test.describe('404', () => {
  test('an unknown URL gets the custom page with working navigation', async ({ page }) => {
    const response = await page.goto('/this-page-does-not-exist/');
    expect(response!.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1, name: 'Page not found' })).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
    const target = page.locator('main').getByRole('link', { name: 'Game', exact: true });
    await target.focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/game\/$/);
  });
});

test.describe('structure', () => {
  for (const route of READY) {
    test(`${route.path}: landmarks, headings and metadata`, async ({ page }) => {
      await page.goto(route.path);
      await expect(page.getByRole('banner')).toHaveCount(1);
      await expect(page.getByRole('main')).toHaveCount(1);
      await expect(page.getByRole('contentinfo')).toHaveCount(1);
      await expect(page.getByRole('navigation', { name: 'Main' })).toHaveCount(1);
      await expect(page.getByRole('navigation', { name: 'Footer' })).toHaveCount(1);
      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);

      const levels = await page
        .locator('h1, h2, h3, h4, h5, h6')
        .evaluateAll((els) => els.map((e) => Number(e.tagName[1])));
      levels.forEach((level, i) => {
        if (i > 0)
          expect(level, `heading level jumps ${levels[i - 1]} -> ${level}`).toBeLessThanOrEqual(
            levels[i - 1]! + 1,
          );
      });

      const title = await page.title();
      expect(title.endsWith('Riffcharged Racing') || title.includes('Riffcharged Racing')).toBe(
        true,
      );
      await expect(page.locator('meta[name="description"]')).toHaveAttribute(
        'content',
        route.description,
      );
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        `${SITE.url}${route.path}`,
      );
      await expectRobotsMeta(page);
      const ogImage = await page.locator('meta[property="og:image"]').getAttribute('content');
      expect(ogImage?.startsWith(`${SITE.url}/`)).toBe(true);
      expect(ogImage).toMatch(/\.jpe?g$/);
      await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
        'content',
        'summary_large_image',
      );
    });
  }

  test('tracks, drivers, posts and the main pages have a link preview of their own, a 1200x630 JPEG', async ({
    page,
  }) => {
    await page.goto('/');
    const read = (paths: string[]) =>
      page.evaluate(
        (list) =>
          Promise.all(
            list.map(async (path) => {
              const html = await (await fetch(path)).text();
              const doc = new DOMParser().parseFromString(html, 'text/html');
              const url = doc.querySelector<HTMLMetaElement>('meta[property="og:image"]')!.content;
              const image = new Image();
              image.src = new URL(url).pathname;
              await image.decode();
              return { path, url, size: `${image.naturalWidth}x${image.naturalHeight}` };
            }),
          ),
        paths,
      );
    const [site] = await read(['/']);
    // The rename post leads with the key art, which has no room for a crop: it keeps the card of the site.
    const own = PUBLIC_PAGES.map((p) => p.path).filter(
      (path) =>
        /^\/(game|worlds|download|drivers)\/|^\/devlog\/./.test(path) &&
        !path.includes('is-becoming-riffcharged-racing'),
    );
    expect(own.length).toBeGreaterThan(30);
    for (const { path, url, size } of await read(own)) {
      expect(url, path).not.toBe(site!.url);
      expect(url, path).toMatch(/\.jpe?g$/);
      expect(size, path).toBe('1200x630');
    }
  });

  test('breadcrumbs exist on detail pages only', async ({ page }) => {
    await page.goto('/worlds/metal-world/');
    const crumbs = page.getByRole('navigation', { name: 'Breadcrumb' });
    await expect(crumbs.getByRole('listitem')).toHaveCount(3);
    await expect(crumbs.getByRole('link')).toHaveCount(2);
    await expect(crumbs.locator('[aria-current="page"]')).toHaveText('Metal World');
    await page.goto('/game/');
    await expect(page.getByRole('navigation', { name: 'Breadcrumb' })).toHaveCount(0);
  });

  test('every link in the shell and pages resolves, and none leads to a planned route', async ({
    page,
    request,
  }) => {
    const planned = new Set(ROUTES.filter((r) => r.status !== 'ready').map((r) => r.path));
    const internal = new Set<string>();
    for (const route of READY) {
      await page.goto(route.path);
      const hrefs = await page
        .locator('a[href]')
        .evaluateAll((as) => as.map((a) => a.getAttribute('href')!));
      for (const href of hrefs) {
        if (href.startsWith('#') || /^(https?:|mailto:)/.test(href)) continue;
        internal.add(href.split('#')[0]!);
      }
    }
    expect(internal.size).toBeGreaterThan(5);
    for (const href of internal) {
      expect(planned.has(href), `${href} is not a ready route`).toBe(false);
      const res = await request.get(href);
      expect(res.status(), href).toBe(200);
    }
  });

  test('no Steam, community or other unconfirmed destination is linked', async ({ page }) => {
    for (const route of READY) {
      await page.goto(route.path);
      const hrefs = await page
        .locator('a[href]')
        .evaluateAll((as) => as.map((a) => a.getAttribute('href')!));
      for (const href of hrefs)
        expect(href, route.path).not.toMatch(/steam|discord|reddit|twitter\.com|facebook/i);
    }
  });

  test('the Download page reports the real status', async ({ page }) => {
    await page.goto('/download/');
    await expect(page.getByText('Alpha: available')).toBeVisible();
    // The sentence is generated from the Alpha release record, not written by hand.
    await expect(page.getByText('The free Alpha is available on itch.io.')).toBeVisible();
    await expect(
      page.locator('main').getByRole('link', { name: 'Get it on itch.io' }),
    ).toHaveAttribute('href', 'https://brimframe.itch.io/riffcharged-racing');
  });
});

test.describe('analytics are off without a configured site ID', () => {
  test('no banner, no settings control and no Fathom request on any ready page', async ({
    page,
  }) => {
    const requested: string[] = [];
    page.on('request', (r) => {
      if (/usefathom/.test(r.url())) requested.push(r.url());
    });
    for (const route of READY) {
      await page.goto(route.path);
      await expect(page.locator('[data-analytics-banner]')).toHaveCount(0);
      await expect(page.getByRole('button', { name: 'Cookie settings' })).toHaveCount(0);
    }
    expect(requested).toEqual([]);
  });
});

test.describe('the build contains only public content', () => {
  const walk = (dir: string): string[] =>
    readdirSync(dir).flatMap((name) => {
      const full = join(dir, name);
      return statSync(full).isDirectory() ? walk(full) : [full];
    });

  test('exactly the public pages exist: no draft or stray routes', () => {
    const root = join(process.cwd(), 'dist-e2e');
    const built = walk(root)
      .filter((f) => f.endsWith('.html'))
      .map((f) => f.slice(root.length).replace(/index\.html$/, ''))
      .sort();
    const expected = [...PUBLIC_PAGES.map((p) => p.path), '/styleguide/', '/404.html'].sort();
    expect(built).toEqual(expected);
  });
});
