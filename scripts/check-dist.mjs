// Post-build gate: `node scripts/check-dist.mjs [dir]` (default dist).
// Fails if the internal style guide, unexpected scripts or fonts leak into a production build,
// if analytics appear without a consent banner (or Fathom is requested by markup before consent),
// if a page breaks the shell contract, or if any internal link or in-page anchor is broken.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';

const dist = resolve(process.argv[2] ?? 'dist');
const problems = [];
const fail = (msg) => problems.push(msg);

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });

if (!existsSync(dist)) {
  console.error(`check-dist: ${dist}/ not found. Run "pnpm run build" first.`);
  process.exit(1);
}

const files = walk(dist);
const rel = (f) => f.slice(dist.length);
if (existsSync(join(dist, 'styleguide'))) fail('styleguide/ is present in the production build');
const MENU_SCRIPT = (body) => body.includes('data-menu-button') && body.length < 600;
const ANALYTICS_SCRIPT = (body) =>
  body.includes('cdn.usefathom.com/script.js') && body.includes('riff-racers.analytics-consent');
const analyticsBuild = files.some(
  (f) => f.endsWith('.html') && readFileSync(f, 'utf8').includes('data-analytics-banner'),
);
for (const f of files.filter((x) => x.endsWith('.js'))) {
  if (!(analyticsBuild && ANALYTICS_SCRIPT(readFileSync(f, 'utf8'))))
    fail(`${rel(f)}: unexpected JavaScript file`);
}

const fonts = files.filter((f) => f.endsWith('.woff2'));
if (fonts.length !== 3)
  fail(`expected exactly 3 Lato font files (400, 700, 900 italic), found ${fonts.length}`);

const pages = files.filter((f) => f.endsWith('.html'));
if (pages.length === 0)
  fail('no HTML pages found: an empty or wrong output directory must not pass');
const idsByPage = new Map();
const htmlOf = new Map(pages.map((p) => [p, readFileSync(p, 'utf8')]));

for (const [page, html] of htmlOf) {
  const name = rel(page);
  idsByPage.set(page, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));

  if (!/<html lang="en"/.test(html)) fail(`${name}: missing lang="en"`);
  if (!html.includes('name="robots" content="noindex'))
    fail(`${name}: missing noindex while pre-release`);
  if (/fonts\.(googleapis|gstatic)\.com/.test(html))
    fail(`${name}: references a third-party font host`);
  if (/data-world="fixture"/.test(html)) fail(`${name}: test-fixture world used in public output`);

  // Shell contract: one h1, one main, header and footer landmarks, skip link first.
  const count = (re) => (html.match(re) ?? []).length;
  if (count(/<h1[\s>]/g) !== 1)
    fail(`${name}: expected exactly one <h1>, found ${count(/<h1[\s>]/g)}`);
  if (count(/<main[\s>]/g) !== 1) fail(`${name}: expected exactly one <main>`);
  if (count(/<header[\s>]/g) !== 1) fail(`${name}: expected exactly one <header>`);
  if (count(/<footer[\s>]/g) !== 1) fail(`${name}: expected exactly one <footer>`);
  if (!/<body[^>]*>\s*<a class="skip-link"[^>]*href="#main"/.test(html))
    fail(`${name}: skip link is not the first element`);
  if (count(/aria-current="page"/g) > 2) fail(`${name}: more than two aria-current="page" items`);

  // Text must not touch a link: Astro collapses whitespace across a line break before inline
  // elements, which silently glues words to links ("underBrimFrame").
  const markup = html.replace(/<(script|style)[\s\S]*?<\/\1>/g, '');
  for (const m of markup.matchAll(/[A-Za-z.,;:!?]<a[\s>]|<\/a>[A-Za-z]/g)) {
    fail(
      `${name}: text touches a link near "${markup.slice(Math.max(0, m.index - 20), m.index + 24).replace(/\s+/g, ' ')}"`,
    );
  }

  // Analytics: only with a banner on the same page, never as a plain script or preconnect, and no
  // banner without a site ID. Fathom is requested by the consent script after "Accept", not by markup.
  const hasBanner = html.includes('data-analytics-banner');
  if (hasBanner && !/data-site-id="[A-Z0-9]{4,12}"/.test(html))
    fail(`${name}: consent banner without a valid site ID`);
  if (/<(script|link)\b[^>]*usefathom\.com/.test(html))
    fail(`${name}: Fathom is referenced by markup (it must load only after consent)`);
  if (!hasBanner && /usefathom\.com/.test(html))
    fail(`${name}: Fathom reference without a consent banner`);
  if (hasBanner && !/<button\b[^>]*data-analytics-settings/.test(html))
    fail(`${name}: consent banner without the footer settings control`);

  // Scripts: the tiny menu enhancement, plus (only with a banner) the consent script, inline or as a module file.
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    const [, attrs, body] = m;
    const src = /\ssrc="([^"]+)"/.exec(attrs)?.[1];
    if (src) {
      const file = join(dist, src);
      const ok =
        hasBanner &&
        src.startsWith('/_astro/') &&
        existsSync(file) &&
        ANALYTICS_SCRIPT(readFileSync(file, 'utf8'));
      if (!ok) fail(`${name}: external script ${src}`);
    } else if (!(MENU_SCRIPT(body) || (hasBanner && ANALYTICS_SCRIPT(body)))) {
      fail(`${name}: unexpected inline script (${body.length} bytes)`);
    }
  }
}

// Internal links and anchors resolve to real files and ids.
for (const [page, html] of htmlOf) {
  const name = rel(page);
  for (const m of html.matchAll(/\shref="([^"]+)"/g)) {
    const href = m[1].replace(/&amp;/g, '&');
    if (/^(https?:|mailto:|tel:|\/\/)/.test(href)) continue;
    const [pathPart, hash] = href.split('#');
    let target = page;
    if (pathPart) {
      const clean = pathPart.split('?')[0];
      const file = join(dist, clean.endsWith('/') ? join(clean, 'index.html') : clean);
      if (!clean.startsWith('/')) {
        fail(`${name}: relative link "${href}"`);
        continue;
      }
      if (!existsSync(file)) {
        fail(`${name}: broken link "${href}"`);
        continue;
      }
      target = file;
    }
    if (hash && idsByPage.has(target) && !idsByPage.get(target).has(hash))
      fail(`${name}: missing anchor "#${hash}" in ${rel(target)}`);
  }
}

if (problems.length > 0) {
  console.error(`check-dist FAILED:\n- ${[...new Set(problems)].join('\n- ')}`);
  process.exit(1);
}
console.log(
  `check-dist OK: ${pages.length} pages, ${files.length} files in ${dist}/ (no style guide, ${analyticsBuild ? 'consent-gated analytics' : 'no analytics'}, 3 fonts, no broken internal links)`,
);
