/**
 * Analytics consent: pure logic shared by the build, the browser script and the tests.
 *
 * Behaviour mirrors BrimFrame's setup (owner decision 2026-11-29): Fathom Analytics loads only after an
 * explicit "accept", the choice lives in first-party local storage for 180 days (no cookie), and anything
 * missing, invalid, expired or unreadable means analytics stay off.
 */

// The same name as on brimframe.de, which its privacy policy states. Browser storage is per address, so the two
// websites do not share the value.
export const CONSENT_KEY = 'brimframe.analytics-consent.v1';
export const CONSENT_MAX_AGE_MS = 180 * 24 * 60 * 60 * 1000;
export const FATHOM_SCRIPT_URL = 'https://cdn.usefathom.com/script.js';
/** Fathom's own local-storage opt-out flag; we set it on withdrawal and never remove one we did not set. */
export const FATHOM_OPT_OUT_KEY = 'blockFathomTracking';
export const OWN_OPT_OUT_VALUE = 'riff-racers-consent-v1';

export type ConsentChoice = 'accepted' | 'rejected';

export interface StoredConsent {
  readonly choice: ConsentChoice;
  readonly updatedAt: number;
}

export function parseConsent(raw: string | null, now: number = Date.now()): StoredConsent | null {
  try {
    const value: unknown = JSON.parse(raw ?? 'null');
    if (
      typeof value === 'object' &&
      value !== null &&
      'choice' in value &&
      (value.choice === 'accepted' || value.choice === 'rejected') &&
      'updatedAt' in value &&
      typeof value.updatedAt === 'number' &&
      Number.isFinite(value.updatedAt) &&
      value.updatedAt <= now &&
      now - value.updatedAt < CONSENT_MAX_AGE_MS
    ) {
      return { choice: value.choice, updatedAt: value.updatedAt };
    }
  } catch {
    // Missing, malformed or inaccessible preferences never enable analytics.
  }
  return null;
}

export function serializeConsent(choice: ConsentChoice, now: number = Date.now()): string {
  return JSON.stringify({ choice, updatedAt: now });
}

/** Milliseconds until the stored choice expires (never more than a timer can hold). */
export function msUntilExpiry(consent: StoredConsent, now: number = Date.now()): number {
  return Math.max(0, Math.min(consent.updatedAt + CONSENT_MAX_AGE_MS - now, 2_147_483_647));
}

/** A Fathom site ID is a short uppercase alphanumeric code. Anything else disables analytics. */
export function parseSiteId(raw: unknown): string | null {
  return typeof raw === 'string' && /^[A-Z0-9]{4,12}$/.test(raw.trim()) ? raw.trim() : null;
}

/** The configured site ID from the build environment (`PUBLIC_FATHOM_SITE_ID`), or null = analytics off. */
export function getFathomSiteId(
  raw: unknown = import.meta.env.PUBLIC_FATHOM_SITE_ID,
): string | null {
  return parseSiteId(raw);
}
