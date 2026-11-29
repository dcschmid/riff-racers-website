/**
 * Rich text for content strings: plain text plus tokens, so that content never carries raw URLs and never
 * hand-writes a fact that a record already holds.
 *
 *   {{link:itch-io}}                 a verified external link from src/config/site.ts (label from there)
 *   {{link:itch-io|the itch.io page}} the same link with custom text
 *   {{route:download|download page}} a ready internal route from src/config/routes.ts
 *   {{copy:lead}}                    the text of a copy entry, so a sentence is written once
 *   {{release:alpha}}                the availability sentence generated from the Alpha release record
 *
 * `copy` and `release` are expanded to text first (expandRichText); `link` and `route` stay segments.
 * Whether ids exist and are public is checked by rules.ts. Rendering is src/components/ui/RichText.astro.
 */

export type TokenKind = 'link' | 'route' | 'copy' | 'release';
export type RichSegment =
  | { readonly type: 'text'; readonly value: string }
  | { readonly type: TokenKind; readonly id: string; readonly label?: string };

const TOKEN = /\{\{\s*(link|route|copy|release)\s*:\s*([a-z0-9-]+)\s*(?:\|([^}]*?))?\s*\}\}/g;

export function parseRichText(input: string): RichSegment[] {
  const segments: RichSegment[] = [];
  let last = 0;
  for (const m of input.matchAll(TOKEN)) {
    if (m.index > last) segments.push({ type: 'text', value: input.slice(last, m.index) });
    segments.push({
      type: m[1] as TokenKind,
      id: m[2]!,
      ...(m[3]?.trim() ? { label: m[3].trim() } : {}),
    });
    last = m.index + m[0].length;
  }
  if (last < input.length) segments.push({ type: 'text', value: input.slice(last) });
  return segments;
}

/** True when `{{` or `}}` remain after tokens are removed: a malformed token. */
export function hasStrayBraces(input: string): boolean {
  return /\{\{|\}\}/.test(input.replace(TOKEN, ''));
}

/** The text with tokens replaced by their labels (or ids), for length checks and plain-text uses. */
export function plainText(input: string): string {
  return parseRichText(input)
    .map((s) => (s.type === 'text' ? s.value : (s.label ?? s.id)))
    .join('');
}

export interface TokenResolvers {
  /** Text of a public copy entry, or undefined when it does not exist. */
  readonly copy: (id: string) => string | undefined;
  /** Availability sentence for a release phase, or undefined when there is no public release of that phase. */
  readonly release: (phase: string) => string | undefined;
}

/**
 * Replace `copy` and `release` tokens by their text. Unresolvable tokens are left in place so that
 * validation (rules.ts) can report them; they are never silently dropped.
 */
export function expandRichText(input: string, resolvers: TokenResolvers): string {
  return input.replace(TOKEN, (whole, kind: TokenKind, id: string) => {
    if (kind === 'copy') return resolvers.copy(id) ?? whole;
    if (kind === 'release') return resolvers.release(id) ?? whole;
    return whole;
  });
}
