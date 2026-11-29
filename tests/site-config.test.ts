import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { EXTERNAL_LINKS, RELEASE, SITE, getPublicLinks } from '../src/config/site';
import type { ExternalLink } from '../src/config/site';

describe('site settings', () => {
  it('is English only', () => {
    expect(SITE.lang).toBe('en');
  });

  it('keeps astro.config.mjs `site` in sync with SITE.url', () => {
    const config = readFileSync(new URL('../astro.config.mjs', import.meta.url), 'utf8');
    expect(config).toContain(`site: '${SITE.url}'`);
  });

  it('is not indexable before the public release gate', () => {
    expect(SITE.indexable).toBe(false);
  });

  it('has no invented release dates', () => {
    for (const milestone of RELEASE.milestones) {
      expect(milestone.date).toBeNull();
    }
  });

  it('orders milestones by game sprint', () => {
    const sprints = RELEASE.milestones.map((m) => m.afterGameSprint);
    expect(sprints).toEqual([...sprints].sort((a, b) => a - b));
  });
});

describe('external links', () => {
  it('has unique ids', () => {
    const ids = EXTERNAL_LINKS.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('only exposes verified links that have an https URL', () => {
    const publicLinks = getPublicLinks();
    expect(publicLinks.length).toBeGreaterThan(0);
    for (const link of publicLinks) {
      expect(link.status).toBe('verified');
      expect(link.url.startsWith('https://')).toBe(true);
    }
  });

  it('keeps planned and blocked links out of public output', () => {
    const publicIds = new Set(getPublicLinks().map((l) => l.id));
    for (const link of EXTERNAL_LINKS) {
      if (link.status !== 'verified') expect(publicIds.has(link.id)).toBe(false);
    }
  });

  it('never exposes a verified link without a URL', () => {
    const broken: ExternalLink[] = [
      { id: 'x', label: 'X', group: 'follow', url: null, status: 'verified', note: 'test' },
      { id: 'y', label: 'Y', group: 'follow', url: '', status: 'verified', note: 'test' },
    ];
    expect(getPublicLinks(broken)).toEqual([]);
  });
});
