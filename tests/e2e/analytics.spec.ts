/**
 * Consent flow for Fathom Analytics, against a build with a fake site ID (TESTSITE).
 * Every request to usefathom.com is intercepted and answered by a stub, so no test ever reaches a real
 * account. The behaviours mirror BrimFrame's consent tests (owner decision 2026-11-29).
 */
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { BrowserContext, Page } from '@playwright/test';
import {
  CONSENT_KEY,
  CONSENT_MAX_AGE_MS,
  FATHOM_OPT_OUT_KEY,
  OWN_OPT_OUT_VALUE,
} from '../../src/lib/analytics-consent';
import { VIEWPORTS } from './helpers';

const STUB = `window.__fathomLoads = (window.__fathomLoads || 0) + 1;
window.fathom = { trackPageview() { window.__pageviews = (window.__pageviews || 0) + 1; } };`;

/** Intercept Fathom; returns the list of URLs that were requested. */
async function stubFathom(context: BrowserContext, delayMs = 0) {
  const requested: string[] = [];
  await context.route(/usefathom\.com/, async (route) => {
    requested.push(route.request().url());
    if (delayMs) await new Promise((r) => setTimeout(r, delayMs));
    await route.fulfill({ status: 200, contentType: 'text/javascript', body: STUB });
  });
  return requested;
}

const banner = (page: Page) => page.locator('[data-analytics-banner]');
const reject = (page: Page) => banner(page).getByRole('button', { name: 'Reject analytics' });
const accept = (page: Page) => banner(page).getByRole('button', { name: 'Accept analytics' });
const settings = (page: Page) => page.getByRole('button', { name: 'Cookie settings' });
const stored = (page: Page) => page.evaluate((k) => localStorage.getItem(k), CONSENT_KEY);

test.describe('first visit', () => {
  test('asks first, loads nothing, and offers equal choices', async ({ context, page }) => {
    const requested = await stubFathom(context);
    await page.goto('/');
    await expect(banner(page)).toBeVisible();
    await expect(page.locator('main')).not.toBeFocused();
    expect(requested).toEqual([]);
    expect(
      await page.evaluate(() => document.querySelectorAll('script[src*="usefathom"]').length),
    ).toBe(0);

    // Equal prominence: same variant, same height, same type and colours; only the label differs.
    const [a, b] = await Promise.all([reject(page).boundingBox(), accept(page).boundingBox()]);
    expect(a!.height).toBeCloseTo(b!.height, 0);
    expect(a!.width / b!.width).toBeGreaterThan(0.9);
    expect(a!.width / b!.width).toBeLessThan(1.1);
    const look = (el: ReturnType<typeof reject>) =>
      el.evaluate((node) => {
        const cs = getComputedStyle(node);
        return [
          cs.backgroundColor,
          cs.color,
          cs.fontSize,
          cs.fontWeight,
          cs.borderTopWidth,
          cs.borderTopColor,
        ];
      });
    expect(await look(reject(page))).toEqual(await look(accept(page)));
    await expect(reject(page)).toHaveClass(/button--secondary/);
    await expect(accept(page)).toHaveClass(/button--secondary/);
  });

  for (const [name, viewport] of Object.entries(VIEWPORTS)) {
    test(`the banner passes axe and sits in the document flow (${name})`, async ({
      context,
      browser,
    }) => {
      const ctx = await browser.newContext({ viewport });
      await stubFathom(ctx);
      const page = await ctx.newPage();
      await page.goto('/');
      await expect(banner(page)).toBeVisible();
      expect(await banner(page).evaluate((el) => getComputedStyle(el).position)).toBe('static');
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
      await ctx.close();
      void context;
    });
  }
});

for (const [name, viewport] of [
  ['phone', { width: 390, height: 844 }],
  ['laptop', { width: 1440, height: 900 }],
] as const) {
  test(`on a first visit the main action is on the first screen (${name})`, async ({ browser }) => {
    const ctx = await browser.newContext({ viewport });
    await stubFathom(ctx);
    const page = await ctx.newPage();
    await page.goto('/');
    await expect(banner(page)).toBeVisible();
    const action = await page.locator('[data-cta="primary"]').boundingBox();
    expect(action!.y + action!.height).toBeLessThanOrEqual(viewport.height);
    await ctx.close();
  });
}

