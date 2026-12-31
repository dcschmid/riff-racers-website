import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { SITE } from '../../src/config/site';
import { PUBLIC_PAGES } from './helpers';

const SITE_ITCH = 'https://brimframe.itch.io/riffcharged-racing';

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

const PHASES = [
  ['alpha', 'Phase 01', 'Alpha', 'Sprints 01–04', 'Public Alpha', '0.1.0-alpha.1', 'Released'],
  [
    'road-to-beta',
    'Phase 02',
    'Road to Beta',
    'Sprints 05–08',
    'Public Beta',
    '0.5.0-beta.1',
    'In Development',
  ],
  [
    'road-to-final-demo',
    'Phase 03',
    'Road to Final Demo',
    'Sprints 09–19',
    'Final Demo',
    '0.16.0',
    'Planned',
  ],
  [
    'road-to-full-release',
    'Phase 04',
    'Road to Full Release',
    'Sprints 20–30',
    'Full Game 1.0',
    '1.0.0',
    'Planned',
  ],
  [
    'beyond-the-base-game',
    'Phase 05',
    'Beyond the Base Game',
    'Sprints 31–35',
    'Ten Music Worlds',
    '1.5.0',
    'Planned',
  ],
] as const;

test.describe('roadmap', () => {
  test('separates the latest release from the next planned one, with no invented date', async ({
    page,
  }) => {
    await page.goto('/roadmap/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Roadmap');
    await expect(page.getByText('From the first lap to a whole racing universe.')).toBeVisible();
    await expect(
      page.getByText(
        'All upcoming releases, features and target versions are subject to change. Future release dates have not been announced.',
      ),
    ).toBeVisible();

    const latest = page.locator('section[aria-labelledby="overview-latest"]');
    await expect(latest.getByRole('heading', { level: 3 })).toHaveText(
      'Ultimate Track Design & Pitlane Engineering',
    );
    await expect(latest.getByText('0.3.2-alpha', { exact: true })).toBeVisible();
    await expect(latest.getByText('31 December 2026')).toBeVisible();
    await expect(latest.getByText('Windows, Linux and macOS')).toBeVisible();
    await expect(latest.getByRole('link', { name: 'Download on itch.io' })).toHaveAttribute(
      'href',
      SITE_ITCH,
    );
    await expect(
      latest.getByRole('link', { name: 'Release notes for version 0.3.2-alpha' }),
    ).toHaveAttribute('href', '/changelog/#v0-3-2-alpha');

    const next = page.locator('section[aria-labelledby="overview-next"]');
    await expect(next.getByText('Next release · Sprint 07')).toBeVisible();
    await expect(next.getByRole('heading', { level: 3 })).toHaveText(
      'Character Reactions & Rivalries',
    );
    await expect(next.getByText('0.4.0-alpha.1', { exact: true })).toBeVisible();
    await expect(next.getByText('Planned', { exact: true })).toBeVisible();
    await expect(next.getByText('Not announced', { exact: true })).toBeVisible();
    // The next release offers no download and no date.
    await expect(next.locator('a[href^="http"]')).toHaveCount(0);
    const text = await page.locator('main').innerText();
    // The only dates in view are the real release dates of the shipped builds of the open phase.
    expect(text.replace(/\b(6|30|31) December 2026\b/g, '')).not.toMatch(/\b(19|20)\d{2}\b/);
    expect(text).not.toMatch(/next week|this week|\bsoon\b|coming soon/i);
  });

  test('shows the planned scope as a plan: 35 sprints, 10 worlds, 50 tracks, 200 layouts, 12 drivers, 5 DLC', async ({
    page,
  }) => {
    await page.goto('/roadmap/');
    const scope = page.locator('section[aria-labelledby="long-term-plan"]');
    await expect(scope.getByText('Planned scope')).toBeVisible();
    await expect(
      scope.getByText('They are plans, not content in the current build.'),
    ).toBeVisible();
    const figures = await scope
      .locator('.scope__figures > div')
      .evaluateAll((els) =>
        els.map((el) => [
          el.querySelector('dt')!.textContent!.trim(),
          el.querySelector('dd')!.textContent!.trim(),
        ]),
      );
    expect(figures).toEqual([
      ['development sprints', '35'],
      ['music worlds', '10'],
      ['original racing tracks', '50'],
      ['track layouts', '200'],
      ['unique drivers and karts', '12'],
      ['DLC expansions', '5'],
    ]);
    const table = scope.getByRole('table', { name: /Base game and DLC expansions/ });
    for (const [label, base, dlc, total] of [
      ['Music worlds', '5', '5', '10'],
      ['Original racing tracks', '25', '25', '50'],
      ['Track layouts', '100', '100', '200'],
    ])
      await expect(
        table.getByRole('row', { name: `${label} ${base} ${dlc} ${total}` }),
      ).toBeVisible();
    await expect(scope.getByText('Original, Reverse, Alternative and Mirror')).toBeVisible();
  });

  test('lists five phases and all 35 sprints in the HTML, with only Phase 02 open', async ({
    page,
  }) => {
    await page.goto('/roadmap/');
    const phases = page.locator('section.phase');
    await expect(phases).toHaveCount(5);
    for (const [i, [id, number, title, sprints, milestone, version, status]] of PHASES.entries()) {
      const phase = phases.nth(i);
      await expect(phase).toHaveAttribute('id', id);
      await expect(phase.getByRole('heading', { level: 3 })).toHaveText(title);
      await expect(phase.locator('.phase__number')).toContainText(number);
      await expect(phase.locator('.phase__number')).toContainText(sprints);
      const facts = phase.locator('.phase__facts');
      await expect(facts).toContainText(milestone);
      await expect(facts).toContainText(version);
      await expect(facts.getByText(status, { exact: true })).toBeVisible();
      // Only the phase of the current sprint is open on arrival.
      const details = phase.locator('details[data-roadmap-phase]');
      expect(await details.evaluate((d: HTMLDetailsElement) => d.open)).toBe(id === 'road-to-beta');
    }
    // Every sprint is in the page, open or not: 1 Alpha entry for sprints 1-4 and one entry each for 5-35.
    const sprints = page.locator('article.sprint');
    await expect(sprints).toHaveCount(32);
    const ids = await sprints.evaluateAll((els) => els.map((el) => el.id));
    expect(ids).toEqual([
      'sprints-01-04',
      ...Array.from({ length: 31 }, (_, i) => `sprint-${String(i + 5).padStart(2, '0')}`),
    ]);
    const statuses = await sprints.evaluateAll((els) =>
      els.map((el) => el.getAttribute('data-status')),
    );
    expect(statuses.filter((s) => s === 'released')).toHaveLength(3);
    expect(statuses.filter((s) => s === 'in-development')).toHaveLength(0);
    expect(statuses.filter((s) => s === 'planned')).toHaveLength(29);
    expect(statuses.filter((s) => s === 'todo')).toHaveLength(0);
    // Sprint 07 is the current focus, said in words, and the Alpha links its notes and its post.
    const sprint7 = page.locator('#sprint-07');
    await expect(sprint7).toHaveAttribute('data-current', '');
    await expect(sprint7.getByText('Current focus')).toBeVisible();
    await expect(sprint7.getByText('Target version 0.4.0-alpha.1')).toBeVisible();
    // Sprints 05 and 06 shipped, and each links its release notes.
    await expect(page.locator('#sprint-06 a[href="/changelog/#v0-3-0-alpha-1"]')).toHaveCount(1);
    await expect(page.locator('#sprint-05 a[href="/changelog/#v0-2-0-alpha-1"]')).toHaveCount(1);
    await expect(page.locator('article[data-current]')).toHaveCount(1);
    const alpha = page.locator('#sprints-01-04');
    await expect(alpha.locator('a[href="/changelog/#v0-1-0-alpha-1"]')).toHaveCount(1);
    await expect(alpha.locator('a[href="/devlog/riff-racers-first-public-alpha/"]')).toHaveCount(1);
    // The earlier Alphas are archived, so the download sits with the latest release, the build itch.io serves now.
    await expect(alpha.locator(`a[href="${SITE_ITCH}"]`)).toHaveCount(0);
    await expect(page.locator(`#sprint-05 a[href="${SITE_ITCH}"]`)).toHaveCount(0);
    await expect(page.locator(`#sprint-06 a[href="${SITE_ITCH}"]`)).toHaveCount(0);
    await expect(
      page.locator(`section[aria-labelledby="overview-latest"] a[href="${SITE_ITCH}"]`),
    ).toHaveCount(1);
    await expect(alpha.locator('a[href="/worlds/metal-world/"]')).toHaveCount(1);
    // Downloads and release notes exist only where a release exists.
    const unreleased = 'article.sprint:not(#sprints-01-04):not(#sprint-05):not(#sprint-06)';
    await expect(page.locator(`${unreleased} a[href^="http"]`)).toHaveCount(0);
    await expect(page.locator(`${unreleased} a[href^="/changelog/"]`)).toHaveCount(0);
    // The milestones and the DLC expansions are named.
    await expect(page.locator('#sprint-08')).toContainText('Milestone: Public Beta');
    await expect(page.locator('#sprint-19')).toContainText('Milestone: Final Demo');
    await expect(page.locator('#sprint-30')).toContainText('Milestone: Full Game 1.0');
    await expect(page.locator('#sprint-30')).toContainText('proposed full-release target');
    for (const [n, dlc] of [
      [31, 'I'],
      [32, 'II'],
      [33, 'III'],
      [34, 'IV'],
      [35, 'V'],
    ] as const)
      await expect(page.locator(`#sprint-${n} .sprint__tag`, { hasText: /^DLC / })).toHaveText(
        `DLC ${dlc}`,
      );
  });

  test('opens and closes phases by keyboard, all at once, and when a link points into one', async ({
    page,
  }) => {
    await page.goto('/roadmap/');
    const open = () =>
      page
        .locator('details[data-roadmap-phase]')
        .evaluateAll((els) => els.map((d) => (d as HTMLDetailsElement).open));
    const expand = page.getByRole('button', { name: 'Expand all phases' });
    const collapse = page.getByRole('button', { name: 'Collapse all phases' });
    await expect(expand).toBeVisible();
    await expand.click();
    expect(await open()).toEqual([true, true, true, true, true]);
    await expect(page.getByRole('status')).toHaveText('All phases expanded.');
    await collapse.click();
    expect(await open()).toEqual([false, false, false, false, false]);
    // A single phase, by keyboard: the summary is a native disclosure button.
    const toggle = page.locator('#road-to-final-demo details[data-roadmap-phase] > summary');
    // The words that are shown say what the control will do (the hidden word is display: none, so not in the name).
    await expect
      .poll(async () => (await toggle.innerText()).replace(/\s+/g, ' '))
      .toMatch(/^Show 11 sprint releases of Phase 03$/);
    await toggle.focus();
    await page.keyboard.press('Enter');
    expect((await open())[2]).toBe(true);
    await expect
      .poll(async () => (await toggle.innerText()).replace(/\s+/g, ' '))
      .toMatch(/^Hide 11 sprint releases of Phase 03$/);
    await page.keyboard.press('Space');
    expect((await open())[2]).toBe(false);
    // A shared link to a sprint in a closed phase opens that phase.
    await page.goto('/roadmap/#sprint-27');
    expect((await open())[3]).toBe(true);
    await expect(page.locator('#sprint-27')).toBeInViewport();
  });

  test('shows every overview, with the planned highlights and the music world behind disclosures', async ({
    page,
  }) => {
    await page.goto('/roadmap/');
    // The next-release card says in a few sentences what Sprint 07 is for.
    await expect(page.locator('.overview__card--next')).toContainText(
      'The twelve drivers already remember who bumped whom.',
    );
    // One highlights disclosure per planned sprint, one world disclosure per music world (Metal World plus nine).
    const more = page.locator('article.sprint details.sprint__more');
    const features = more.filter({
      has: page.locator('summary', { hasText: 'Explore planned features' }),
    });
    const worlds = more.filter({
      has: page.locator('summary', { hasText: 'Explore the music world' }),
    });
    await expect(features).toHaveCount(31);
    await expect(worlds).toHaveCount(10);
    // Only the current sprint's highlights are open on arrival; its overview is always visible.
    const openOnes = await more.evaluateAll((els) =>
      els.filter((d) => (d as HTMLDetailsElement).open).map((d) => d.closest('article')!.id),
    );
    expect(openOnes).toEqual(['sprint-07']);
    await expect(page.locator('#sprint-06')).toContainText('Twelve pit bays per track');
    await expect(page.locator('#sprint-05 > p').first()).toBeVisible();
    // A disclosure is a native button with a name that says which sprint it belongs to, and it opens by keyboard.
    const toggle = page.locator('#sprint-05 summary', { hasText: 'Explore planned features' });
    await expect(toggle).toHaveText(/Explore planned features of Sprint 05/);
    await toggle.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#sprint-05')).toContainText('What changes for you:');
    await expect(page.locator('#sprint-05')).toContainText('Towards Public Beta:');
    // A shipped sprint keeps its plan and says that its release notes tell what actually shipped.
    await expect(page.locator('#sprint-05')).toContainText('The original plan for this release.');
    // Sprints 05 and 06 come from their own design briefs; later sprints say they are an early plan.
    await expect(page.locator('#sprint-06')).not.toContainText('Early plan');
    await expect(page.locator('#sprint-07').getByText(/^Early plan:/)).toBeVisible();
    // A new world names no tracks yet; Metal World lists and links its five.
    await page.getByRole('button', { name: 'Expand all phases' }).click();
    const world2 = page.locator('#sprint-22 summary', { hasText: 'Explore the music world' });
    await world2.click();
    await expect(page.locator('#sprint-22')).toContainText(
      'Track names have not been announced yet.',
    );
    await page.locator('#sprints-01-04 summary', { hasText: 'Explore the music world' }).click();
    await expect(
      page.locator('#sprints-01-04 .sprint__panel a[href^="/worlds/metal-world/tracks/"]'),
    ).toHaveCount(5);
  });

  test('works without JavaScript: no dead controls, Phase 02 open, every sprint in the HTML', async ({
    browser,
  }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto('/roadmap/');
    await expect(page.getByRole('button', { name: /all phases/ })).toHaveCount(0);
    await expect(page.locator('#road-to-beta details[data-roadmap-phase]')).toHaveAttribute(
      'open',
      '',
    );
    await expect(page.locator('#sprint-05')).toBeVisible();
    // The highlights of Sprint 07 are open, and every other disclosure still opens natively.
    await expect(
      page.getByText('Driver reactions to overtakes, contact and close calls'),
    ).toBeVisible();
    await page.locator('#sprint-05 summary').click();
    await expect(
      page.getByText('Pit advice that says when to stop, why, and on which tyres'),
    ).toBeVisible();
    await expect(page.locator('article.sprint')).toHaveCount(32);
    await context.close();
  });

  test('presents status as a word and a shape, with no fake percentage or progress bar', async ({
    page,
  }) => {
    await page.goto('/roadmap/');
    const labels = page.locator('main .release-status');
    // 2 in the overview, 5 phases, 32 sprints.
    await expect(labels).toHaveCount(39);
    // Read from the HTML, so the labels inside closed phases count too.
    for (const text of await labels.allTextContents())
      expect(text.trim().length).toBeGreaterThan(5);
    // Every label carries a shape marker next to its words, so colour is never the only signal.
    const markers = page.locator(
      'main .release-status .release-status__marker[aria-hidden="true"]',
    );
    await expect(markers).toHaveCount(39);
    // Each status has its own shape, drawn as a mask: the marker is visible and not an empty box.
    for (const marker of (await markers.all()).slice(0, 8)) {
      const style = await marker.evaluate((el) => {
        const cs = getComputedStyle(el);
        return { mask: cs.maskImage, w: el.getBoundingClientRect().width };
      });
      expect(style.mask).toMatch(/^url\(/);
      expect(style.w).toBeGreaterThan(8);
    }
    await expect(
      page.locator('main progress, main meter, main [role="progressbar"], main [role="meter"]'),
    ).toHaveCount(0);
    expect(await page.locator('main').innerText()).not.toMatch(/\d\s?%|percent/i);
  });

  test('fits a 320 px screen without sideways scrolling, long titles included', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto('/roadmap/');
    await page.getByRole('button', { name: 'Expand all phases' }).click();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    const title = page.locator('#sprint-15 h4');
    const box = await title.boundingBox();
    expect(box!.x + box!.width).toBeLessThanOrEqual(320);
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
  test('has the release notes of all three Alpha builds, with their known issues, and no sprint plan', async ({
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
    // The five Alpha builds that shipped are listed, newest first. Beta and the final demo have no notes.
    await expect(page.getByRole('heading', { name: /^Version / })).toHaveText([
      'Version 0.3.2-alpha',
      'Version 0.3.1-alpha.1',
      'Version 0.3.0-alpha.1',
      'Version 0.2.0-alpha.1',
      'Version 0.1.0-alpha.1',
    ]);
    // No sprint plan dressed up as release notes; the plan is one link away, on the roadmap.
    expect((await entry.locator('ul').allInnerTexts()).join(' ').toLowerCase()).not.toMatch(
      /sprint|package \d|work package/,
    );
    await expect(entry.getByRole('link', { name: 'Sprints 01–04, Public Alpha' })).toHaveAttribute(
      'href',
      '/roadmap/#sprints-01-04',
    );
  });
});

// These tests walk every public page, so they get more than the default 30 seconds on a busy machine.
test.describe.configure({ timeout: 120_000 });
const POSTS = PUBLIC_PAGES.filter((p) => p.routeId === 'devlog-post');
const VIDEO_HOSTS = /youtube|ytimg|googlevideo|google\.com|doubleclick/i;

test.describe('devlog list', () => {
  test('lists the sixteen posts newest first, each with its image, a teaser and a page of its own here', async ({
    page,
  }) => {
    const external = watchRequests(page);
    await page.goto('/devlog/');
    const rows = page.locator('main .posts li');
    await expect(rows).toHaveCount(16);
    const dates = await rows
      .locator('time')
      .evaluateAll((els) => els.map((el) => el.getAttribute('datetime') ?? ''));
    expect([...dates].sort().reverse()).toEqual(dates);
    const hrefs = await rows
      .locator('a.title')
      .evaluateAll((els) => els.map((el) => el.getAttribute('href')));
    expect(new Set(hrefs).size).toBe(16);
    expect(hrefs[0]).toBe('/devlog/meet-the-drivers/');
    for (const href of hrefs)
      expect(href).toMatch(/^\/devlog\/(riff-racers|reforging|meet)-[a-z0-9-]+\/$/);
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
  test('there is one page for each of the sixteen posts, with its own title and description', async ({
    page,
  }) => {
    expect(POSTS).toHaveLength(16);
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
      await expect(crumbs.getByRole('link', { name: 'Devlog', exact: true })).toHaveAttribute(
        'href',
        '/devlog/',
      );
    }
    expect(titles.size).toBe(POSTS.length);
    expect(descriptions.size).toBe(POSTS.length);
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
    await page.goto(order.at(-1) as string);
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

  test('the Metal World page leads with the video, and nothing is loaded from YouTube before a click', async ({
    page,
  }) => {
    const requests: string[] = [];
    await page.route(VIDEO_HOSTS, (route) => {
      requests.push(route.request().url());
      return route.abort();
    });
    for (const path of ['/worlds/metal-world/', '/devlog/reforging-metal-world/']) {
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      const video = page.locator('[data-video-facade]');
      await expect(video).toHaveCount(1);
      await expect(video).toContainText('5 Full Laps on All 5 Metal World Tracks');
      expect(requests, path).toEqual([]);
    }
    await page.goto('/worlds/metal-world/');
    await expect(page.locator('main .lead-video img')).toHaveAttribute('fetchpriority', 'high');
    await page.getByRole('button', { name: /^Play video: / }).click();
    await expect(page.locator('.lead-video iframe')).toHaveAttribute(
      'src',
      'https://www.youtube-nocookie.com/embed/ayrF6YsC6Fg?autoplay=1',
    );
  });

  test('the driver page leads with the driver trailer, and nothing is loaded from YouTube before a click', async ({
    page,
  }) => {
    const requests: string[] = [];
    await page.route(VIDEO_HOSTS, (route) => {
      requests.push(route.request().url());
      return route.abort();
    });
    for (const path of ['/devlog/meet-the-drivers/', '/drivers/']) {
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      const video = page.locator('[data-video-facade]');
      await expect(video).toHaveCount(1);
      await expect(video).toContainText('Official Driver Reveal Trailer');
      await expect(video.getByRole('link', { name: /Watch on YouTube/ })).toHaveAttribute(
        'href',
        'https://www.youtube.com/watch?v=QO1eRpcDmX0',
      );
      expect(requests, path).toEqual([]);
    }
    // The trailer stands above the twelve cards.
    const poster = await page.locator('.lead-video img').boundingBox();
    const card = await page.locator('main .driver').first().boundingBox();
    expect(poster!.y).toBeLessThan(card!.y);
    await page.getByRole('button', { name: /^Play video: / }).click();
    await expect(page.locator('.lead-video iframe')).toHaveAttribute(
      'src',
      'https://www.youtube-nocookie.com/embed/QO1eRpcDmX0?autoplay=1',
    );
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
      await expect(footer.locator('a[href="/devlog/"]')).toHaveText('Devlog');
      await expect(footer.getByRole('link', { name: 'Roadmap' })).toHaveAttribute(
        'href',
        '/roadmap/',
      );
    }
  });
});
