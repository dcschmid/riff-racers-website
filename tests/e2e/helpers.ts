import { expect } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { SITE } from '../../src/config/site';
import { loadContentFromDisk } from '../../src/lib/content/load-raw';
import { listPublicPages } from '../../src/lib/content/public';

export const css = (locator: Locator, prop: string) =>
  locator.evaluate((el, p) => getComputedStyle(el).getPropertyValue(p), prop);

export const VIEWPORTS = {
  mobile: { width: 390, height: 844 },
  tablet: { width: 768, height: 1024 },
  desktop: { width: 1280, height: 800 },
} as const;

/** Widths the shell must hold at (CSS pixels), per the A03 brief. */
export const WIDTHS = [320, 375, 768, 1024, 1440] as const;

/** Every public page (static routes plus one per published content entry), derived from the same rules as the build. */
export const PUBLIC_PAGES = listPublicPages(loadContentFromDisk().set);

/** The robots meta tag of a public page: `noindex` before the release, absent once the site is open. */
export async function expectRobotsMeta(page: Page) {
  const tag = page.locator('meta[name="robots"]');
  if (SITE.indexable) await expect(tag).toHaveCount(0);
  else await expect(tag).toHaveAttribute('content', /noindex/);
}
