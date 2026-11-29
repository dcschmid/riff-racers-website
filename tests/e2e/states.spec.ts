import { expect, test } from '@playwright/test';
import { css } from './helpers';

test.describe('interactive states (real browser, real events)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/styleguide/');
  });

  test('primary button: rest, hover, active are distinct', async ({ page }) => {
    const btn = page.getByRole('button', { name: 'Primary button' });
    await expect(btn).toBeEnabled();
    expect(await css(btn, 'transform')).toBe('none');
    expect(await css(btn, 'box-shadow')).toBe('none');

    await btn.hover();
    await expect.poll(() => css(btn, 'transform')).not.toBe('none');
    expect(await css(btn, 'box-shadow')).not.toBe('none');
    const hoverTransform = await css(btn, 'transform');

    await page.mouse.down();
    await expect.poll(() => css(btn, 'box-shadow')).toBe('none');
    expect(await css(btn, 'transform')).not.toBe(hoverTransform);
    await page.mouse.up();
  });

  test('secondary button: hover inverts, active presses', async ({ page }) => {
    const btn = page.getByRole('button', { name: 'Secondary button' });
    const restBg = await css(btn, 'background-color');
    const restColor = await css(btn, 'color');
    await btn.hover();
    expect(restBg).not.toBe(restColor);
    // Wait for the transition to settle on the inverted value (not just "changed").
    await expect.poll(() => css(btn, 'background-color')).toBe(restColor);
    await page.mouse.down();
    await expect.poll(() => css(btn, 'transform')).not.toBe('none');
    await page.mouse.up();
  });

  test('keyboard focus shows a 3px solid ring on every control', async ({ page }) => {
    const names = ['Primary link-button', 'Secondary', 'Primary button', 'Secondary button'];
    for (const name of names) {
      const target = page.getByRole(
        name.includes('link') || name === 'Secondary' ? 'link' : 'button',
        {
          name,
          exact: true,
        },
      );
      await target.scrollIntoViewIfNeeded();
      // Tab until the target is focused, so :focus-visible is triggered by the keyboard.
      let focused = false;
      await page.locator('body').click({ position: { x: 1, y: 1 } });
      for (let i = 0; i < 80 && !focused; i++) {
        await page.keyboard.press('Tab');
        focused = await target.evaluate((el) => el === document.activeElement);
      }
      expect(focused, `could not Tab to "${name}"`).toBe(true);
      expect(await css(target, 'outline-style')).toBe('solid');
      expect(await css(target, 'outline-width')).toBe('3px');
      expect(await css(target, 'outline-offset')).toBe('3px');
      expect(await css(target, 'outline-color')).not.toBe('rgba(0, 0, 0, 0)');
    }
  });

  test('disabled button is inert, hatched and dashed', async ({ page }) => {
    const btn = page.getByRole('button', { name: 'Disabled' });
    await expect(btn).toBeDisabled();
    expect(await css(btn, 'cursor')).toBe('not-allowed');
    expect(await css(btn, 'border-top-style')).toBe('dashed');
    expect(await css(btn, 'background-image')).toContain('repeating-linear-gradient');
    await btn.hover({ force: true });
    expect(await css(btn, 'transform')).toBe('none');
    // Disabled buttons are skipped by Tab.
    await btn.focus({ timeout: 500 }).catch(() => undefined);
    expect(await btn.evaluate((el) => el === document.activeElement)).toBe(false);
  });

  test('inline link keeps its underline and thickens on hover', async ({ page }) => {
    const link = page.getByRole('link', { name: 'An example link' });
    expect(await css(link, 'text-decoration-line')).toContain('underline');
    const rest = parseFloat(await css(link, 'text-decoration-thickness'));
    await link.hover();
    await expect
      .poll(async () => parseFloat(await css(link, 'text-decoration-thickness')))
      .toBeGreaterThan(rest);
    expect(await css(link, 'text-decoration-line')).toContain('underline');
  });

  test('touch targets are at least 44px', async ({ page }) => {
    for (const name of ['Primary button', 'Secondary button']) {
      const box = await page.getByRole('button', { name }).boundingBox();
      expect(box!.height).toBeGreaterThanOrEqual(44);
      expect(box!.width).toBeGreaterThanOrEqual(44);
    }
  });

  test('skip link is first in tab order and becomes visible', async ({ page }) => {
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to content' });
    await expect(skip).toBeFocused();
    const box = await skip.boundingBox();
    expect(box!.y).toBeGreaterThanOrEqual(0);
  });
});

test.describe('reduced motion', () => {
  test('animation and transitions run normally by default', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'no-preference' });
    const page = await context.newPage();
    await page.goto('/styleguide/');
    const dashes = page.locator('.wave[data-animated="true"] .wave__bar').first();
    expect(await css(dashes, 'animation-name')).not.toBe('none');
    const btn = page.getByRole('button', { name: 'Primary button' });
    expect(await css(btn, 'transition-duration')).toContain('0.12s');
    await context.close();
  });

  test('prefers-reduced-motion: no animation, zero-duration transitions', async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await context.newPage();
    await page.goto('/styleguide/');
    const dashes = page.locator('.wave[data-animated="true"] .wave__bar').first();
    expect(await css(dashes, 'animation-name')).toBe('none');
    const btn = page.getByRole('button', { name: 'Primary button' });
    const durations = (await css(btn, 'transition-duration')).split(',').map((s) => s.trim());
    expect(durations.every((d) => d === '0s')).toBe(true);
    const link = page.getByRole('link', { name: 'An example link' });
    expect(
      (await css(link, 'transition-duration')).split(',').every((d) => d.trim() === '0s'),
    ).toBe(true);
    await context.close();
  });
});

test.describe('world isolation (browser)', () => {
  test('a world changes the accent only, never type, neutrals or layout', async ({ page }) => {
    await page.goto('/styleguide/');
    const core = page.locator('.panel .feature:not([data-world])').last();
    const metal = page.locator('.panel .feature[data-world="metal"]').first();
    const probe = (loc: ReturnType<typeof page.locator>) =>
      loc.evaluate((el) => {
        const cs = getComputedStyle(el);
        const heading = el.querySelector('h4')!;
        const btn = el.querySelector('.button--primary')!;
        return {
          accent: cs.getPropertyValue('--color-accent').trim(),
          text: cs.color,
          headingFont: getComputedStyle(heading).fontFamily,
          headingSize: getComputedStyle(heading).fontSize,
          buttonBg: getComputedStyle(btn).backgroundColor,
          paddingBlock: cs.paddingTop,
        };
      });
    const a = await probe(core);
    const b = await probe(metal);
    expect(b.accent).not.toBe(a.accent);
    expect(b.buttonBg).not.toBe(a.buttonBg);
    expect(b.text).toBe(a.text);
    expect(b.headingFont).toBe(a.headingFont);
    expect(b.headingSize).toBe(a.headingSize);
    expect(b.paddingBlock).toBe(a.paddingBlock);
    // The page-level accent is untouched by a world inside a block.
    const pageAccent = await page.evaluate(() =>
      getComputedStyle(document.body).getPropertyValue('--color-accent').trim(),
    );
    expect(pageAccent).toBe(a.accent);
  });
});
