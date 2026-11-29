import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { PUBLIC_PAGES, VIEWPORTS } from './helpers';

// The checks that axe cannot make: how the pages behave under reduced motion, text spacing and text zoom, whether
// every control is large enough and every focused element shows a focus indicator. A pass here is evidence for the
// manual review, not a certification (docs/quality-gates.md lists what remains manual).
// These tests walk every public page, so they get more than the default 30 seconds on a busy machine.
test.describe.configure({ timeout: 120_000 });
const PAGES = PUBLIC_PAGES.map((p) => p.path);
// The two tests that inject a stylesheet bypass the page's own Content Security Policy, which would (rightly) block it.

const overflowOf = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test('reduced motion: nothing keeps moving on any page (WCAG 2.2.2, 2.3.3)', async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: VIEWPORTS.desktop,
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  for (const path of PAGES) {
    await page.goto(path);
    const running = await page.evaluate(() =>
      document
        .getAnimations()
        .filter((a) => a.playState === 'running' && a.effect?.getComputedTiming().iterations !== 1)
        .map(
          (a) =>
            (
              (a.effect as KeyframeEffect | null)?.target as Element | null
            )?.className?.toString() ?? '?',
        ),
    );
    expect(running, `${path} runs animations under reduced motion`).toEqual([]);
  }
  await context.close();
});

test('text spacing: the page copes with the spacing of WCAG 1.4.12 at desktop and phone width', async ({
  browser,
}) => {
  for (const viewport of [VIEWPORTS.desktop, { width: 320, height: 800 }]) {
    const context = await browser.newContext({ viewport, bypassCSP: true });
    const page = await context.newPage();
    for (const path of PAGES) {
      await page.goto(path);
      await page.addStyleTag({
        content:
          '* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; } p { margin-bottom: 2em !important; }',
      });
      expect(
        await overflowOf(page),
        `${path} overflows with text spacing at ${viewport.width}px`,
      ).toBeLessThanOrEqual(0);
      // No text is cut off by a fixed-size box.
      const clipped = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>('main *, header *, footer *')]
          .filter((el) => {
            const style = getComputedStyle(el);
            return (
              el.children.length === 0 &&
              (el.textContent ?? '').trim().length > 0 &&
              style.overflow !== 'visible' &&
              style.overflow !== 'auto' &&
              (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1) &&
              style.textOverflow !== 'ellipsis' &&
              !el.closest('[hidden], .visually-hidden')
            );
          })
          .map((el) => `${el.tagName.toLowerCase()}.${el.className}`),
      );
      expect(clipped, `${path} clips text with text spacing at ${viewport.width}px`).toEqual([]);
    }
    await context.close();
  }
});

test('text zoom: 200% text size at desktop width does not break the layout (WCAG 1.4.4)', async ({
  browser,
}) => {
  const context = await browser.newContext({ viewport: VIEWPORTS.desktop, bypassCSP: true });
  const page = await context.newPage();
  for (const path of PAGES) {
    await page.goto(path);
    await page.addStyleTag({ content: 'html { font-size: 200% !important; }' });
    expect(await overflowOf(page), `${path} overflows at 200% text`).toBeLessThanOrEqual(0);
  }
  await context.close();
});

test('target size: buttons, form controls and navigation links are at least 24 by 24 px (WCAG 2.5.8)', async ({
  browser,
}) => {
  for (const viewport of [VIEWPORTS.desktop, VIEWPORTS.mobile]) {
    const context = await browser.newContext({ viewport });
    const page = await context.newPage();
    for (const path of PAGES) {
      await page.goto(path);
      const small = await page.evaluate(() =>
        [
          ...document.querySelectorAll<HTMLElement>(
            'button, input:not([type="hidden"]), summary, [role="button"], nav a, header a, footer a, .skip-link',
          ),
        ]
          .filter((el) => {
            const box = el.getBoundingClientRect();
            const style = getComputedStyle(el);
            const offscreen = box.right < 0 || box.bottom < 0 || style.visibility === 'hidden';
            return (
              !el.closest('[hidden]') &&
              !el.matches('.skip-link') &&
              !offscreen &&
              box.width > 0 &&
              (box.width < 24 || box.height < 24)
            );
          })
          .map(
            (el) => `${el.tagName.toLowerCase()} "${(el.textContent ?? '').trim().slice(0, 30)}"`,
          ),
      );
      expect(small, `${path} has controls under 24 px at ${viewport.width}px`).toEqual([]);
    }
    await context.close();
  }
});

test('focus indicator: every element reached with Tab shows one (WCAG 2.4.7, 2.4.11)', async ({
  browser,
}) => {
  const context = await browser.newContext({ viewport: VIEWPORTS.desktop });
  const page = await context.newPage();
  for (const path of [
    '/',
    '/game/',
    '/drivers/',
    '/media/',
    '/devlog/',
    '/devlog/riff-racers-thunderforge/',
    '/press-kit/',
    '/faq/',
  ]) {
    await page.goto(path);
    const missing: string[] = [];
    for (let step = 0; step < 40; step += 1) {
      await page.keyboard.press('Tab');
      const state = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null;
        if (!el || el === document.body) return null;
        const style = getComputedStyle(el);
        const box = el.getBoundingClientRect();
        return {
          label: `${el.tagName.toLowerCase()} "${(el.textContent ?? '').trim().slice(0, 30)}"`,
          ring:
            (style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) >= 2) ||
            (style.boxShadow !== 'none' && style.boxShadow !== ''),
          visible: box.width > 0 && box.height > 0,
          // Not hidden behind a sticky header (WCAG 2.4.11): the focused box lies below the header.
          clearOfHeader: box.top >= 0,
        };
      });
      if (!state) break;
      if (state.visible && !state.ring) missing.push(state.label);
      if (state.visible && !state.clearOfHeader) missing.push(`${state.label} (off screen)`);
    }
    expect(missing, `${path}: focus without an indicator`).toEqual([]);
  }
  await context.close();
});

test('a focused link in the page is never hidden behind the sticky header (WCAG 2.4.11)', async ({
  page,
}) => {
  await page.setViewportSize(VIEWPORTS.desktop);
  for (const path of ['/devlog/riff-racers-thunderforge/', '/media/', '/drivers/']) {
    await page.goto(path);
    const header = page.locator('header').first();
    expect(await header.evaluate((el) => getComputedStyle(el).position)).toBe('sticky');
    const headerHeight = (await header.boundingBox())?.height ?? 0;
    const covered: string[] = [];
    for (let step = 0; step < 60; step += 1) {
      await page.keyboard.press('Tab');
      const state = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null;
        if (!el || !el.closest('main')) return null;
        const box = el.getBoundingClientRect();
        return {
          top: box.top,
          label: `${el.tagName.toLowerCase()} "${(el.textContent ?? '').trim().slice(0, 30)}"`,
        };
      });
      if (state && state.top < headerHeight - 1)
        covered.push(`${state.label} at ${Math.round(state.top)}px`);
    }
    expect(covered, `${path}: focus behind the header`).toEqual([]);
  }
});