test('accepting loads Fathom once, with auto tracking off, and is remembered', async ({
  context,
  page,
}) => {
  const requested = await stubFathom(context);
  await page.goto('/');
  await accept(page).click();
  await expect(banner(page)).toBeHidden();
  await expect(page.locator('main')).toBeFocused();
  await expect.poll(() => requested.length).toBe(1);
  const script = page.locator('script[src*="usefathom"]');
  await expect(script).toHaveAttribute('data-site', 'TESTSITE');
  await expect(script).toHaveAttribute('data-auto', 'false');
  await expect
    .poll(() => page.evaluate(() => (window as unknown as { __pageviews?: number }).__pageviews))
    .toBe(1);
  expect(JSON.parse((await stored(page))!).choice).toBe('accepted');

  await page.reload();
  await expect(banner(page)).toBeHidden();
  await expect.poll(() => requested.length).toBe(2); // one request per page load, never two
  expect(
    await page.evaluate(() => (window as unknown as { __fathomLoads?: number }).__fathomLoads),
  ).toBe(1);
});

test('rejecting loads nothing, is remembered, and settings reopen without changing it', async ({
  context,
  page,
}) => {
  const requested = await stubFathom(context);
  await page.goto('/');
  await reject(page).click();
  await expect(banner(page)).toBeHidden();
  expect(JSON.parse((await stored(page))!).choice).toBe('rejected');

  await page.reload();
  await expect(banner(page)).toBeHidden();
  await expect(settings(page)).toBeVisible();

  await settings(page).click();
  await expect(banner(page)).toBeVisible();
  await expect(banner(page).locator('[data-analytics-status]')).toHaveText(
    'Analytics is currently off.',
  );
  await expect(banner(page).locator('[data-analytics-title]')).toBeFocused();
  await banner(page).getByRole('button', { name: 'Keep current choice' }).click();
  await expect(banner(page)).toBeHidden();
  await expect(settings(page)).toBeFocused();
  expect(JSON.parse((await stored(page))!).choice).toBe('rejected');
  expect(requested).toEqual([]);
});

test('withdrawing reloads without analytics, and a later acceptance works again', async ({
  context,
  page,
}) => {
  const requested = await stubFathom(context);
  await page.goto('/');
  await accept(page).click();
  await expect.poll(() => requested.length).toBe(1);

  await settings(page).click();
  await Promise.all([page.waitForEvent('load'), reject(page).click()]);
  await expect(banner(page)).toBeHidden();
  expect(
    await page.evaluate(() => (window as unknown as { fathom?: unknown }).fathom),
  ).toBeUndefined();
  expect(requested.length).toBe(1); // no new request after withdrawing
  expect(await page.evaluate((k) => localStorage.getItem(k), FATHOM_OPT_OUT_KEY)).toBe(
    OWN_OPT_OUT_VALUE,
  );

  await settings(page).click();
  await accept(page).click();
  await expect.poll(() => requested.length).toBe(2);
  expect(await page.evaluate((k) => localStorage.getItem(k), FATHOM_OPT_OUT_KEY)).toBeNull();
});

test('an opt-out the visitor set in Fathom itself survives consent changes', async ({
  context,
  page,
}) => {
  await stubFathom(context);
  await page.addInitScript(
    (k) => localStorage.setItem(k, 'set-by-the-visitor'),
    FATHOM_OPT_OUT_KEY,
  );
  await page.goto('/');
  await accept(page).click();
  await expect(banner(page)).toBeHidden();
  expect(await page.evaluate((k) => localStorage.getItem(k), FATHOM_OPT_OUT_KEY)).toBe(
    'set-by-the-visitor',
  );
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('nothing is tracked and no consent controls appear', async ({ context, page }) => {
    const requested = await stubFathom(context);
    await page.goto('/');
    await expect(banner(page)).toBeHidden();
    await expect(settings(page)).toBeHidden();
    expect(requested).toEqual([]);
  });
});

test.describe('stored preferences that must leave analytics off', () => {
  const now = Date.now();
  const cases: [string, string][] = [
    ['malformed', '{not json'],
    ['unknown choice', JSON.stringify({ choice: 'maybe', updatedAt: now })],
    ['expired', JSON.stringify({ choice: 'accepted', updatedAt: now - CONSENT_MAX_AGE_MS - 1000 })],
    ['from the future', JSON.stringify({ choice: 'accepted', updatedAt: now + 3_600_000 })],
  ];
  for (const [name, raw] of cases) {
    test(`${name} value asks for consent again`, async ({ context, page }) => {
      const requested = await stubFathom(context);
      await page.addInitScript(([k, v]) => localStorage.setItem(k!, v!), [CONSENT_KEY, raw]);
      await page.goto('/');
      await expect(banner(page)).toBeVisible();
      expect(requested).toEqual([]);
    });
  }
});

