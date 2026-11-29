import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

// A05: the start page and the game overview. First screen, status honesty, hero image, links, no autoplay.

const SCREENS = [
  { name: 'phone 375x667', width: 375, height: 667 },
  { name: 'small phone 320x640', width: 320, height: 640 },
  { name: 'laptop 1280x720', width: 1280, height: 720 },
  { name: 'desktop 1440x900', width: 1440, height: 900 },
] as const;

const STATUS = 'The Alpha is not available yet. No release date is confirmed.';

/** The element is inside the first screen: it starts and ends above the fold. */
async function expectInFirstScreen(page: Page, selector: string, height: number) {
  const box = await page.locator(selector).first().boundingBox();
  expect(box, selector).not.toBeNull();
  expect(box!.y, `${selector} starts in view`).toBeGreaterThanOrEqual(0);
  expect(box!.y + box!.height, `${selector} ends above the fold`).toBeLessThanOrEqual(height);
}

test.describe('start page, first screen', () => {
  for (const { name, width, height } of SCREENS) {
    test(`shows the product, the status and the actions on ${name}`, async ({ browser }) => {
      const context = await browser.newContext({ viewport: { width, height } });
      const page = await context.newPage();
      await page.goto('/');
      await expect(page.getByRole('heading', { level: 1 })).toContainText(
        'A fast arcade racing game',
      );
      await expect(page.getByText(STATUS).first()).toBeVisible();
      await expectInFirstScreen(page, 'h1', height);
      await expectInFirstScreen(page, '.hero .status', height);
      await expectInFirstScreen(page, '[data-cta="primary"]', height);
      await context.close();
    });
  }

  test('works without JavaScript: message and actions are real content and links', async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 375, height: 667 },
      javaScriptEnabled: false,
    });
    const page = await context.newPage();
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByText(STATUS).first()).toBeVisible();
    const primary = page.locator('[data-cta="primary"]');
    await expect(primary).toHaveAttribute('href', '/download/');
    await expect(page.locator('[data-cta="secondary"]')).toHaveAttribute(
      'href',
      '/worlds/metal-world-1/',
    );
    await context.close();
  });
});

test.describe('start page, status-aware action', () => {
  test('presents the prelaunch state and never a live download', async ({ page }) => {
    await page.goto('/');
    const primary = page.locator('[data-cta="primary"]');
    await expect(primary).toHaveText(/Alpha status/i);
    await expect(primary).toHaveAttribute('data-cta-state', 'not-available');
    for (const path of ['/', '/game/']) {
      await page.goto(path);
      const body = (await page.locator('main').innerText()).toLowerCase();
      expect(body, path).not.toMatch(/play alpha|download now|play now|available now|get it now/);
      // No link promises a file or a playable build: no archive or installer target, no "Play" action.
      const hrefs = await page
        .locator('a[href]')
        .evaluateAll((els) =>
          els.map((el) => (el as HTMLAnchorElement).getAttribute('href') ?? ''),
        );
      expect(
        hrefs.filter((href) => /\.(zip|exe|dmg|appimage|deb|rpm|tar\.gz)(\?|$)/i.test(href)),
        path,
      ).toEqual([]);
      await expect(page.getByRole('link', { name: /^play\b/i })).toHaveCount(0);
    }
  });
});

test.describe('start page, hero image', () => {
  test('is the high-priority image with responsive sizes and no layout shift', async ({ page }) => {
    await page.goto('/');
    const hero = page.locator('img.banner');
    await expect(hero).toHaveAttribute('fetchpriority', 'high');
    await expect(hero).toHaveAttribute('loading', 'eager');
    await expect(hero).toHaveAttribute('sizes', /.+/);
    expect(((await hero.getAttribute('srcset')) ?? '').split(',').length).toBeGreaterThanOrEqual(3);
    await expect(hero).toHaveAttribute('width', /^\d+$/);
    await expect(hero).toHaveAttribute('height', /^\d+$/);
    expect(await hero.getAttribute('alt')).toMatch(/Riff Racers key art/);
    expect(await hero.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
  });

  test('is the only eager image; everything below the first screen is lazy', async ({ page }) => {
    await page.goto('/');
    const eager = await page.locator('main img:not([loading="lazy"])').count();
    expect(eager).toBe(1);
  });

  test('serves a modest hero on a phone (no 2000 px image for 375 px)', async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 375, height: 667 },
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();
    await page.goto('/');
    const current = await page
      .locator('img.banner')
      .evaluate((el: HTMLImageElement) => el.currentSrc);
    const response = await page.request.get(current);
    expect(response.ok()).toBe(true);
    expect((await response.body()).length).toBeLessThan(120_000);
    await context.close();
  });

  test('uses no video, audio or autoplay', async ({ page }) => {
    for (const path of ['/', '/game/']) {
      await page.goto(path);
      await expect(page.locator('video, audio, iframe, [autoplay]')).toHaveCount(0);
    }
  });
});

