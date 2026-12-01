import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { SITE } from '../../src/config/site';
import { PUBLIC_PAGES } from './helpers';

// A10: the roadmap, the changelog and the devlog list, kept apart; plus the sitemap.

function watchRequests(page: Page) {
  const external: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (!['127.0.0.1', 'localhost'].includes(url.hostname) && url.protocol.startsWith('http'))
      external.push(request.url());
  });
  return external;
}

test.describe('roadmap', () => {
  test('shows the Alpha as released, Beta and the final demo as planned, with no future date and no sprint number', async ({
    page,
  }) => {
    await page.goto('/roadmap/');
    const steps = page.locator('main section[aria-labelledby^="feature-step"]');
    await expect(steps).toHaveCount(3);
    const expected = [
      ['Alpha', 'Released', 'Released on 30 November 2026.'],
      ['Beta', 'Planned, not released', 'Release date: not confirmed.'],
      ['Final demo', 'Planned, not released', 'Release date: not confirmed.'],
    ] as const;
    for (const [i, [title, state, date]] of expected.entries()) {
      const step = steps.nth(i);
      await expect(step.getByRole('heading', { level: 2, name: title })).toBeVisible();
      await expect(step.getByText(state, { exact: true })).toBeVisible();
      await expect(step.getByText(date)).toBeVisible();
    }
    await expect(page.getByText('No dates confirmed for the next steps')).toBeVisible();
    // Only the Alpha is shown as shipped, and its release notes are linked.
    await expect(page.getByText('Released', { exact: true })).toHaveCount(1);
    await expect(page.locator('main a[href^="/changelog/#"]')).toHaveCount(1);
    await expect(page.locator('main a[href="/changelog/#v0-1-0-alpha-1"]')).toBeVisible();
    // The hope of finishing soon is not a date, and the pages do not number sprints.
    for (const path of ['/roadmap/', '/', '/game/', '/download/', '/changelog/']) {
      await page.goto(path);
      const text = await page.locator('main').innerText();
      expect(text, path).not.toMatch(/sprint\s*\d|\d+(st|nd|rd|th)?\s+sprint/i);
      expect(text, path).not.toMatch(/next week|this week|soon/i);
    }
  });

  test('presents status as a word and a shape, with no fake percentage or progress bar', async ({
    page,
  }) => {
    await page.goto('/roadmap/');
    const labels = page.locator('main .status');
    await expect(labels).toHaveCount(4); // the dates note and three steps
    for (const text of await labels.allInnerTexts()) expect(text.trim().length).toBeGreaterThan(5);
    // Every label carries a shape marker next to its words, so colour is never the only signal.
    expect(await page.locator('main .status svg[aria-hidden="true"]').count()).toBe(4);
    await expect(
      page.locator('main progress, main meter, main [role="progressbar"], main [role="meter"]'),
    ).toHaveCount(0);
    expect(await page.locator('main').innerText()).not.toMatch(/\d\s?%|percent/i);
  });

  test('says which kind of update each page is and links the other two', async ({ page }) => {
    for (const [path, current] of [
      ['/roadmap/', 'Roadmap'],
      ['/changelog/', 'Changelog'],
      ['/devlog/', 'Devlog'],
    ] as const) {
      await page.goto(path);
      const kinds = page.getByRole('navigation', { name: 'Kinds of update' });
      await expect(kinds.locator('[aria-current="page"]')).toHaveText(current);
      await expect(kinds.getByRole('link')).toHaveCount(2);
      for (const text of [
        'The roadmap shows what is planned.',
        'The changelog lists what an official release contains.',
        'The devlog tells how the game is made, one post at a time.',
      ])
        await expect(kinds.getByText(text)).toBeVisible();
    }
  });
});

