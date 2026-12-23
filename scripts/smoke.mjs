// Smoke test of a deployed copy of the site: `node scripts/smoke.mjs <base-url> [--production]`.
//
// It reads every page of the sitemap and checks status, title, canonical address, indexing, language, policy and one h1;
// the 404 page; robots.txt; and, when the address is HTTPS, the response headers that render.yaml promises. With
// `--production` it also checks the HTTP to HTTPS redirect and that the old devlog addresses on brimframe.de redirect
// here. It reads only: no form is sent, no consent is given, nothing is changed. Exit 1 on any problem, 2 when
// the site cannot be reached.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';
import {
  headerProblems,
  pageProblems,
  promisedHeaders,
  redirectsTo,
  sitemapPaths,
} from './smoke-lib.mjs';

const [base, ...flags] = process.argv.slice(2);
if (!base) {
  console.error('usage: node scripts/smoke.mjs <base-url> [--production]');
  process.exit(2);
}
const production = flags.includes('--production');
const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const origin = new URL(base).origin;
const problems = [];
const note = (ok, what, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}${detail ? `  ${detail}` : ''}`);
  if (!ok) problems.push(`${what} ${detail}`.trim());
};

async function get(url, init = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20_000);
  try {
    const response = await fetch(url, {
      redirect: 'manual',
      signal: controller.signal,
      headers: { 'user-agent': 'smoke-test' },
      ...init,
    });
    return {
      status: response.status,
      headers: response.headers,
      text: response.status < 400 || response.status === 404 ? await response.text() : '',
    };
  } finally {
    clearTimeout(timer);
  }
}

let home;
try {
  home = await get(`${origin}/`);
} catch (error) {
  console.error(`smoke: could not reach ${origin}: ${error.message}`);
  process.exit(2);
}

const robots = await get(`${origin}/robots.txt`);
note(
  robots.status === 200 &&
    /^User-agent: \*$/m.test(robots.text) &&
    !/^Disallow:\s*\//m.test(robots.text),
  'robots.txt allows crawling',
);
const open = /^Sitemap: /m.test(robots.text);
console.log(
  `site is ${open ? 'open to' : 'closed to'} search engines (robots.txt ${open ? 'names' : 'has no'} sitemap)`,
);

const sitemap = await get(`${origin}/sitemap.xml`);
const paths = sitemapPaths(sitemap.text);
note(sitemap.status === 200, 'sitemap.xml answers 200', `${paths.length} page(s)`);
note(open === paths.length > 0, 'the sitemap is empty exactly when the site is closed');
const pages = open ? paths : ['/', '/game/', '/devlog/'];
for (const path of pages) {
  const page = await get(`${origin}${path}`);
  const found = page.status === 200 ? pageProblems(page.text, path, open) : [`HTTP ${page.status}`];
  note(found.length === 0, path, found.join('; '));
}
const missing = await get(`${origin}/smoke-test-no-such-page/`);
note(
  missing.status === 404 && /name="robots" content="noindex/.test(missing.text),
  '404 page answers 404 and is noindex',
  `HTTP ${missing.status}`,
);

if (origin.startsWith('https://')) {
  const blueprint = parse(readFileSync(join(root, 'render.yaml'), 'utf8'));
  const promised = promisedHeaders(blueprint, '/*');
  const actual = new Map([...home.headers].map(([k, v]) => [k.toLowerCase(), v]));
  const wrong = headerProblems(
    promised.filter(([name]) => name !== 'cache-control'),
    actual,
  );
  note(wrong.length === 0, 'response headers match render.yaml', wrong.join('; '));
  const css = /\/_astro\/[^"]+\.css/.exec(home.text)?.[0];
  if (css) {
    const asset = await get(`${origin}${css}`);
    note(
      asset.headers.get('cache-control') === promisedHeaders(blueprint, '/_astro/*')[0]?.[1],
      'hashed assets are cached for a year',
      css,
    );
  }
  if (production) {
    const http = await get(origin.replace('https://', 'http://') + '/');
    note(
      http.status === 301 && http.headers.get('location') === `${origin}/`,
      'HTTP redirects to HTTPS',
      `HTTP ${http.status}`,
    );
  }
}
if (production) {
  const dir = join(root, 'src/content/devlog');
  const slugs = existsSync(dir)
    ? readdirSync(dir)
        .filter((f) => f.endsWith('.md'))
        // Only the posts that moved here from the studio's site had an address there.
        .filter((f) => readFileSync(join(dir, f), 'utf8').includes('owner-devlog-migration'))
        .map((f) => f.replace(/\.md$/, ''))
    : [];
  const bad = [];
  for (const slug of slugs) {
    const redirect = await get(`https://brimframe.de/devlog/${slug}/`);
    if (!redirectsTo(redirect.status, redirect.headers.get('location'), origin, `/devlog/${slug}/`))
      bad.push(slug);
  }
  note(
    slugs.length > 0 && bad.length === 0,
    `the ${slugs.length} old devlog addresses on brimframe.de redirect here`,
    bad.join(', '),
  );
}
console.log(`smoke: ${problems.length} problem(s) at ${origin}`);
process.exit(problems.length > 0 ? 1 : 0);