test.describe('start page, ways in', () => {
  test('links to worlds, tracks, drivers, roadmap and release information', async ({ page }) => {
    await page.goto('/');
    const main = page.locator('main');
    for (const href of [
      '/worlds/metal-world-1/',
      '/drivers/',
      '/roadmap/',
      '/download/',
      '/faq/',
      '/game/',
    ]) {
      await expect(main.locator(`a[href="${href}"]`).first(), href).toBeAttached();
    }
    // The five tracks are named on the page itself.
    for (const track of ['Iron Chorus', 'Razorline Riot', 'Cathedral Circuit', 'Thunderforge']) {
      await expect(main.getByText(track, { exact: true })).toBeVisible();
    }
    await expect(main.locator('.field li')).toHaveCount(12);
  });

  test('has one h1 and a logical heading order', async ({ page }) => {
    for (const path of ['/', '/game/']) {
      await page.goto(path);
      const levels = await page
        .locator('main h1, main h2, main h3')
        .evaluateAll((els) => els.map((el) => Number(el.tagName[1])));
      expect(
        levels.filter((l) => l === 1),
        path,
      ).toHaveLength(1);
      let previous = 0;
      for (const level of levels) {
        expect(
          level - previous,
          `${path}: heading jumps from h${previous} to h${level}`,
        ).toBeLessThanOrEqual(1);
        previous = level;
      }
    }
  });

  test('is reachable by keyboard: the primary action is the first focusable item after the header', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/');
    await page.locator('[data-cta="primary"]').focus();
    await expect(page.locator('[data-cta="primary"]')).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(page.locator('[data-cta="secondary"]')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/worlds\/metal-world-1\/$/);
  });
});

test.describe('track captures', () => {
  const TRACKS = [
    'Iron Chorus',
    'Razorline Riot',
    'Cathedral Circuit',
    'Thunderforge',
    'Frostfire Run',
  ];

  test('the start page shows one lazy thumbnail per track, with the capture credit', async ({
    page,
  }) => {
    await page.goto('/');
    const rows = page.locator('main .tracks--compact .track');
    await expect(rows).toHaveCount(5);
    for (const name of TRACKS) await expect(rows.filter({ hasText: name })).toHaveCount(1);
    const images = page.locator('main .tracks--compact img');
    await expect(images).toHaveCount(5);
    for (const loading of await images.evaluateAll((els) =>
      els.map((el) => el.getAttribute('loading')),
    ))
      expect(loading).toBe('lazy');
    await expect(page.locator('main .tracks--compact + .credit')).toHaveText('Credit: BrimFrame');
  });

  test('the world page shows a described capture for every track and the credit', async ({
    page,
  }) => {
    await page.goto('/worlds/metal-world-1/');
    const figures = page.locator('main .tracks--large .track');
    await expect(figures).toHaveCount(5);
    for (const name of TRACKS) {
      const figure = figures.filter({ hasText: name });
      await expect(figure).toHaveCount(1);
      const alt = (await figure.locator('img').getAttribute('alt')) ?? '';
      expect(alt.length, `${name} alt`).toBeGreaterThan(30);
      expect(alt, name).toContain(name.split(' ')[0]);
      expect(
        await figure.locator('img').evaluate((el: HTMLImageElement) => el.naturalWidth || 1),
      ).toBeGreaterThan(0);
    }
    await expect(page.locator('main .tracks--large + .credit')).toHaveText('Credit: BrimFrame');
  });
});

test.describe('world page layout', () => {
  test('puts the race capture first and shows the first track wide, the others two to a row', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1024, height: 800 });
    await page.goto('/worlds/metal-world-1/');
    const hero = await page.locator('.hero img').first().boundingBox();
    const firstTrack = await page.locator('.tracks--large .track').first().boundingBox();
    expect(hero!.y, 'the race capture comes before the tracks').toBeLessThan(firstTrack!.y);
    const widths = await page
      .locator('.tracks--large .track')
      .evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().width)));
    expect(widths[0], 'first track spans the column').toBeGreaterThan(widths[1] * 1.9);
    expect(new Set(widths.slice(1)).size, 'the other four share one width').toBe(1);
    await expect(page.locator('.tracks--large .track__no').first()).toHaveText('Track 1');
  });

  test('stacks to one column on a phone without horizontal scroll', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('/worlds/metal-world-1/');
    const widths = await page
      .locator('.tracks--large .track')
      .evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().width)));
    expect(new Set(widths).size).toBe(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      320,
    );
  });
});

test.describe('game overview', () => {
  test('lists the build features, the Alpha limits and the way on', async ({ page }) => {
    await page.goto('/game/');
    const main = page.locator('main');
    for (const title of [
      'Drift boost',
      'Boost pads, ramps and shortcuts',
      'Groove and Amplify',
      'Five difficulty tiers',
      'A full field',
      'Two-player local co-op',
      'Keyboard and gamepad',
    ]) {
      await expect(main.getByText(title, { exact: true })).toBeVisible();
    }
    await expect(main.getByRole('heading', { name: 'Limits of the Alpha' })).toBeVisible();
    await expect(main.getByText(STATUS).first()).toBeVisible();
    await expect(
      main.getByText('has not been tested on real controllers yet').first(),
    ).toBeVisible();
    await expect(
      main.getByText('Which of these features the Alpha will contain is not confirmed.'),
    ).toBeVisible();
    for (const href of ['/faq/', '/download/', '/roadmap/']) {
      await expect(main.locator(`a[href="${href}"]`).first(), href).toBeAttached();
    }
  });

  test('never claims online play, rhythm gameplay or a public build', async ({ page }) => {
    for (const path of ['/', '/game/']) {
      await page.goto(path);
      const text = (await page.locator('main').innerText()).toLowerCase();
      expect(text, path).not.toMatch(
        /rhythm game|rhythm gameplay|online (race|play) is|multiplayer online/,
      );
      expect(text, path).not.toMatch(/\b(award|awards|reviews?|players?)\b.*\b\d+/);
    }
  });
});
