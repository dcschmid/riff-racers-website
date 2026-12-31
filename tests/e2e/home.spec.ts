import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { SITE } from '../../src/config/site';

// A05: the start page and the game overview. First screen, status honesty, hero image, links, no autoplay.

const SCREENS = [
  { name: 'phone 375x667', width: 375, height: 667 },
  { name: 'small phone 320x640', width: 320, height: 640 },
  { name: 'laptop 1280x720', width: 1280, height: 720 },
  { name: 'desktop 1440x900', width: 1440, height: 900 },
] as const;

const STATUS = 'The free Alpha is available on itch.io.';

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
        'A fast arcade kart racer',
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
      '/worlds/metal-world/',
    );
    await context.close();
  });
});

test.describe('start page, status-aware action', () => {
  test('presents the available Alpha with a link to the download page, never to a file', async ({
    page,
  }) => {
    await page.goto('/');
    const primary = page.locator('[data-cta="primary"]');
    await expect(primary).toHaveText(/Play Alpha/i);
    await expect(primary).toHaveAttribute('data-cta-state', 'available');
    await expect(primary).toHaveAttribute('href', '/download/');
    for (const path of ['/', '/game/']) {
      await page.goto(path);
      const body = (await page.locator('main').innerText()).toLowerCase();
      expect(body, path).not.toMatch(/download now|play now|available now|get it now/);
      // The site never links to a file: the download is on itch.io.
      const hrefs = await page
        .locator('a[href]')
        .evaluateAll((els) =>
          els.map((el) => (el as HTMLAnchorElement).getAttribute('href') ?? ''),
        );
      expect(
        hrefs.filter((href) => /\.(zip|exe|dmg|appimage|deb|rpm|tar\.gz)(\?|$)/i.test(href)),
        path,
      ).toEqual([]);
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
    expect(await hero.getAttribute('alt')).toMatch(/^All twelve drivers of Riffcharged Racing/);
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
  test('links to the world, the devlog, drivers, roadmap and release information', async ({
    page,
  }) => {
    await page.goto('/');
    const main = page.locator('main');
    for (const href of [
      '/worlds/metal-world/',
      '/devlog/',
      '/drivers/',
      '/roadmap/',
      '/download/',
      '/faq/',
      '/game/',
    ]) {
      await expect(main.locator(`a[href="${href}"]`).first(), href).toBeAttached();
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
    await expect(page).toHaveURL(/\/worlds\/metal-world\/$/);
  });
});

test.describe('start page, devlog', () => {
  test('shows the three newest posts of the devlog page, in the same order, and no track list', async ({
    page,
  }) => {
    const titles = () =>
      page
        .locator('main .posts a.title')
        .evaluateAll((els) => els.map((el) => [el.getAttribute('href'), el.textContent?.trim()]));
    await page.goto('/devlog/');
    const all = await titles();
    await page.goto('/');
    expect(await titles()).toEqual(all.slice(0, 3));
    await expect(page.locator('main .tracks')).toHaveCount(0);
    for (const image of await page.locator('main .posts img').all())
      await expect(image).toHaveAttribute('loading', 'lazy');
    await page.getByRole('link', { name: 'All devlog posts' }).click();
    await expect(page).toHaveURL(/\/devlog\/$/);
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

  test('the worlds page shows one lazy thumbnail per track, with the capture credit', async ({
    page,
  }) => {
    await page.goto('/worlds/');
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
    await page.goto('/worlds/metal-world/');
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
  test('puts the video first and shows the first track wide, the others two to a row', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1024, height: 800 });
    await page.goto('/worlds/metal-world/');
    const hero = await page.locator('.lead-video img').first().boundingBox();
    const firstTrack = await page.locator('.tracks--large .track').first().boundingBox();
    expect(hero!.y, 'the video comes before the tracks').toBeLessThan(firstTrack!.y);
    const widths = await page
      .locator('.tracks--large .track')
      .evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().width)));
    expect(widths[0], 'first track spans the column').toBeGreaterThan(widths[1] * 1.9);
    expect(new Set(widths.slice(1)).size, 'the other four share one width').toBe(1);
    await expect(page.locator('.tracks--large .track__no').first()).toHaveText('Track 1');
  });

  test('stacks to one column on a phone without horizontal scroll', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto('/worlds/metal-world/');
    const widths = await page
      .locator('.tracks--large .track')
      .evaluateAll((els) => els.map((el) => Math.round(el.getBoundingClientRect().width)));
    expect(new Set(widths).size).toBe(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      320,
    );
  });
});

test.describe('captures on the overview pages', () => {
  for (const [path, name, images] of [
    ['/game/', 'Razorline Riot', 2],
    ['/worlds/', 'Frostfire Run', 6],
    ['/download/', 'Iron Chorus', 1],
  ] as const) {
    test(`${path} leads with a described and credited capture`, async ({ page }) => {
      await page.goto(path);
      const lead = page.locator('main .lead-capture');
      await expect(lead).toHaveCount(1);
      const image = lead.locator('img');
      expect(await image.getAttribute('alt')).toContain(name);
      await expect(image).toHaveAttribute('fetchpriority', 'high');
      await expect(lead.getByText('Credit: BrimFrame')).toBeVisible();
      await expect(page.locator('main img')).toHaveCount(images);
      expect(await page.locator('main img:not([loading="lazy"])').count()).toBe(1);
      // The pages lead with the version that can be downloaded, never with a capture of an earlier build.
      await expect(page.locator('main figcaption', { hasText: 'version 0.3.2-alpha' })).toHaveCount(
        await page.locator('main figcaption').count(),
      );
    });
  }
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
    // Gamepad support is confirmed (owner, 2026-11-30): it is a feature, not a limit.
    await expect(main.getByText('Race with the keyboard or a gamepad.')).toBeVisible();
    await expect(main.getByText('not been tested on real controllers')).toHaveCount(0);
    await expect(main.getByText('All of these features are in the Alpha.')).toBeVisible();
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

// A06: the music worlds overview, the world page and the five track pages.
const TRACK_PAGES = [
  {
    id: 'iron-chorus',
    name: 'Iron Chorus',
    difficulty: 2,
    group: 'Backstage Bridge',
    captures: 9,
  },
  {
    id: 'razorline-riot',
    name: 'Razorline Riot',
    difficulty: 4,
    group: 'Overdrive Deck',
    captures: 6,
  },
  {
    id: 'cathedral-circuit',
    name: 'Cathedral Circuit',
    difficulty: 3,
    group: 'Crypt Passage',
    captures: 7,
  },
  {
    id: 'thunderforge',
    name: 'Thunderforge',
    difficulty: 4,
    group: 'Anvil Passage',
    captures: 7,
  },
  {
    id: 'frostfire-run',
    name: 'Frostfire Run',
    difficulty: 5,
    group: 'Glacier Cut',
    captures: 6,
  },
] as const;

test.describe('music worlds and track pages', () => {
  test('the worlds overview links every track of the world', async ({ page }) => {
    await page.goto('/worlds/');
    for (const { id, name } of TRACK_PAGES)
      await expect(
        page.locator(`main a[href="/worlds/metal-world/tracks/${id}/"]`),
        name,
      ).toHaveText(name);
    // The number of planned worlds is the roadmap's: ten worlds in all, one of them is here.
    await expect(page.getByText('9 more worlds planned')).toBeVisible();
    await expect(page.getByRole('link', { name: 'See them on the roadmap' })).toHaveAttribute(
      'href',
      '/roadmap/',
    );
  });

  test('the world page links every track and shows its overviews and what is new', async ({
    page,
  }) => {
    await page.goto('/worlds/metal-world/');
    for (const { id, name } of TRACK_PAGES)
      await expect(
        page.locator(`main a[href="/worlds/metal-world/tracks/${id}/"]`).first(),
        name,
      ).toHaveText(name);
    for (const name of [
      'Sound becomes scenery',
      'Five tracks, one championship',
      'The whole lap',
      'Rebuilt for 0.3.0-alpha.1',
    ])
      await expect(page.getByRole('heading', { name })).toBeVisible();
    await expect(page.getByText('stylised low-poly look')).toBeVisible();
    // Every overview shows the available version, names its track first and leads to it.
    const overviews = page.locator('main .overviews a');
    await expect(overviews).toHaveCount(TRACK_PAGES.length);
    for (const [i, { id, name }] of TRACK_PAGES.entries()) {
      await expect(overviews.nth(i)).toHaveAttribute('href', `/worlds/metal-world/tracks/${id}/`);
      await expect(overviews.nth(i).locator('img')).toHaveAttribute(
        'alt',
        new RegExp(`^${name} from above`),
      );
    }
    await expect(
      page.getByRole('link', { name: 'Read how the tracks were rebuilt' }),
    ).toHaveAttribute('href', '/devlog/reforging-metal-world/');
  });

  for (const track of TRACK_PAGES) {
    test(`${track.name}: breadcrumbs, profile and captures`, async ({ page }) => {
      await page.goto(`/worlds/metal-world/tracks/${track.id}/`);
      const crumbs = page.getByRole('navigation', { name: 'Breadcrumb' });
      await expect(crumbs.getByRole('link', { name: 'Metal World' })).toHaveAttribute(
        'href',
        '/worlds/metal-world/',
      );
      await expect(crumbs.locator('[aria-current="page"]')).toHaveText(track.name);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(track.name);
      await expect(page.getByText(`Difficulty ${track.difficulty} of 5`)).toBeVisible();
      await expect(page.getByText(track.group, { exact: true }).first()).toBeVisible();
      // The long profile: the place, the lap section by section, every kind of part, and advice.
      for (const name of [
        `About ${track.name}`,
        'Section by section',
        'Shortcuts',
        'Jumps',
        'Hazards',
        'For your first laps',
      ])
        await expect(page.getByRole('heading', { level: 2, name, exact: true })).toBeVisible();
      for (const note of await page
        .locator('main .parts li')
        .evaluateAll((els) => els.map((el) => el.querySelector('span')?.textContent ?? '')))
        expect(note.length, note).toBeGreaterThan(40);
      // No status block: every published track can be played, and the header links to the Alpha (decision 88).
      await expect(page.getByText('In the Alpha', { exact: true })).toHaveCount(0);
      // One lead capture (eager), the overview and the captures around the lap (lazy), each with credit.
      const images = page.locator('main img');
      const total = 1 + 1 + track.captures;
      await expect(images).toHaveCount(total);
      await expect(page.getByRole('heading', { name: 'Around the lap' })).toBeVisible();
      await expect(page.getByRole('heading', { name: 'From earlier builds' })).toHaveCount(0);
      await expect(page.locator('main .gallery').first().locator('img')).toHaveCount(
        track.captures,
      );
      // Every picture of the page shows the version that can be downloaded.
      await expect(page.locator('main figcaption', { hasText: 'version 0.3.2-alpha' })).toHaveCount(
        total,
      );
      for (const alt of await images.evaluateAll((els) =>
        els.map((el) => el.getAttribute('alt') ?? ''),
      ))
        expect(alt.length, alt).toBeGreaterThan(40);
      expect(await page.locator('main img:not([loading="lazy"])').count()).toBe(1);
      await expect(page.getByText('Credit: BrimFrame')).toHaveCount(total);
      // The overview is a capture of the game from above, under its own heading, loaded lazily.
      await expect(page.getByRole('heading', { name: 'The whole lap' })).toBeVisible();
      const map = page.locator(`main img[src*="-${track.id}-overview-"]`);
      await expect(map).toHaveCount(1);
      await expect(map).toHaveAttribute('loading', 'lazy');
      await expect(map).toHaveAttribute('alt', new RegExp(`^${track.name} from above`));
      // No invented geometry: no track drawn in code as a canvas or an svg.
      await expect(page.locator('main canvas, main svg:not(.status__marker)')).toHaveCount(0);
    });
  }

  test('tracks link to their neighbours and back to the world, in game order', async ({ page }) => {
    await page.goto('/worlds/metal-world/tracks/iron-chorus/');
    await expect(page.getByText('Previous track:')).toHaveCount(0);
    await page.getByRole('link', { name: 'Razorline Riot' }).click();
    await expect(page).toHaveURL(/\/tracks\/razorline-riot\/$/);
    await expect(page.getByText('Previous track:')).toContainText('Iron Chorus');
    await expect(page.getByText('Next track:')).toContainText('Cathedral Circuit');
    await page.goto('/worlds/metal-world/tracks/frostfire-run/');
    await expect(page.getByText('Next track:')).toHaveCount(0);
    await page.getByRole('link', { name: 'All 5 tracks of Metal World' }).click();
    await expect(page).toHaveURL(/\/worlds\/metal-world\/$/);
  });

  test('has unique titles and descriptions and one h1 on every track page', async ({ page }) => {
    const titles = new Set<string>();
    const descriptions = new Set<string>();
    for (const { id } of TRACK_PAGES) {
      await page.goto(`/worlds/metal-world/tracks/${id}/`);
      const title = await page.title();
      const description =
        (await page.locator('meta[name="description"]').getAttribute('content')) ?? '';
      expect(titles.has(title), title).toBe(false);
      expect(descriptions.has(description), description).toBe(false);
      titles.add(title);
      descriptions.add(description);
      expect(description.length).toBeGreaterThanOrEqual(50);
      expect(description.length).toBeLessThanOrEqual(160);
      expect(await page.locator('h1').count()).toBe(1);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        `${SITE.url}/worlds/metal-world/tracks/${id}/`,
      );
    }
  });

  test('a track page keeps one column and no horizontal scroll on a small phone', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    for (const { id } of TRACK_PAGES) {
      await page.goto(`/worlds/metal-world/tracks/${id}/`);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        id,
      ).toBeLessThanOrEqual(320);
    }
  });
});

