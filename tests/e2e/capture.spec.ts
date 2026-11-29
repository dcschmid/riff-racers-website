import { test } from '@playwright/test';
import { VIEWPORTS, WIDTHS } from './helpers';

// Visual QA baseline: real captures of the implementation, written to docs/design/screenshots.
// Run with `pnpm run test:capture`; reviewed by a human (no pixel diff, fonts differ per OS).
const OUT = 'docs/design/screenshots';

// Shell QA at the five widths from the A03 brief (CSS pixels).
const SHELL_PAGES = [
  ['home', '/'],
  ['game', '/game/'],
  ['world', '/worlds/metal-world-1/'],
  ['download', '/download/'],
  ['drivers', '/drivers/'],
  ['track', '/worlds/metal-world-1/tracks/thunderforge/'],
  ['driver', '/drivers/rhythm-kaur/'],
  ['media', '/media/'],
  ['press', '/press-kit/'],
  ['roadmap', '/roadmap/'],
  ['changelog', '/changelog/'],
  ['devlog', '/devlog/'],
  ['post', '/devlog/riff-racers-thunderforge/'],
  ['worlds', '/worlds/'],
] as const;

for (const width of WIDTHS) {
  for (const [name, path] of SHELL_PAGES) {
    test(`@capture ${name} ${width}`, async ({ browser }) => {
      const context = await browser.newContext({ viewport: { width, height: 900 } });
      const page = await context.newPage();
      await page.goto(path);
      // Lazy images below the fold must be loaded before a full-page capture.
      await page.evaluate(async () => {
        for (const img of document.images) img.loading = 'eager';
        await Promise.all([...document.images].map((img) => img.decode().catch(() => undefined)));
      });
      await page.screenshot({
        path: `${OUT}/shell-${name}-${width}.jpg`,
        type: 'jpeg',
        quality: 80,
        fullPage: true,
      });
      await context.close();
    });
  }
}

test('@capture menu open and 404', async ({ browser }) => {
  for (const width of [375, 768]) {
    const context = await browser.newContext({ viewport: { width, height: 800 } });
    const page = await context.newPage();
    await page.goto('/game/');
    await page.getByRole('button', { name: 'Menu' }).click();
    await page.waitForTimeout(150);
    await page.screenshot({ path: `${OUT}/shell-menu-open-${width}.png` });
    await context.close();
  }
  const context = await browser.newContext({ viewport: { width: 375, height: 800 } });
  const page = await context.newPage();
  await page.goto('/404.html');
  await page.screenshot({ path: `${OUT}/shell-404-375.png`, fullPage: true });
  await context.close();
});

test('@capture keyboard focus on navigation', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 400 } });
  const page = await context.newPage();
  await page.goto('/roadmap/');
  for (let i = 0; i < 5; i++) await page.keyboard.press('Tab');
  await page.screenshot({
    path: `${OUT}/shell-focus-1280.png`,
    clip: { x: 0, y: 0, width: 1280, height: 120 },
  });
  await context.close();
});

for (const [size, viewport] of Object.entries(VIEWPORTS)) {
  test(`@capture styleguide ${size}`, async ({ browser }) => {
    const context = await browser.newContext({ viewport });
    const page = await context.newPage();
    await page.goto('/styleguide/');
    await page.screenshot({
      path: `${OUT}/styleguide-${size}.jpg`,
      type: 'jpeg',
      quality: 80,
      fullPage: true,
    });
    await context.close();
  });
}

test('@capture interactive states', async ({ browser }) => {
  const context = await browser.newContext({ viewport: VIEWPORTS.desktop });
  const page = await context.newPage();
  await page.goto('/styleguide/');
  const row = page.locator('.row', { has: page.getByRole('button', { name: 'Disabled' }) });
  await row.scrollIntoViewIfNeeded();
  const clip = async (name: string) => {
    const box = (await row.boundingBox())!;
    await page.screenshot({
      path: `${OUT}/states-${name}.png`,
      clip: { x: box.x - 12, y: box.y - 12, width: box.width + 24, height: box.height + 24 },
    });
  };
  await clip('rest');
  await page.getByRole('button', { name: 'Primary button' }).hover();
  await page.waitForTimeout(250);
  await clip('hover-primary');
  await page.mouse.down();
  await page.waitForTimeout(250);
  await clip('active-primary');
  await page.mouse.up();
  await page.getByRole('button', { name: 'Secondary button' }).hover();
  await page.waitForTimeout(250);
  await clip('hover-secondary');
  await page.mouse.move(0, 0);
  await page.getByRole('button', { name: 'Primary button' }).focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await page.waitForTimeout(250);
  await clip('focus-primary');
  await context.close();
});
