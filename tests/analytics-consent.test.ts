import { describe, expect, it } from 'vitest';
import {
  CONSENT_MAX_AGE_MS,
  msUntilExpiry,
  parseConsent,
  parseSiteId,
  serializeConsent,
} from '../src/lib/analytics-consent';

const NOW = 1_800_000_000_000;

describe('consent parsing', () => {
  it('round-trips an explicit choice', () => {
    expect(parseConsent(serializeConsent('accepted', NOW), NOW)).toEqual({
      choice: 'accepted',
      updatedAt: NOW,
    });
    expect(parseConsent(serializeConsent('rejected', NOW), NOW + 1000)?.choice).toBe('rejected');
  });

  it('treats missing, malformed and unknown values as no consent', () => {
    for (const raw of [
      null,
      '',
      'accepted',
      '{',
      '[]',
      '{"choice":"maybe","updatedAt":1}',
      '{"choice":"accepted"}',
      '{"choice":"accepted","updatedAt":"x"}',
    ]) {
      expect(parseConsent(raw, NOW), String(raw)).toBeNull();
    }
  });

  it('expires after 180 days, exactly at the limit', () => {
    const stored = serializeConsent('accepted', NOW);
    expect(parseConsent(stored, NOW + CONSENT_MAX_AGE_MS - 1)?.choice).toBe('accepted');
    expect(parseConsent(stored, NOW + CONSENT_MAX_AGE_MS)).toBeNull();
  });

  it('rejects a timestamp from the future (clock tampering)', () => {
    expect(parseConsent(serializeConsent('accepted', NOW + 60_000), NOW)).toBeNull();
  });

  it('reports the time until expiry, capped for timers', () => {
    expect(msUntilExpiry({ choice: 'accepted', updatedAt: NOW }, NOW)).toBe(2_147_483_647);
    expect(
      msUntilExpiry({ choice: 'accepted', updatedAt: NOW - CONSENT_MAX_AGE_MS + 5000 }, NOW),
    ).toBe(5000);
    expect(
      msUntilExpiry({ choice: 'accepted', updatedAt: NOW - CONSENT_MAX_AGE_MS - 5 }, NOW),
    ).toBe(0);
  });
});

describe('site ID', () => {
  it('accepts a Fathom-style ID and ignores anything else, so analytics stay off', () => {
    expect(parseSiteId('ABCDEFGH')).toBe('ABCDEFGH');
    expect(parseSiteId(' ABCD1234 ')).toBe('ABCD1234');
    for (const bad of [
      undefined,
      null,
      '',
      'abc',
      'has space1',
      'TOO-LONG-ID-12345',
      'https://x',
      42,
    ]) {
      expect(parseSiteId(bad), String(bad)).toBeNull();
    }
  });
});
