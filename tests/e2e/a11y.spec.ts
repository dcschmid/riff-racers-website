import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { PUBLIC_PAGES, VIEWPORTS, WIDTHS } from './helpers';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
// Every ready route comes from the registry, plus the internal style guide and the 404 page.
const PAGES = [...PUBLIC_PAGES.map((p) => p.path), '/styleguide/', '/404.html'];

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

// The roadmap hides most sprints in closed phases and their details in closed disclosures, which axe skips; scan it
// with everything open, on every viewport.
for (const [name, viewport] of Object.entries(VIEWPORTS)) {
  test(`axe with every roadmap phase open (${name})`, async ({ browser }) => {
    const context = await browser.newContext({ viewport });
    const page = await context.newPage();
    await page.goto('/roadmap/');
    await page.getByRole('button', { name: 'Expand all phases' }).click();
    // ... and every sprint's highlights and music world open too, so axe sees all of their text.
    await page
      .locator('details.sprint__more')
      .evaluateAll((els) => els.forEach((d) => ((d as HTMLDetailsElement).open = true)));
    const results = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    expect(results.violations.map((v) => `${v.id}: ${v.nodes.length} node(s)`)).toEqual([]);
    // One h1, phases as h3 under "Phases and sprints", sprints as h4: no skipped level.
    const levels = await page
      .locator('main :is(h1, h2, h3, h4, h5, h6)')
      .evaluateAll((els) => els.map((el) => Number(el.tagName[1])));
    for (const [i, level] of levels.entries())
      if (i > 0) expect(level - levels[i - 1]!, `heading ${i}`).toBeLessThanOrEqual(1);
    await context.close();
  });
}

test('page language, title and landmarks', async ({ page }) => {
  await page.goto('/styleguide/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  await expect(page.getByRole('main')).toHaveCount(1);
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
});