test.describe('changelog', () => {
  test('has the release notes of the Alpha, with its known issues, and no sprint plan', async ({
    page,
  }) => {
    await page.goto('/changelog/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Changelog');
    await expect(page.getByRole('heading', { level: 2, name: 'No release notes yet' })).toHaveCount(
      0,
    );
    const entry = page.locator('section[aria-labelledby="v0-1-0-alpha-1"]');
    await expect(entry).toBeVisible();
    await expect(
      page.getByRole('heading', { level: 2, name: 'Version 0.1.0-alpha.1' }),
    ).toBeVisible();
    await expect(page.getByText('30 November 2026')).toBeVisible();
    for (const title of ['Added', 'Changed', 'Fixed', 'Known issues'])
      await expect(entry.getByRole('heading', { level: 3, name: title })).toBeVisible();
    // Exactly one version is listed: the Alpha. Beta and the final demo have no notes.
    await expect(page.getByRole('heading', { name: /^Version / })).toHaveCount(1);
    const main = page.locator('main');
    // No sprint plan dressed up as release notes.
    expect((await main.innerText()).toLowerCase()).not.toMatch(/sprint|package \d|work package/);
  });
});

// These tests walk every public page, so they get more than the default 30 seconds on a busy machine.
test.describe.configure({ timeout: 120_000 });
const POSTS = PUBLIC_PAGES.filter((p) => p.routeId === 'devlog-post');
const VIDEO_HOSTS = /youtube|ytimg|googlevideo|google\.com|doubleclick/i;

test.describe('devlog list', () => {
  test('lists the twelve posts newest first, each with its image, a teaser and a page of its own here', async ({
    page,
  }) => {
    const external = watchRequests(page);
    await page.goto('/devlog/');
    const rows = page.locator('main .posts li');
    await expect(rows).toHaveCount(12);
    const dates = await rows
      .locator('time')
      .evaluateAll((els) => els.map((el) => el.getAttribute('datetime') ?? ''));
    expect([...dates].sort().reverse()).toEqual(dates);
    const hrefs = await rows
      .locator('a.title')
      .evaluateAll((els) => els.map((el) => el.getAttribute('href')));
    expect(new Set(hrefs).size).toBe(12);
    for (const href of hrefs) expect(href).toMatch(/^\/devlog\/riff-racers-[a-z0-9-]+\/$/);
    for (const row of await rows.all()) {
      await expect(row.locator('p')).not.toBeEmpty();
      await expect(row.locator('img')).toHaveAttribute('alt', '');
    }
    // The list is a page of this site: nothing is sent to another origin and no trailer is loaded.
    await page.waitForLoadState('networkidle');
    expect(external).toEqual([]);
    await expect(page.locator('iframe, video, embed')).toHaveCount(0);
    await expect(page.getByText('not release notes and not promises')).toBeVisible();
  });

  test('links no studio page: the posts live here', async ({ page }) => {
    await page.goto('/devlog/');
    await expect(page.locator('main a[href^="http"]')).toHaveCount(0);
  });
});

