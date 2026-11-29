import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { readyRoutes } from '../../src/config/routes';
import { VIEWPORTS, WIDTHS } from './helpers';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
// Every ready route comes from the registry, plus the internal style guide and the 404 page.
const PAGES = [...readyRoutes().map((r) => r.path), '/styleguide/', '/404.html'];

for (const path of PAGES) {
  for (const [name, viewport] of Object.entries(VIEWPORTS)) {
    test(`axe WCAG 2.2 AA: ${path} (${name})`, async ({ browser }) => {
      const context = await browser.newContext({ viewport });
      const page = await context.newPage();
      await page.goto(path);
      const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
      const summary = results.violations.map((v) => `${v.id}: ${v.nodes.length} node(s)`);
      expect(summary, `axe violations on ${path}`).toEqual([]);
      // Surface "needs review" items instead of silently ignoring them.
      test.info().annotations.push({
        type: 'axe-incomplete',
        description: results.incomplete.map((i) => i.id).join(', ') || 'none',
      });
      await context.close();
    });
  }
}

for (const width of WIDTHS) {
  test(`no horizontal overflow at ${width}px (WCAG 1.4.10)`, async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width, height: 800 } });
    const page = await context.newPage();
    for (const path of PAGES) {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `${path} overflows by ${overflow}px at ${width}px`).toBeLessThanOrEqual(0);
    }
    await context.close();
  });
}

test('axe with the mobile menu open', async ({ browser }) => {
  const context = await browser.newContext({ viewport: VIEWPORTS.mobile });
  const page = await context.newPage();
  await page.goto('/');
  await page.getByRole('button', { name: 'Menu' }).click();
  await expect(page.locator('#site-menu')).toBeVisible();
  const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.length} node(s)`)).toEqual([]);
  await context.close();
});

test('page language, title and landmarks', async ({ page }) => {
  await page.goto('/styleguide/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  await expect(page.getByRole('main')).toHaveCount(1);
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
});
