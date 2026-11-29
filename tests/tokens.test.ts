import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  contrastRatio,
  evaluateContrast,
  parseCustomProps,
  parseWorlds,
  resolveColor,
} from '../src/lib/tokens';

const stylesDir = new URL('../src/styles/', import.meta.url).pathname;
const read = (file: string) => readFileSync(join(stylesDir, file), 'utf8');
const tokensCss = read('tokens.css');
const props = parseCustomProps(tokensCss);
const worldFiles = readdirSync(stylesDir).filter((f) => /^worlds(\.[\w-]+)?\.css$/.test(f));
const worlds = new Map(worldFiles.flatMap((f) => [...parseWorlds(read(f))]));

describe('contrast helpers', () => {
  it('matches known WCAG values', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
    expect(contrastRatio('#777777', '#ffffff')).toBeCloseTo(4.48, 1);
  });

  it('resolves var() references, fallbacks and world overlays', () => {
    const p = new Map([
      ['--a', '#111111'],
      ['--b', 'var(--a)'],
      ['--c', 'var(--world, #222222)'],
    ]);
    expect(resolveColor('var(--b)', p)).toBe('#111111');
    expect(resolveColor('var(--missing, #123456)', p)).toBe('#123456');
    expect(resolveColor('var(--c)', p)).toBe('#222222');
    expect(resolveColor('var(--c)', p, new Map([['--world', '#333333']]))).toBe('#333333');
  });
});

describe('WCAG 2.2 AA contrast (core and every world)', () => {
  const results = evaluateContrast(props, worlds);

  it('evaluates a meaningful matrix', () => {
    const accentRules = results.filter((r) => r.rule.accent && r.world === 'core').length;
    const coreRules = results.filter((r) => r.world === 'core').length;
    expect(results.length).toBe(coreRules + accentRules * worlds.size);
    expect(coreRules).toBeGreaterThanOrEqual(20);
    expect(worlds.size).toBeGreaterThanOrEqual(2);
  });

  for (const r of evaluateContrast(props, worlds)) {
    it(`${r.world}: ${r.rule.label} >= ${r.rule.min}`, () => {
      expect(r.ratio, `${r.fg} on ${r.bg} = ${r.ratio.toFixed(2)}`).toBeGreaterThanOrEqual(
        r.rule.min,
      );
    });
  }
});

describe('world isolation', () => {
  const ALLOWED = new Set([
    '--world-accent',
    '--world-on-accent',
    '--world-accent-text',
    '--world-texture',
  ]);

  it('worlds only set allow-listed --world-* properties', () => {
    for (const [name, overlay] of worlds) {
      for (const prop of overlay.keys()) {
        expect(ALLOWED.has(prop), `world "${name}" sets ${prop}`).toBe(true);
      }
    }
  });

  it('every world defines the full accent contract', () => {
    for (const [name, overlay] of worlds) {
      for (const required of ['--world-accent', '--world-on-accent', '--world-accent-text']) {
        expect(overlay.has(required), `world "${name}" lacks ${required}`).toBe(true);
      }
    }
  });

  it('core tokens do not depend on any world being applied', () => {
    expect(() => evaluateContrast(props, new Map())).not.toThrow();
  });

  it('components consume semantic tokens only (no primitives, no raw hex)', () => {
    const dirs = ['components', 'layouts', 'pages'];
    const offenders: string[] = [];
    const walk = (dir: string) => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const full = join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (/\.(astro|css)$/.test(entry.name)) {
          const text = readFileSync(full, 'utf8');
          if (/var\(--p-/.test(text) || /#[0-9a-f]{3,8}\b/i.test(text.replace(/&#\d+;/g, ''))) {
            offenders.push(full);
          }
        }
      }
    };
    for (const d of dirs) walk(new URL(`../src/${d}/`, import.meta.url).pathname);
    expect(offenders).toEqual([]);
  });
});

describe('responsive breakpoints', () => {
  it('uses only the documented breakpoints (40rem, 64rem)', () => {
    const allowed = new Set(['40rem', '64rem']);
    const found: string[] = [];
    const walk = (dir: string) => {
      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const full = join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else if (/\.(astro|css)$/.test(entry.name)) {
          const text = readFileSync(full, 'utf8');
          for (const m of text.matchAll(
            /@(?:media|container)[^{]*\((?:min|max)-width:\s*([\d.]+rem)\)/g,
          )) {
            if (!allowed.has(m[1]!)) found.push(`${full}: ${m[1]}`);
          }
        }
      }
    };
    walk(new URL('../src/', import.meta.url).pathname);
    expect(found).toEqual([]);
  });
});
