import { expect, test } from '@playwright/test';
import type { BrowserContext, Page } from '@playwright/test';
import { SITE } from '../../src/config/site';
import { PUBLIC_PAGES, VIEWPORTS, expectRobotsMeta } from './helpers';

// Third-party requests and the Content Security Policy, on every public page. The site is first-party only: no
// tracker, no font or script host, no embed before a click. The policy is what makes that enforceable in the
// browser, so a violation here is a defect, not a warning.
// These tests walk every public page, so they get more than the default 30 seconds on a busy machine.
test.describe.configure({ timeout: 120_000 });
const PAGES = PUBLIC_PAGES.map((p) => p.path);

/** Record every Content Security Policy violation the page reports. */
async function recordViolations(context: BrowserContext) {
  await context.addInitScript(() => {
    (window as unknown as { __violations: string[] }).__violations = [];
    document.addEventListener('securitypolicyviolation', (event) =>
      (window as unknown as { __violations: string[] }).__violations.push(
        `${event.violatedDirective}: ${event.blockedURI}`,
      ),
    );
  });
}
const violationsOf = (page: Page) =>
  page.evaluate(() => (window as unknown as { __violations: string[] }).__violations);

function watchOrigins(page: Page) {
  const outside: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.protocol.startsWith('http') && url.hostname !== '127.0.0.1')
      outside.push(request.url());
  });
  return outside;
}

test('every public page loads from this site only and breaks no part of its own policy', async ({
  browser,
}) => {
  const context = await browser.newContext({ viewport: VIEWPORTS.desktop });
  await recordViolations(context);
  const page = await context.newPage();
  const outside = watchOrigins(page);
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  for (const path of PAGES) {
    await page.goto(path);
    await page.waitForLoadState('networkidle');
    expect(await violationsOf(page), `${path} violates its Content Security Policy`).toEqual([]);
  }
  expect(outside, 'requests to another origin').toEqual([]);
  expect(errors, 'console errors').toEqual([]);
  await context.close();
});

test('every page carries one policy that names its own scripts and no unsafe source', async ({
  page,
}) => {
  for (const path of PAGES) {
    await page.goto(path);
    const policies = await page
      .locator('meta[http-equiv="content-security-policy"]')
      .evaluateAll((els) => els.map((el) => el.getAttribute('content') ?? ''));
    expect(policies, path).toHaveLength(1);
    const [policy = ''] = policies;
    expect(policy, path).toContain("default-src 'self'");
    expect(policy, path).not.toMatch(/unsafe-eval|unsafe-inline/);
  }
});

test('the interactive parts work under the policy: menu, image viewer, trailer', async ({
  browser,
}) => {
  const context = await browser.newContext({ viewport: VIEWPORTS.mobile });
  await recordViolations(context);
  // The trailer request is answered with nothing, so the test never reaches YouTube; the policy decides first.
  const youtube: string[] = [];
  await context.route(/youtube/, (route) => {
    youtube.push(route.request().url());
    return route.abort();
  });
  const page = await context.newPage();

  await page.goto('/');
  await page.getByRole('button', { name: 'Menu' }).click();
  await expect(page.locator('#site-menu')).toBeVisible();

  await page.goto('/media/');
  await page.locator('a[data-lightbox]').first().click();
  await expect(page.locator('dialog[open]')).toBeVisible();
  await page.keyboard.press('Escape');

  await page.goto('/devlog/riff-racers-thunderforge/');
  await page.getByRole('button', { name: /^Play video: / }).click();
  await expect(page.locator('[data-video-facade] iframe')).toHaveCount(1);
  await expect.poll(() => youtube.length).toBeGreaterThan(0);
  // The policy let exactly that one frame through: no violation was reported.
  expect(await violationsOf(page)).toEqual([]);
  await context.close();
});

test('a policy blocks what it should: an injected script and a foreign frame do not run', async ({
  page,
}) => {
  await page.goto('/devlog/riff-racers-thunderforge/');
  const result = await page.evaluate(
    () =>
      new Promise<string[]>((resolve) => {
        const blocked: string[] = [];
        document.addEventListener('securitypolicyviolation', (event) =>
          blocked.push(event.violatedDirective),
        );
        const script = document.createElement('script');
        script.textContent = 'window.__ran = true';
        document.head.append(script);
        const frame = document.createElement('iframe');
        frame.src = 'https://example.com/';
        document.body.append(frame);
        setTimeout(() => resolve([...blocked, String((window as { __ran?: boolean }).__ran)]), 400);
      }),
  );
  expect(result.some((d) => d.startsWith('script-src'))).toBe(true);
  expect(result.some((d) => d.startsWith('frame-src') || d.startsWith('default-src'))).toBe(true);
  expect(result).toContain('undefined');
});

test('robots.txt blocks nothing, and the pages agree with the site setting about indexing', async ({
  page,
  request,
}) => {
  const robots = await request.get('/robots.txt');
  expect(robots.status()).toBe(200);
  expect(robots.headers()['content-type']).toMatch(/text\/plain/);
  const text = await robots.text();
  expect(text).toContain('User-agent: *');
  expect(text).not.toMatch(/Disallow:\s*\//);
  // The sitemap is announced exactly when the site is open; the pages carry noindex exactly when it is not.
  expect(/^Sitemap: /m.test(text)).toBe(SITE.indexable);
  for (const path of ['/', '/devlog/riff-racers-thunderforge/', '/drivers/mika-blaze/']) {
    await page.goto(path);
    await expectRobotsMeta(page);
  }
});
