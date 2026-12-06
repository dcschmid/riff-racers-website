/**
 * Pure helpers that read the real CSS token files and compute WCAG contrast.
 * Used by tests/tokens.test.ts and the style guide, so documented numbers come from the
 * shipped CSS and cannot drift. Supports exactly what tokens.css/worlds.css use: hex values
 * and var() with an optional fallback. The site has a single (dark) theme.
 */

export type Props = ReadonlyMap<string, string>;

/** Collect `--name: value;` declarations from CSS text (last declaration wins). */
export function parseCustomProps(css: string): Map<string, string> {
  const stripped = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const props = new Map<string, string>();
  for (const m of stripped.matchAll(/(--[\w-]+)\s*:\s*([^;{}]+);/g)) {
    props.set(m[1]!, m[2]!.trim());
  }
  return props;
}

/** Custom properties declared inside each `[data-world='x'] { ... }` block. */
export function parseWorlds(css: string): Map<string, Map<string, string>> {
  const stripped = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const worlds = new Map<string, Map<string, string>>();
  for (const m of stripped.matchAll(/\[data-world=['"]([\w-]+)['"]\]\s*\{([^}]*)\}/g)) {
    worlds.set(m[1]!, parseCustomProps(m[2]!));
  }
  return worlds;
}

function splitTopLevel(input: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = '';
  for (const ch of input) {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ',' && depth === 0) {
      parts.push(current.trim());
      current = '';
    } else current += ch;
  }
  parts.push(current.trim());
  return parts;
}

/** Resolve a CSS value to a hex colour, with an optional world overlay. */
export function resolveColor(
  value: string,
  props: Props,
  overlay: Props = new Map(),
  depth = 0,
): string {
  if (depth > 20) throw new Error(`Token reference too deep: ${value}`);
  const v = value.trim();
  if (/^#[0-9a-f]{6}$/i.test(v)) return v.toLowerCase();
  if (v.startsWith('var(') && v.endsWith(')')) {
    const [name, fallback] = splitTopLevel(v.slice('var('.length, -1));
    const found = (name && (overlay.get(name) ?? props.get(name))) || fallback;
    if (!found) throw new Error(`Unresolved token ${name}`);
    return resolveColor(found, props, overlay, depth + 1);
  }
  throw new Error(`Unsupported colour value: ${value}`);
}

/** Resolve a named token (e.g. `--color-text`). */
export function resolveToken(name: string, props: Props, overlay: Props = new Map()): string {
  return resolveColor(`var(${name})`, props, overlay);
}

function channel(c: number): number {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
}

export function luminance(hex: string): number {
  const n = Number.parseInt(hex.slice(1), 16);
  return (
    0.2126 * channel((n >> 16) & 255) + 0.7152 * channel((n >> 8) & 255) + 0.0722 * channel(n & 255)
  );
}

/** WCAG 2.x contrast ratio between two hex colours. */
export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

export interface ContrastRule {
  readonly label: string;
  readonly fg: string;
  readonly bg: string;
  /** 4.5 for text (WCAG 1.4.3), 3 for UI boundaries/indicators (WCAG 1.4.11, 2.4.11). */
  readonly min: 3 | 4.5;
  /** Accent-dependent rules are re-checked inside every world. */
  readonly accent?: boolean;
}

const SURFACES = [
  ['page', '--color-bg'],
  ['surface', '--color-surface'],
  ['raised', '--color-raised'],
] as const;

const forSurfaces = (
  label: string,
  fg: string,
  min: 3 | 4.5,
  surfaces: readonly (typeof SURFACES)[number][] = SURFACES,
  accent = false,
): ContrastRule[] =>
  surfaces.map(([name, bg]) => ({ label: `${label} on ${name}`, fg, bg, min, accent }));

export const CONTRAST_RULES: readonly ContrastRule[] = [
  ...forSurfaces('Body text', '--color-text', 4.5),
  ...forSurfaces('Muted text', '--color-text-muted', 4.5),
  ...forSurfaces('Accent text', '--color-accent-text', 4.5, SURFACES.slice(0, 2), true),
  {
    label: 'Text on accent fill',
    fg: '--color-on-accent',
    bg: '--color-accent',
    min: 4.5,
    accent: true,
  },
  ...forSurfaces('Control border', '--color-border-strong', 3),
  ...forSurfaces('Focus ring', '--color-focus', 3),
  ...forSurfaces('Status ok marker', '--color-status-ok', 3, SURFACES.slice(0, 2)),
  ...forSurfaces('Status info marker', '--color-status-info', 3, SURFACES.slice(0, 2)),
  ...forSurfaces('Status stop marker', '--color-status-stop', 3, SURFACES.slice(0, 2)),
  // Roadmap status markers sit on every surface, the raised status chip included.
  ...[
    'planned',
    'todo',
    'in-development',
    'testing',
    'release-ready',
    'released',
    'on-hold',
    'postponed',
    'cancelled',
  ].flatMap((status) => forSurfaces(`Roadmap ${status} marker`, `--color-roadmap-${status}`, 3)),
];

export interface ContrastResult {
  readonly rule: ContrastRule;
  readonly world: string;
  readonly fg: string;
  readonly bg: string;
  readonly ratio: number;
  readonly pass: boolean;
}

/** Evaluate every rule for the core; accent rules also inside each world. */
export function evaluateContrast(
  props: Props,
  worlds: ReadonlyMap<string, Props>,
): ContrastResult[] {
  const results: ContrastResult[] = [];
  const contexts: [string, Props][] = [['core', new Map()], ...worlds];
  for (const [world, overlay] of contexts) {
    for (const rule of CONTRAST_RULES) {
      if (world !== 'core' && !rule.accent) continue;
      const fg = resolveToken(rule.fg, props, overlay);
      const bg = resolveToken(rule.bg, props, overlay);
      const ratio = contrastRatio(fg, bg);
      results.push({ rule, world, fg, bg, ratio, pass: ratio >= rule.min });
    }
  }
  return results;
}
