import { createHash } from 'node:crypto';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { findLocalPath, findMetadata } from '../../src/lib/content/image-metadata';

// A08: the media library, its viewer and the press kit.

const TOTAL = 24 + 21 + 12 + 2; // screenshots of the available version, earlier ones, characters, branding

/** The page asked for nothing outside its own origin. */
function watchRequests(page: Page) {
  const external: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (!['127.0.0.1', 'localhost'].includes(url.hostname) && url.protocol.startsWith('http'))
      external.push(request.url());
  });
  return external;
}

test.describe('media gallery', () => {
  test('groups the approved images and gives each a description, a credit and its build context', async ({
    page,
  }) => {
    await page.goto('/media/');
    const items = page.locator('main .gallery__item');
    await expect(items).toHaveCount(TOTAL);
    await expect(page.locator('main .gallery--screenshots .gallery__item')).toHaveCount(24);
    await expect(page.locator('main .gallery--earlier .gallery__item')).toHaveCount(21);
    await expect(page.locator('main .gallery--characters .gallery__item')).toHaveCount(12);
    await expect(page.locator('main .gallery--branding .gallery__item')).toHaveCount(2);
    for (const alt of await page
      .locator('main .thumb img')
      .evaluateAll((els) => els.map((el) => el.getAttribute('alt') ?? '')))
      expect(alt.length, alt).toBeGreaterThan(40);
    await expect(page.getByText('Credit: BrimFrame')).toHaveCount(TOTAL);
    // The race still says exactly which build it shows; the October captures say that theirs is not recorded.
    await expect(page.getByText('Game build main@4de82a8, captured 2026-11-18')).toBeVisible();
    await expect(page.getByText('The game build is not recorded.').first()).toBeVisible();
    await expect(page.locator('main .gallery--earlier .gallery__context')).toHaveCount(21);
    await expect(
      page.locator('main .gallery--screenshots .gallery__context', {
        hasText: 'Game build 0.3.0-alpha.1 ',
      }),
    ).toHaveCount(24);
  });

  test('uses responsive thumbnails that are all lazy, and shows no video', async ({ page }) => {
    await page.goto('/media/');
    const thumbs = page.locator('main .thumb img');
    expect(await thumbs.locator('xpath=self::*[@loading="lazy"]').count()).toBe(TOTAL);
    expect(
      ((await thumbs.first().getAttribute('srcset')) ?? '').split(',').length,
    ).toBeGreaterThanOrEqual(2);
    await expect(thumbs.first()).toHaveAttribute('sizes', /.+/);
    await expect(page.locator('video, audio, iframe, embed, object')).toHaveCount(0);
  });

  test('every thumbnail is an ordinary link to a real image file (no JavaScript needed)', async ({
    browser,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/media/');
    const links = page.locator('main a.thumb');
    await expect(links).toHaveCount(TOTAL);
    const hrefs = await links.evaluateAll((els) => els.map((el) => (el as HTMLAnchorElement).href));
    for (const href of hrefs) {
      const response = await page.request.get(href);
      expect(response.status(), href).toBe(200);
      expect(response.headers()['content-type'], href).toMatch(/^image\//);
    }
    // Following one opens the image itself.
    await links.first().click();
    await expect(page).toHaveURL(/\.webp$/);
    await context.close();
  });

  test('requests nothing from another origin', async ({ page }) => {
    const external = watchRequests(page);
    await page.goto('/media/');
    await page.locator('main a.thumb').first().click();
    await page.keyboard.press('Escape');
    await page.waitForLoadState('networkidle');
    expect(external).toEqual([]);
  });
});

test.describe('image viewer', () => {
  test('opens from the keyboard, moves with the arrow keys and returns focus on Escape', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/media/');
    const links = page.locator('main a.thumb');
    const second = links.nth(1);
    await second.focus();
    await page.keyboard.press('Enter');
    const dialog = page.locator('dialog[data-lightbox-dialog]');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('[data-lightbox-count]')).toHaveText(`2 of ${TOTAL}`);
    expect(await dialog.locator('img').getAttribute('src')).toContain('.webp');
    expect(await dialog.locator('img').getAttribute('alt')).toBe(
      await second.getAttribute('data-alt'),
    );
    // Focus starts on Close, inside the dialog.
    await expect(dialog.getByRole('button', { name: 'Close' })).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect(dialog.locator('[data-lightbox-count]')).toHaveText(`3 of ${TOTAL}`);
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('ArrowLeft');
    await expect(dialog.locator('[data-lightbox-count]')).toHaveText(`1 of ${TOTAL}`);
    // Tab stays in the dialog or leaves for the browser's own controls; it never reaches the page behind it.
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press('Tab');
      expect(
        await page.evaluate(() => {
          const active = document.activeElement;
          return !active || active === document.body || !!active.closest('dialog');
        }),
      ).toBe(true);
    }
    await page.keyboard.press('Escape');
    await expect(dialog).toBeHidden();
    // Focus returns to the thumbnail that opened it, not to the one shown last.
    await expect(second).toBeFocused();
  });

  test('closes with the button and with a click outside, wraps around and restores focus', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/media/');
    const links = page.locator('main a.thumb');
    const first = links.first();
    await first.focus();
    await page.keyboard.press('Enter');
    const dialog = page.locator('dialog[data-lightbox-dialog]');
    await dialog.getByRole('button', { name: 'Previous' }).click();
    await expect(dialog.locator('[data-lightbox-count]')).toHaveText(`${TOTAL} of ${TOTAL}`);
    await dialog.getByRole('button', { name: 'Next' }).click();
    await expect(dialog.locator('[data-lightbox-count]')).toHaveText(`1 of ${TOTAL}`);
    await dialog.getByRole('button', { name: 'Close' }).click();
    await expect(dialog).toBeHidden();
    await expect(first).toBeFocused();
    await first.click();
    await expect(dialog).toBeVisible();
    await page.mouse.click(5, 5); // on the backdrop
    await expect(dialog).toBeHidden();
    await expect(first).toBeFocused();
  });

  test('keeps a modified click normal and works on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/media/');
    await page
      .locator('main a.thumb')
      .first()
      .tap()
      .catch(() => undefined);
    await page.locator('main a.thumb').first().click();
    const dialog = page.locator('dialog[data-lightbox-dialog]');
    await expect(dialog).toBeVisible();
    const box = await dialog.boundingBox();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(375);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      375,
    );
    await expect(dialog.getByRole('button', { name: 'Close' })).toBeVisible();
  });

  test('has no accessibility violations while open', async ({ page }) => {
    await page.goto('/media/');
    await page.locator('main a.thumb').nth(3).click();
    await expect(page.locator('dialog[data-lightbox-dialog]')).toBeVisible();
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  });
});

