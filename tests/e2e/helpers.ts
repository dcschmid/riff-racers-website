import type { Locator } from '@playwright/test';

export const css = (locator: Locator, prop: string) =>
  locator.evaluate((el, p) => getComputedStyle(el).getPropertyValue(p), prop);

export const VIEWPORTS = {
  mobile: { width: 390, height: 844 },
  tablet: { width: 768, height: 1024 },
  desktop: { width: 1280, height: 800 },
} as const;

/** Widths the shell must hold at (CSS pixels), per the A03 brief. */
export const WIDTHS = [320, 375, 768, 1024, 1440] as const;
