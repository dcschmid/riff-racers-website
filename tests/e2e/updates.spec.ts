import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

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
  test('shows the Alpha as in progress, Beta and the final demo as planned, none released, with no date and no sprint number', async ({
    page,
  }) => {
    await page.goto('/roadmap/');
    const steps = page.locator('main section[aria-labelledby^="feature-step"]');
    await expect(steps).toHaveCount(3);
    const expected = [
      ['Alpha', 'In progress, not released'],
      ['Beta', 'Planned, not released'],
      ['Final demo', 'Planned, not released'],
    ] as const;
    for (const [i, [title, state]] of expected.entries()) {
      const step = steps.nth(i);
      await expect(step.getByRole('heading', { level: 2, name: title })).toBeVisible();
      await expect(step.getByText(state)).toBeVisible();
      await expect(step.getByText('Release date: not confirmed.')).toBeVisible();
    }
    await expect(page.getByText('No release dates confirmed')).toBeVisible();
    // Nothing is shown as shipped: no "Released" label and no link to release notes.
    await expect(page.getByText('Released', { exact: true })).toHaveCount(0);
    await expect(page.locator('main a[href^="/changelog/#"]')).toHaveCount(0);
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
        'The devlog tells how the game is made.',
      ])
        await expect(kinds.getByText(text)).toBeVisible();
    }
  });
});

test.describe('changelog', () => {
  test('has no release notes while no release can be obtained, and says where to look instead', async ({
    page,
  }) => {
    await page.goto('/changelog/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Changelog');
    await expect(
      page.getByRole('heading', { level: 2, name: 'No release notes yet' }),
    ).toBeVisible();
    await expect(page.getByText('No release yet')).toBeVisible();
    await expect(
      page.getByText('The Alpha is not available yet. No release date is confirmed.'),
    ).toBeVisible();
    // No invented entry: no version heading, no article, no list of notes.
    await expect(page.getByRole('heading', { name: /^Version / })).toHaveCount(0);
    await expect(page.locator('main article, main h3')).toHaveCount(0);
    const main = page.locator('main');
    await expect(
      main.getByText(
        'the roadmap shows what is planned and the devlog tells how the game is made',
        { exact: false },
      ),
    ).toBeVisible();
    // No sprint plan dressed up as release notes.
    expect((await main.innerText()).toLowerCase()).not.toMatch(/sprint|package \d|work package/);
  });
});

test.describe('devlog', () => {
  test('lists the eleven posts newest first, each a link to the studio site and nothing of the article', async ({
    page,
  }) => {
    const external = watchRequests(page);
    await page.goto('/devlog/');
    const rows = page.locator('main .posts li');
    await expect(rows).toHaveCount(11);
    const dates = await rows
      .locator('time')
      .evaluateAll((els) => els.map((el) => el.getAttribute('datetime') ?? ''));
    expect([...dates].sort().reverse()).toEqual(dates);
    const links = rows.locator('a');
    for (const link of await links.all()) {
      await expect(link).toHaveAttribute('href', /^https:\/\/brimframe\.de\/devlog\/[a-z0-9-]+\/$/);
      await expect(link).toHaveAttribute('rel', /noopener/);
      await expect(link.locator('.visually-hidden')).toHaveText('(external site)');
    }
    // A row is a date and a title: no excerpt, no copied text.
    for (const text of await rows.allInnerTexts()) expect(text.length).toBeLessThan(160);
    await expect(page.getByRole('link', { name: /All posts of the studio/ })).toHaveAttribute(
      'href',
      'https://brimframe.de/devlog/',
    );
    // Listing the posts asks the studio's site for nothing.
    await page.waitForLoadState('networkidle');
    expect(external).toEqual([]);
    await expect(page.locator('iframe, video, embed')).toHaveCount(0);
  });

  test("says that the devlog is the studio's and is not release notes or a promise", async ({
    page,
  }) => {
    await page.goto('/devlog/');
    await expect(page.getByText('not release notes and not promises')).toBeVisible();
  });
});

test.describe('sitemap and footer', () => {
  test('the sitemap offers nothing while the site is pre-release', async ({ request }) => {
    const response = await request.get('/sitemap.xml');
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toMatch(/xml/);
    const xml = await response.text();
    expect(xml).toContain('<urlset');
    expect(xml).not.toContain('<url>');
    expect(xml).toContain('Pre-release');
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