test('unreadable storage fails closed and rejection stays usable', async ({ context, page }) => {
  const requested = await stubFathom(context);
  await page.addInitScript(() => {
    const fail = () => {
      throw new DOMException('blocked', 'SecurityError');
    };
    Storage.prototype.getItem = fail;
    Storage.prototype.setItem = fail;
    Storage.prototype.removeItem = fail;
  });
  await page.goto('/');
  await expect(banner(page)).toBeVisible();
  await accept(page).click();
  await expect(banner(page).locator('[data-analytics-status]')).toContainText('could not save');
  await expect(banner(page)).toBeVisible();
  expect(requested).toEqual([]);
  await reject(page).click();
  await expect(banner(page)).toBeHidden();
  expect(requested).toEqual([]);
});

test('withdrawal in one tab switches analytics off in the other', async ({ context, page }) => {
  await stubFathom(context);
  await page.goto('/');
  await accept(page).click();
  await expect
    .poll(() =>
      page.evaluate(() => (window as unknown as { __fathomLoads?: number }).__fathomLoads),
    )
    .toBe(1);

  const other = await context.newPage();
  await other.goto('/game/');
  await expect
    .poll(() =>
      other.evaluate(() => (window as unknown as { __fathomLoads?: number }).__fathomLoads),
    )
    .toBe(1);

  await settings(other).click();
  const firstReloads = page.waitForEvent('load');
  await Promise.all([other.waitForEvent('load'), reject(other).click()]);
  await firstReloads;
  for (const p of [page, other]) {
    expect(
      await p.evaluate(() => (window as unknown as { fathom?: unknown }).fathom),
    ).toBeUndefined();
  }
});

test('a slow provider response cannot start tracking after withdrawal', async ({ browser }) => {
  const context = await browser.newContext();
  const requested = await stubFathom(context, 800);
  const page = await context.newPage();
  await page.goto('/');
  await accept(page).click();
  await expect.poll(() => requested.length).toBe(1);
  await settings(page).click();
  await Promise.all([page.waitForEvent('load'), reject(page).click()]);
  await page.waitForTimeout(1200);
  expect(
    await page.evaluate(() => (window as unknown as { __pageviews?: number }).__pageviews),
  ).toBeUndefined();
  await context.close();
});

test('the privacy link goes to the operator policy', async ({ context, page }) => {
  await stubFathom(context);
  await page.goto('/');
  await expect(banner(page).getByRole('link', { name: 'Read the privacy policy' })).toHaveAttribute(
    'href',
    'https://brimframe.de/datenschutz/#cookies-tracking',
  );
});

// Visual QA capture of the banner (run with `pnpm run test:capture`).
for (const width of [375, 1280]) {
  test(`@capture consent banner ${width}`, async ({ browser }) => {
    const ctx = await browser.newContext({ viewport: { width, height: 700 } });
    await stubFathom(ctx);
    const page = await ctx.newPage();
    await page.goto('/');
    await expect(banner(page)).toBeVisible();
    await page.screenshot({ path: `docs/design/screenshots/consent-banner-${width}.png` });
    await ctx.close();
  });
}

test('the consent flow runs under the page policy: the provider script is allowed once accepted, nothing else', async ({
  context,
  page,
}) => {
  const violations: string[] = [];
  await context.addInitScript(() =>
    document.addEventListener('securitypolicyviolation', (event) =>
      (window as unknown as { __v: string[] }).__v?.push?.(
        `${event.violatedDirective}: ${event.blockedURI}`,
      ),
    ),
  );
  await context.addInitScript(() => {
    (window as unknown as { __v: string[] }).__v = [];
  });
  await stubFathom(context);
  await page.goto('/');
  const policy = await page
    .locator('meta[http-equiv="content-security-policy"]')
    .getAttribute('content');
  // The policy of the analytics build allows the provider's host for scripts, images and connections, and no other.
  expect(policy).toContain('script-src');
  expect(
    policy?.match(/https:\/\/[^\s;']+/g)?.every((u) => u === 'https://cdn.usefathom.com'),
  ).toBe(true);
  await accept(page).click();
  await expect
    .poll(() =>
      page.evaluate(() => (window as unknown as { __fathomLoads?: number }).__fathomLoads),
    )
    .toBe(1);
  violations.push(...(await page.evaluate(() => (window as unknown as { __v: string[] }).__v)));
  expect(violations).toEqual([]);
});