test.describe('devlog posts', () => {
  test('there is one page for each of the twelve posts, with its own title and description', async ({
    page,
  }) => {
    expect(POSTS).toHaveLength(12);
    const titles = new Set<string>();
    const descriptions = new Set<string>();
    for (const { path } of POSTS) {
      await page.goto(path);
      const h1 = page.getByRole('heading', { level: 1 });
      await expect(h1).toHaveCount(1);
      titles.add(await page.title());
      const description =
        (await page.locator('meta[name="description"]').getAttribute('content')) ?? '';
      expect(description.length, path).toBeGreaterThanOrEqual(50);
      expect(description.length, path).toBeLessThanOrEqual(160);
      descriptions.add(description);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        'href',
        new RegExp(`${path}$`),
      );
      // Headings below the title are level 2, in order; the page carries the dated note.
      expect(await page.locator('main h3, main h4').count(), path).toBe(0);
      await expect(page.locator('main time')).toHaveCount(1);
      await expect(
        page.getByText('This post shows the game on the day it was written.'),
      ).toBeVisible();
      const crumbs = page.getByRole('navigation', { name: /breadcrumb/i });
      await expect(crumbs.getByRole('link', { name: 'Devlog posts' })).toHaveAttribute(
        'href',
        '/devlog/',
      );
    }
    expect(titles.size).toBe(12);
    expect(descriptions.size).toBe(12);
  });

  test('every image has a description and a size, and loads', async ({ page }) => {
    for (const { path } of POSTS) {
      await page.goto(path);
      const images = page.locator('main article img');
      expect(await images.count(), path).toBeGreaterThan(0);
      // Lazy images load when they come near the viewport: bring each one into view and wait for it.
      for (const img of await images.all()) {
        await img.scrollIntoViewIfNeeded();
        await expect
          .poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0), {
            timeout: 10_000,
          })
          .toBe(true);
      }
      const broken = await images.evaluateAll((els) =>
        els.flatMap((el) => {
          const img = el as HTMLImageElement;
          return img.getAttribute('alt')?.trim() &&
            img.getAttribute('width') &&
            img.getAttribute('height')
            ? []
            : [img.getAttribute('src') ?? '?'];
        }),
      );
      expect(broken, path).toEqual([]);
    }
  });

  test('has no horizontal scroll at 320 px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    for (const { path } of POSTS) {
      await page.goto(path);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
        path,
      ).toBe(true);
    }
  });

  test('links to the neighbours in time and back to the list', async ({ page }) => {
    const paths = POSTS.map((p) => p.path);
    await page.goto('/devlog/');
    const order = await page
      .locator('main .posts a.title')
      .evaluateAll((els) => els.map((el) => el.getAttribute('href') ?? ''));
    expect(new Set(order)).toEqual(new Set(paths));
    const middle = order[5] as string;
    await page.goto(middle);
    const nav = page.getByRole('navigation', { name: 'More devlog posts' });
    await expect(nav.getByRole('link', { name: /Back to the devlog/ })).toHaveAttribute(
      'href',
      '/devlog/',
    );
    const links = await nav
      .locator('li:not(:last-child) a')
      .evaluateAll((els) => els.map((el) => el.getAttribute('href')));
    expect(links).toEqual([order[4], order[6]]);
    await page.goto(order[0] as string);
    await expect(nav.getByText('Newer post')).toHaveCount(0);
    await page.goto(order[11] as string);
    await expect(nav.getByText('Older post')).toHaveCount(0);
  });

  test('follows links inside the text to the posts and the game page that exist here', async ({
    page,
  }) => {
    await page.goto('/devlog/riff-racers-the-grid-fights-back/');
    const inText = page.locator('main article .post-body :is(p, li) a');
    for (const href of await inText.evaluateAll((els) =>
      els.map((el) => el.getAttribute('href') ?? ''),
    )) {
      expect(href).toMatch(/^\/(devlog\/riff-racers-[a-z0-9-]+\/|game\/(#[a-z-]+)?)$/);
      const response = await page.request.get(href.split('#')[0] as string);
      expect(response.status(), href).toBe(200);
    }
  });

  test('keeps the quotes and the signature of the older posts', async ({ page }) => {
    // The signature is a single line ("— Daniel"); the studio line under it was removed on purpose.
    await page.goto('/devlog/riff-racers-under-the-hood/');
    await expect(page.locator('main blockquote')).toHaveCount(2);
    await page.goto('/devlog/riff-racers-into-the-cathedral/');
    const signature = page.locator('main .post-body p', { hasText: '— Daniel' });
    await expect(signature).toHaveCount(1);
    await expect(signature.locator('br')).toHaveCount(0);
  });
});

test.describe('trailers ask first', () => {
  const withTrailer = POSTS.filter((p) =>
    [
      'frostfire-run',
      'into-the-cathedral',
      'iron-chorus-reworked',
      'razorline-riot',
      'the-grid-fights-back',
      'the-interface-joins-the-race',
      'thunderforge',
      'when-the-weather-changes-the-race',
    ].some((s) => p.path.endsWith(`riff-racers-${s}/`)),
  );

  test('nothing is requested from a video host before a click, and a plain link is always there', async ({
    page,
  }) => {
    expect(withTrailer).toHaveLength(8);
    const requests: string[] = [];
    page.on('request', (r) => {
      if (VIDEO_HOSTS.test(new URL(r.url()).hostname)) requests.push(r.url());
    });
    for (const { path } of withTrailer) {
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      const video = page.locator('[data-video-facade]');
      await expect(video).toHaveCount(1);
      await expect(video.locator('iframe')).toHaveCount(0);
      await expect(video.getByRole('button', { name: /^Play video: / })).toBeVisible();
      const link = video.getByRole('link', { name: /Watch on YouTube/ });
      await expect(link).toHaveAttribute(
        'href',
        /^https:\/\/www\.youtube\.com\/watch\?v=[A-Za-z0-9_-]{11}$/,
      );
      await expect(link).toHaveAttribute('rel', /noopener/);
      await expect(
        video.getByText(/loads from YouTube \(youtube-nocookie\.com\) only after you press play/),
      ).toBeVisible();
      await expect(video.locator('img')).toHaveAttribute('alt', /.{10,}/);
    }
    expect(requests).toEqual([]);
  });

  test('a click loads the privacy-friendly player and nothing else, and moves focus into it', async ({
    page,
  }) => {
    const requests: string[] = [];
    await page.route(VIDEO_HOSTS, (route) => {
      requests.push(route.request().url());
      return route.abort();
    });
    await page.goto('/devlog/riff-racers-thunderforge/');
    const video = page.locator('[data-video-facade]');
    await video.getByRole('button', { name: /^Play video: / }).click();
    const player = video.locator('iframe');
    await expect(player).toHaveCount(1);
    await expect(player).toHaveAttribute(
      'src',
      /^https:\/\/www\.youtube-nocookie\.com\/embed\/_cMQi0Td_SU\?autoplay=1$/,
    );
    await expect(player).toHaveAttribute('title', /Thunderforge/);
    await expect(player).toHaveAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    await expect(video.getByRole('button')).toHaveCount(0);
    await expect.poll(() => requests.length).toBeGreaterThan(0);
    for (const url of requests) expect(new URL(url).hostname).toBe('www.youtube-nocookie.com');
  });

  test('without JavaScript the poster stays, the button is hidden and the link works', async ({
    browser,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/devlog/riff-racers-thunderforge/');
    const video = page.locator('[data-video-facade]');
    await expect(video.getByRole('button')).toHaveCount(0);
    await expect(video.getByRole('link', { name: /Watch on YouTube/ })).toBeVisible();
    await expect(video.locator('img')).toBeVisible();
    await context.close();
  });
});

test.describe('sitemap and footer', () => {
  test('the sitemap lists exactly the public pages once the site is open, and nothing before', async ({
    request,
  }) => {
    const response = await request.get('/sitemap.xml');
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toMatch(/xml/);
    const xml = await response.text();
    expect(xml).toContain('<urlset');
    const listed = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).sort();
    if (SITE.indexable) {
      expect(listed).toEqual(PUBLIC_PAGES.map((p) => `${SITE.url}${p.path}`).sort());
      expect(listed.some((url) => url?.includes('styleguide') || url?.includes('404'))).toBe(false);
    } else {
      expect(listed).toEqual([]);
      expect(xml).toContain('Pre-release');
    }
  });

  test('every page links the roadmap, the changelog and the devlog from the footer', async ({
    page,
  }) => {
    for (const path of ['/', '/game/', '/media/']) {
      await page.goto(path);
      const footer = page.locator('footer');
      await expect(footer.getByRole('link', { name: 'Changelog' })).toHaveAttribute(
        'href',
        '/changelog/',
      );
      await expect(footer.locator('a[href="/devlog/"]')).toHaveText('Devlog posts');
      await expect(footer.getByRole('link', { name: 'Roadmap' })).toHaveAttribute(
        'href',
        '/roadmap/',
      );
    }
  });
});