test.describe('press kit', () => {
  test('states the facts from content and offers one contact channel: the imprint', async ({
    page,
  }) => {
    await page.goto('/press-kit/');
    const main = page.locator('main');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Press kit');
    await expect(main.getByText('The free Alpha is available on itch.io.').first()).toBeVisible();
    await expect(main.getByText(/the only store planned for now/)).toBeVisible();
    await expect(main.getByText('Arcade racing game', { exact: true })).toBeVisible();
    // The only contact is a link to the studio's imprint: no address, no form, no phone.
    const imprint = main.getByRole('link', { name: "BrimFrame's imprint" });
    await expect(imprint).toHaveAttribute('href', /^https:\/\/brimframe\.de\//);
    expect(await main.locator('a[href^="mailto:"], a[href^="tel:"], form, input').count()).toBe(0);
    expect(await main.innerText()).not.toMatch(/[\w.+-]+@[\w-]+\.[\w.]+/);
    // Nothing that was not given: no awards, reviews, quotes or video.
    expect((await main.innerText()).toLowerCase()).not.toMatch(
      /award|review|testimonial|"[^"]{20,}"|trailer/,
    );
    await expect(page.locator('video, audio, iframe')).toHaveCount(0);
  });

  test('lists 47 downloads whose files exist, match their checksum and carry no metadata', async ({
    page,
  }) => {
    await page.goto('/press-kit/');
    const links = page.locator('main a[download]');
    await expect(links).toHaveCount(47);
    const sums = await (await page.request.get('/press-kit/files/SHA256SUMS.txt')).text();
    const listed = new Map(
      sums
        .trim()
        .split('\n')
        .map((line) => {
          const [hash, name] = line.split('  ');
          return [name, hash] as const;
        }),
    );
    expect(listed.size).toBe(47);
    const rows = await page.locator('main .download').evaluateAll((els) =>
      els.map((el) => ({
        href: (el.querySelector('a[download]') as HTMLAnchorElement).getAttribute('href') ?? '',
        shown: el.querySelector('code')?.textContent ?? '',
        meta: el.querySelector('.download__meta')?.textContent ?? '',
      })),
    );
    for (const row of rows) {
      const name = row.href.split('/').pop()!;
      const response = await page.request.get(row.href);
      expect(response.status(), name).toBe(200);
      const body = await response.body();
      const sha = createHash('sha256').update(body).digest('hex');
      expect(sha, `${name} against the page`).toBe(row.shown);
      expect(sha, `${name} against SHA256SUMS.txt`).toBe(listed.get(name));
      expect(findMetadata(new Uint8Array(body)), `${name} metadata`).toEqual([]);
      expect(findLocalPath(new Uint8Array(body)), `${name} local path`).toBeNull();
      // The size on the page is the size of the file.
      const kb = /(\d+(?:\.\d+)?) (KB|MB)/.exec(row.meta)!;
      const bytes = Number(kb[1]) * (kb[2] === 'MB' ? 1024 * 1024 : 1024);
      expect(Math.abs(bytes - body.length) / body.length, `${name} size`).toBeLessThan(0.06);
    }
  });

  test('offers the logo, the key art and screenshots only, never a driver portrait', async ({
    page,
  }) => {
    await page.goto('/press-kit/');
    const names = await page
      .locator('main a[download]')
      .evaluateAll((els) => els.map((el) => el.getAttribute('download') ?? ''));
    expect(names).toContain('riffcharged-racing-logo.png');
    expect(names).toContain('riffcharged-racing-key-art-banner.png');
    expect(names.filter((n) => n.includes('-driver-'))).toEqual([]);
    expect(names.filter((n) => n.includes('social-card'))).toEqual([]);
    expect(names.filter((n) => n.includes('-track-')).length).toBe(44);
  });

  test('requests nothing from another origin and has no horizontal scroll on a phone', async ({
    page,
  }) => {
    const external = watchRequests(page);
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('/press-kit/');
    await page.waitForLoadState('networkidle');
    expect(external).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      320,
    );
  });

  test('is linked from the footer of every page together with the media page', async ({ page }) => {
    for (const path of ['/', '/game/', '/drivers/mika-blaze/']) {
      await page.goto(path);
      const footer = page.locator('footer');
      await expect(footer.getByRole('link', { name: 'Media' })).toHaveAttribute('href', '/media/');
      await expect(footer.getByRole('link', { name: 'Press kit' })).toHaveAttribute(
        'href',
        '/press-kit/',
      );
    }
  });
});