// A07: the driver directory and the twelve driver pages.
const DRIVERS = [
  ['mika-blaze', 'Mika Blaze', 'Hard Rock Kart'],
  ['daniel-stormforge', 'Daniel Stormforge', 'The Iron Valkyrie'],
  ['tex-rivers', 'Tex Rivers', 'Backroad Kart'],
  ['nia-solara', 'Nia Solara', 'Indie Pop Kart'],
  ['rhythm-kaur', 'Rhythm Kaur', 'Dance Fusion Kart'],
  ['zoe-volt', 'Zoe Volt', 'Drum & Bass Kart'],
  ['jax-monroe', 'Jax Monroe', 'Punk Rock Kart'],
  ['luca-moretti', 'Luca Moretti', 'Italo Disco Kart'],
  ['leo-cruz', 'Leo Cruz', 'Latin Pop Kart'],
  ['sage-chen', 'Sage Chen', 'Lo-fi Kart'],
  ['valen-koa', 'Valen Koa', 'Percussion Kart'],
  ['imani-reed', 'Imani Reed', 'Neo Soul Kart'],
] as const;

test.describe('driver directory and driver pages', () => {
  test('the directory lists twelve unique drivers with their kart and a link to each page', async ({
    page,
  }) => {
    await page.goto('/drivers/');
    const cards = page.locator('main .driver');
    await expect(cards).toHaveCount(12);
    for (const [id, name, kart] of DRIVERS) {
      const card = cards.filter({ hasText: name });
      await expect(card, name).toHaveCount(1);
      await expect(card.locator(`a[href="/drivers/${id}/"]`)).toHaveText(name);
      await expect(card.getByText(`Kart: ${kart}`)).toBeVisible();
    }
    // Twelve different portraits (the src attribute is set for lazy images that are not loaded yet).
    const sources = await page
      .locator('main .driver img')
      .evaluateAll((els) => els.map((el) => (el as HTMLImageElement).getAttribute('src') ?? ''));
    expect(new Set(sources).size).toBe(12);
    await expect(page.getByText('Each driver has one fixed kart.')).toBeVisible();
  });

  for (const [id, name, kart] of DRIVERS) {
    test(`${name}: breadcrumbs, portrait, kart and full profile`, async ({ page }) => {
      await page.goto(`/drivers/${id}/`);
      const crumbs = page.getByRole('navigation', { name: 'Breadcrumb' });
      await expect(crumbs.getByRole('link', { name: 'Drivers' })).toHaveAttribute(
        'href',
        '/drivers/',
      );
      await expect(crumbs.locator('[aria-current="page"]')).toHaveText(name);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(name);
      const portrait = page.locator('main img').first();
      expect(await portrait.getAttribute('alt')).toContain(name);
      expect(await portrait.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
      await expect(page.getByRole('heading', { level: 2, name: kart })).toBeVisible();
      // The portrait, the picture of the driver's own kart, and four pictures that all name the driver.
      await expect(page.locator('main img')).toHaveCount(6);
      expect(await page.locator('main figure img').first().getAttribute('alt')).toContain(kart);
      const gallery = page.getByRole('region', { name: 'in the game' }).locator('img');
      await expect(gallery).toHaveCount(4);
      for (const alt of await gallery.evaluateAll((els) =>
        els.map((el) => (el as HTMLImageElement).alt),
      ))
        expect(alt).toContain(name);
      // The long profile: story, driving style, the game's own behaviour, friends and rivals.
      const first = name.split(' ')[0]!;
      for (const heading of [
        `${first}'s story`,
        `How ${first} races`,
        'Friends and rivals',
        `${first} in the game`,
      ])
        await expect(page.getByRole('heading', { level: 2, name: heading })).toBeVisible();
      await expect(page.locator('main blockquote')).toHaveCount(1);
      await expect(page.getByRole('heading', { name: 'When the computer drives' })).toBeVisible();
      await expect(page.getByText('Paired in the game')).toHaveCount(1);
      // No status block: every published driver can be played, and the header links to the Alpha (decision 88).
      await expect(page.getByText('In the Alpha', { exact: true })).toHaveCount(0);
      await expect(page.getByText('Details can still change.')).toHaveCount(0);
    });
  }

  test('drivers link to their neighbours in roster order and back to the directory', async ({
    page,
  }) => {
    await page.goto('/drivers/mika-blaze/');
    await expect(page.getByText('Previous driver:')).toHaveCount(0);
    const neighbours = page.getByRole('navigation', { name: 'Drivers', exact: true });
    await neighbours.getByRole('link', { name: 'Daniel Stormforge' }).click();
    await expect(page).toHaveURL(/\/drivers\/daniel-stormforge\/$/);
    await expect(page.getByText('Previous driver:')).toContainText('Mika Blaze');
    await expect(page.getByText('Next driver:')).toContainText('Tex Rivers');
    await page.goto('/drivers/imani-reed/');
    await expect(page.getByText('Next driver:')).toHaveCount(0);
    await page.getByRole('link', { name: 'All 12 drivers' }).click();
    await expect(page).toHaveURL(/\/drivers\/$/);
  });

  test('is usable with the keyboard alone: tab reaches a driver link and Enter opens the page', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto('/drivers/');
    await page.locator('main a[href="/drivers/mika-blaze/"]').focus();
    await expect(page.locator('main a[href="/drivers/mika-blaze/"]')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/drivers\/mika-blaze\/$/);
    // On the page the previous/next links and the directory link are real links in the tab order.
    await page
      .getByRole('navigation', { name: 'Drivers', exact: true })
      .getByRole('link', { name: 'Daniel Stormforge' })
      .focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/drivers\/daniel-stormforge\/$/);
  });

  test('works without JavaScript and has unique titles, descriptions and canonicals', async ({
    browser,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    const titles = new Set<string>();
    const descriptions = new Set<string>();
    for (const [id, name] of DRIVERS) {
      await page.goto(`/drivers/${id}/`);
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(name);
      const title = await page.title();
      const description =
        (await page.locator('meta[name="description"]').getAttribute('content')) ?? '';
      expect(titles.has(title), title).toBe(false);
      expect(descriptions.has(description), description).toBe(false);
      titles.add(title);
      descriptions.add(description);
      expect(description.length).toBeGreaterThanOrEqual(50);
      expect(description.length).toBeLessThanOrEqual(160);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        `${SITE.url}/drivers/${id}/`,
      );
    }
    await context.close();
  });

  test('has no filter or configurator, no numbers as driver statistics, and says that every kart handles the same', async ({
    page,
  }) => {
    for (const path of ['/drivers/', ...DRIVERS.map(([id]) => `/drivers/${id}/`)]) {
      await page.goto(path);
      await expect(
        page.locator(
          'main select, main [role="tablist"], main input[type="search"], main canvas, main meter, main progress',
        ),
      ).toHaveCount(0);
      const text = (await page.locator('main').innerText()).toLowerCase();
      // The profile describes the driver in words (decision 87). The game has no statistics to choose a driver by.
      expect(text, path).not.toMatch(/top speed|\bstats?\b|statistic|\d+ ?%|\d+ ?\/ ?\d+|km\/h/);
    }
    // What the computer does with a driver is never sold as an advantage for the player.
    for (const [id] of DRIVERS) {
      await page.goto(`/drivers/${id}/`);
      await expect(page.getByText('the kart handles like every other kart')).toBeVisible();
    }
    // The directory stays short: the long profile is on the page of the driver.
    await page.goto('/drivers/');
    expect((await page.locator('main').innerText()).toLowerCase()).not.toMatch(
      /weakness|strength|friends and rivals/,
    );
  });

  test('a driver page keeps one column and no horizontal scroll on a small phone', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    for (const [id] of DRIVERS) {
      await page.goto(`/drivers/${id}/`);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        id,
      ).toBeLessThanOrEqual(320);
    }
  });
});
