import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { loadContentFromDisk, REPO_ROOT } from '../src/lib/content/load-raw';
import { findStaleSources, renderSourceRegister } from '../src/lib/content/register';
import { build } from './support/content-fixtures';

const file = join(REPO_ROOT, 'docs/source-register.md');

describe('docs/source-register.md', () => {
  const generated = renderSourceRegister(loadContentFromDisk().set);

  // `pnpm run content:register` sets UPDATE_REGISTER=1 and rewrites the file instead of comparing.
  if (process.env.UPDATE_REGISTER === '1') {
    it('is regenerated', () => {
      writeFileSync(file, generated);
      expect(generated.length).toBeGreaterThan(500);
    });
  } else {
    it('is up to date with the content (run `pnpm run content:register` if this fails)', () => {
      expect(readFileSync(file, 'utf8')).toBe(generated);
    });
  }

  it('lists every source, every published entry and every release', () => {
    const { set } = loadContentFromDisk();
    for (const s of set.sources) expect(generated).toContain(`\`${s.id}\``);
    for (const r of set.releases) expect(generated).toContain(`\`${r.id}\``);
    expect(generated).toContain('Claims that must not be made');
  });

  it('is deterministic', () => {
    expect(renderSourceRegister(loadContentFromDisk().set)).toBe(generated);
  });
});

describe('stale sources (release gate)', () => {
  it('flags verified sources checked more than 30 days ago, and never blocked ones', () => {
    const set = build({
      sources: {
        'ok-source': { checkedOn: '2026-10-01' },
        'steam-availability': { checkedOn: '2026-01-01' },
      },
    });
    expect(findStaleSources(set, '2026-11-29')).toEqual(['ok-source']);
    expect(findStaleSources(set, '2026-10-20')).toEqual([]);
    expect(findStaleSources(set, '2026-11-29', 90)).toEqual([]);
  });

  // Run at the release gate: `pnpm run content:stale`. Skipped otherwise, so CI never turns red from the calendar alone.
  it.skipIf(process.env.CONTENT_STALE_CHECK !== '1')(
    'has no verified source older than 30 days today',
    () => {
      const today = new Date().toISOString().slice(0, 10);
      expect(findStaleSources(loadContentFromDisk().set, today)).toEqual([]);
    },
  );
});
