// Post-build gate: `node scripts/check-dist.mjs [dir]` (default dist).
// Fails if the internal style guide, unexpected scripts or fonts leak into a production build,
// if analytics appear without a consent banner (or Fathom is requested by markup before consent),
// if a page breaks the shell contract, or if any internal link or in-page anchor is broken.
import { Buffer } from 'node:buffer';
import { createHash } from 'node:crypto';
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

// Whether the site is open to search engines is one setting, read from where the site reads it.
const SITE_INDEXABLE = /indexable:\s*true/.test(
  readFileSync(new URL('../src/config/site.ts', import.meta.url), 'utf8'),
);
const files = walk(dist);
const rel = (f) => f.slice(dist.length);
if (existsSync(join(dist, 'styleguide'))) fail('styleguide/ is present in the production build');
const MENU_SCRIPT = (body) => body.includes('data-menu-button') && body.length < 600;
// The gallery viewer: a small inline script that only upgrades links to a native dialog. It must stay small, load
// nothing from anywhere, and never build markup from strings or evaluate code.
const LIGHTBOX_SCRIPT = (body) =>
  body.includes('data-lightbox-dialog') &&
  body.length < 3000 &&
  !/https?:\/\//.test(body) &&
  !/innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval\(|new Function|fetch\(|XMLHttpRequest/.test(
    body,
  );
// The trailer facade: a small inline script that creates one player element after a click. The only address it may
// contain is the privacy-friendly YouTube origin, and it must never build markup from strings or evaluate code.
const VIDEO_ORIGIN = 'https://www.youtube-nocookie.com';
const VIDEO_SCRIPT = (body) =>
  body.includes('data-video-facade') &&
  body.length < 1200 &&
  !/https?:\/\//.test(body.split(VIDEO_ORIGIN).join('')) &&
  !/innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval\(|new Function|fetch\(|XMLHttpRequest/.test(
    body,
  );
// The roadmap controls: "Expand all" / "Collapse all" and opening the phase a link points into. Small, loads nothing,
// and never builds markup from strings or evaluates code; without it every phase still opens on its own.
const ROADMAP_SCRIPT = (body) =>
  body.includes('data-roadmap-controls') &&
  body.length < 1500 &&
  !/https?:\/\//.test(body) &&
  !/innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval\(|new Function|fetch\(|XMLHttpRequest/.test(
    body,
  );
const ANALYTICS_SCRIPT = (body) =>
  body.includes('cdn.usefathom.com/script.js') && body.includes('brimframe.analytics-consent');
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

const is404Page = (page) => page.endsWith('404.html');
const structuredData = [];
for (const [page, html] of htmlOf) {
  const name = rel(page);
  idsByPage.set(page, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));

  if (!/<html lang="en"/.test(html)) fail(`${name}: missing lang="en"`);
  // Pre-release every page is noindex; once the site is open only the 404 page is.
  const noindex = html.includes('name="robots" content="noindex');
  if (!SITE_INDEXABLE && !noindex) fail(`${name}: missing noindex while pre-release`);
  if (SITE_INDEXABLE && name.endsWith('404.html') && !noindex)
    fail(`${name}: the 404 page must be noindex`);
  if (SITE_INDEXABLE && !name.endsWith('404.html') && noindex)
    fail(`${name}: noindex although the site is open to search engines`);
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
  for (const m of markup.matchAll(/[A-Za-z.,;:!?]<(?:a|code)[\s>]|<\/(?:a|code)>[A-Za-z]/g)) {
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

  // The three font files are preloaded, so the text does not change size after the first paint (layout shift).
  if (
    !is404Page(page) &&
    (html.match(/<link rel="preload" href="[^"]+\.woff2" as="font"/g) ?? []).length !== 3
  )
    fail(`${name}: the three fonts must be preloaded`);

  // Trailers load only after a click: no player, no preload and no video host in anything the browser fetches by itself.
  if (/<iframe\b/i.test(html)) fail(`${name}: an <iframe> is in the page before any click`);
  if (
    /<(?:link|img|source|video|audio)\b[^>]*(?:youtube|ytimg|googlevideo|doubleclick)/i.test(html)
  )
    fail(`${name}: a video host is fetched without a click`);
  for (const m of html.matchAll(/data-embed-url="([^"]*)"/g))
    if (!/^https:\/\/www\.youtube-nocookie\.com\/embed\/[A-Za-z0-9_-]{11}$/.test(m[1]))
      fail(`${name}: video address "${m[1]}" is not a youtube-nocookie.com embed`);
  for (const m of html.matchAll(/\shref="(https:\/\/(?:www\.)?youtu[^"]*)"/g))
    if (!/^https:\/\/www\.youtube\.com\/watch\?v=[A-Za-z0-9_-]{11}$/.test(m[1]))
      fail(`${name}: video link "${m[1]}" is not a plain watch link`);

  // Scripts: the tiny menu enhancement, plus (only with a banner) the consent script, inline or as a module file.
  for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    const [, attrs, body] = m;
    const src = /\ssrc="([^"]+)"/.exec(attrs)?.[1];
    if (/\stype="application\/ld\+json"/.test(attrs)) {
      // Structured data is data, not code; it must still be valid and only say what the site may say.
      structuredData.push({ name, body });
    } else if (src) {
      const file = join(dist, src);
      const ok =
        hasBanner &&
        src.startsWith('/_astro/') &&
        existsSync(file) &&
        ANALYTICS_SCRIPT(readFileSync(file, 'utf8'));
      if (!ok) fail(`${name}: external script ${src}`);
    } else if (!(
      MENU_SCRIPT(body) ||
      (hasBanner && ANALYTICS_SCRIPT(body)) ||
      (html.includes('data-lightbox-dialog') && LIGHTBOX_SCRIPT(body)) ||
      (html.includes('data-video-facade') && VIDEO_SCRIPT(body)) ||
      (html.includes('data-roadmap-controls') && ROADMAP_SCRIPT(body))
    )) {
      fail(`${name}: unexpected inline script (${body.length} bytes)`);
    }
  }
}

// Search, policy and budget invariants of every page: the title, description and canonical address are right and
// unique, the Content Security Policy covers exactly the scripts that are there, and nothing outgrows its budget.
const BUDGETS = {
  htmlBytes: 80 * 1024, // every page but the three below
  inlineScriptBytes: 6 * 1024, // all inline scripts of one page together
  cssBytes: 20 * 1024, // each stylesheet file
  imageBytes: 300 * 1024, // each served image that is not a press download
  fontBytes: 60 * 1024, // each font file
};
// The roadmap holds every sprint with its overview, planned highlights and music world in one server-rendered page,
// mostly inside closed <details> (about 100 KB, 17 KB compressed). It gets a budget of its own so the rest of the site
// keeps the strict one (decision 66). Each further sprint adds about 2 KB.
// The media library lists every capture with its alt text, caption, build and credit (about 2.3 KB each, mostly
// repeated words that compress well). It needs a budget of its own too, and so does the press kit (decision 79). Both show the captures of the current version only (decision 86).
const PAGE_HTML_BUDGETS = new Map([
  ['/roadmap/index.html', 140 * 1024],
  ['/media/index.html', 160 * 1024],
  ['/press-kit/index.html', 120 * 1024], // one row per download with its checksum, about 1.4 KB each
]);
const originOf = (html) => /<link rel="canonical" href="(https:\/\/[^/"]+)\//.exec(html)?.[1];
const origin = [...htmlOf.values()].map(originOf).find(Boolean);
const titles = new Map();
const descriptions = new Map();
const LD_TYPES = new Set(['WebSite', 'VideoGame', 'BlogPosting', 'BreadcrumbList']);
const ldAddress = (url) => [origin, 'https://brimframe.de'].includes(new URL(url).origin);
for (const [page, html] of htmlOf) {
  const name = rel(page);
  const is404 = page.endsWith('404.html');
  const htmlBudget = PAGE_HTML_BUDGETS.get(name) ?? BUDGETS.htmlBytes;
  if (Buffer.byteLength(html) > htmlBudget)
    fail(`${name}: ${Buffer.byteLength(html)} bytes of HTML exceed the budget of ${htmlBudget}`);
  const titleTags = html.match(/<title>/g) ?? [];
  if (titleTags.length !== 1) fail(`${name}: expected exactly one <title>`);
  const title = /<title>([^<]*)<\/title>/.exec(html)?.[1] ?? '';
  const description = /<meta name="description" content="([^"]*)"/.exec(html)?.[1];
  if (!is404) {
    if (description === undefined || description.length < 50 || description.length > 160)
      fail(
        `${name}: the description must be 50 to 160 characters (found ${description?.length ?? 'none'})`,
      );
    for (const [map, value, what] of [
      [titles, title, 'title'],
      [descriptions, description, 'description'],
    ]) {
      if (map.has(value)) fail(`${name}: the ${what} is also used by ${map.get(value)}`);
      else map.set(value, name);
    }
    const canonical = /<link rel="canonical" href="([^"]+)"/.exec(html)?.[1];
    const expected = origin ? `${origin}${rel(page).replace(/index\.html$/, '')}` : undefined;
    if (!canonical || canonical !== expected)
      fail(`${name}: canonical "${canonical}" is not the page's own address "${expected}"`);
    if (
      html.includes('property="og:url"') &&
      !html.includes(`property="og:url" content="${canonical}"`)
    )
      fail(`${name}: og:url differs from the canonical address`);
    for (const property of ['og:title', 'og:description', 'og:image', 'og:image:alt'])
      if (!html.includes(`property="${property}"`)) fail(`${name}: missing ${property}`);
  } else if (html.includes('rel="canonical"'))
    fail(`${name}: the 404 page must not have a canonical address`);

  // Content Security Policy: present, strict, and it names the hash of every inline script that is on the page.
  const policy = /<meta http-equiv="content-security-policy" content="([^"]*)"/.exec(html)?.[1];
  if (!policy) fail(`${name}: no Content Security Policy`);
  else {
    for (const must of [
      "default-src 'self'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ])
      if (!policy.includes(must)) fail(`${name}: the policy lacks ${must}`);
    if (/unsafe-eval|script-src[^;]*unsafe-inline|default-src[^;]*\*/.test(policy))
      fail(`${name}: the policy allows unsafe script sources`);
    if (/unsafe-inline/.test(policy))
      fail(`${name}: the policy allows inline styles on a public page`);
    const frame = /frame-src ([^;]*)/.exec(policy)?.[1];
    if (frame !== undefined && frame.trim() !== 'https://www.youtube-nocookie.com')
      fail(`${name}: frame-src is "${frame}"`);
    if ((frame !== undefined) !== html.includes('data-video-facade'))
      fail(`${name}: the frame source and the video player disagree`);
    const outside = [...policy.matchAll(/https:\/\/[^\s;']+/g)]
      .map((m) => m[0])
      .filter((u) => u !== 'https://www.youtube-nocookie.com');
    for (const url of outside)
      if (url !== 'https://cdn.usefathom.com' || !html.includes('data-analytics-banner'))
        fail(`${name}: the policy allows ${url}`);
    let inlineTotal = 0;
    for (const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
      if (/\ssrc="/.test(m[1]) || /type="application\/ld\+json"/.test(m[1])) continue;
      inlineTotal += Buffer.byteLength(m[2]);
      const hash = `'sha256-${createHash('sha256').update(m[2]).digest('base64')}'`;
      if (!policy.includes(hash))
        fail(`${name}: an inline script is not in the policy (${hash.slice(0, 20)}...)`);
    }
    if (inlineTotal > BUDGETS.inlineScriptBytes)
      fail(
        `${name}: ${inlineTotal} bytes of inline script exceed the budget of ${BUDGETS.inlineScriptBytes}`,
      );
  }
}
for (const { name, body } of structuredData) {
  let data;
  try {
    data = JSON.parse(body);
  } catch {
    fail(`${name}: structured data is not valid JSON`);
    continue;
  }
  if (data['@context'] !== 'https://schema.org' || !LD_TYPES.has(data['@type']))
    fail(`${name}: structured data of type "${data['@type']}" is not one the site may state`);
  const walk = (value) => {
    if (typeof value === 'string' && /^https?:\/\//.test(value) && !ldAddress(value))
      fail(`${name}: structured data points outside the site and the studio: ${value}`);
    else if (value && typeof value === 'object')
      for (const [key, inner] of Object.entries(value)) if (key !== '@context') walk(inner);
  };
  walk(data);
  if (
    /"(offers|aggregateRating|review|datePublished)":/.test(body) &&
    data['@type'] !== 'BlogPosting'
  )
    fail(`${name}: structured data states a price, rating, review or date it cannot know`);
}
for (const f of files.filter((x) => /\.(css)$/.test(x)))
  if (statSync(f).size > BUDGETS.cssBytes)
    fail(`${rel(f)}: ${statSync(f).size} bytes of CSS exceed the budget of ${BUDGETS.cssBytes}`);
for (const f of files.filter((x) => /\.woff2$/.test(x)))
  if (statSync(f).size > BUDGETS.fontBytes)
    fail(`${rel(f)}: a font file exceeds ${BUDGETS.fontBytes} bytes`);
for (const f of files.filter(
  (x) => /\.(png|webp|jpe?g)$/i.test(x) && !x.includes(`${join('press-kit', 'files')}`),
))
  if (statSync(f).size > BUDGETS.imageBytes)
    fail(`${rel(f)}: ${statSync(f).size} bytes exceed the image budget of ${BUDGETS.imageBytes}`);
if (files.some((f) => /\.map$/.test(f))) fail('source maps are served');
for (const f of files.filter((x) => /\.(js|css)$/.test(x)))
  if (/sourceMappingURL/.test(readFileSync(f, 'utf8'))) fail(`${rel(f)}: refers to a source map`);
const robotsFile = join(dist, 'robots.txt');
if (!existsSync(robotsFile)) fail('robots.txt is missing');
else {
  const robots = readFileSync(robotsFile, 'utf8');
  if (!/^User-agent: \*$/m.test(robots) || /^Disallow:\s*\//m.test(robots))
    fail('robots.txt must allow crawling (the noindex tag does the blocking)');
  const sitemapUrls = existsSync(join(dist, 'sitemap.xml'))
    ? (readFileSync(join(dist, 'sitemap.xml'), 'utf8').match(/<loc>/g) ?? []).length
    : 0;
  if (/^Sitemap:/m.test(robots) !== sitemapUrls > 0)
    fail('robots.txt announces a sitemap only when the sitemap has pages');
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

// Images: no metadata and no local path in anything that is served (a render can carry the author's folders).
const PNG_META = new Set(['tEXt', 'zTXt', 'iTXt', 'eXIf', 'tIME']);
const WEBP_META = new Set(['EXIF', 'XMP ']);
function metadataOf(bytes) {
  const found = new Set();
  if (bytes[0] === 0x89 && bytes.toString('latin1', 1, 4) === 'PNG') {
    for (let o = 8; o + 12 <= bytes.length;) {
      const type = bytes.toString('latin1', o + 4, o + 8);
      if (PNG_META.has(type)) found.add(type);
      o += 12 + bytes.readUInt32BE(o);
    }
  } else if (
    bytes.toString('latin1', 0, 4) === 'RIFF' &&
    bytes.toString('latin1', 8, 12) === 'WEBP'
  ) {
    for (let o = 12; o + 8 <= bytes.length;) {
      const type = bytes.toString('latin1', o, o + 4);
      const size = bytes.readUInt32LE(o + 4);
      if (WEBP_META.has(type)) found.add(type);
      o += 8 + size + (size & 1);
    }
  } else if (bytes[0] === 0xff && bytes[1] === 0xd8) {
    for (let o = 2; o + 4 <= bytes.length && bytes[o] === 0xff && bytes[o + 1] !== 0xda;) {
      const marker = bytes[o + 1];
      if (
        marker === 0xe1 ||
        (marker >= 0xe3 && marker <= 0xed) ||
        marker === 0xef ||
        marker === 0xfe
      )
        found.add(`FF${marker.toString(16)}`);
      o += 2 + bytes.readUInt16BE(o + 2);
    }
  }
  return [...found];
}
const LOCAL_PATH =
  /\/home\/[A-Za-z0-9._-]+|\/Users\/[A-Za-z0-9._ -]+|[A-Za-z]:\\(?:Users|Documents)/;
for (const f of files.filter((x) => /\.(png|webp|jpe?g)$/i.test(x))) {
  const bytes = readFileSync(f);
  const meta = metadataOf(bytes);
  if (meta.length > 0) fail(`${rel(f)}: image metadata (${meta.join(', ')})`);
  if (LOCAL_PATH.test(bytes.toString('latin1')))
    fail(`${rel(f)}: a local file path inside the image`);
}

// The press kit: the checksum list covers exactly the downloads, every hash matches the served bytes, and the
// files are real images, so a page can never promise a download that is missing or different.
const pressDir = join(dist, 'press-kit', 'files');
if (existsSync(pressDir)) {
  const listed = new Map();
  const sums = join(pressDir, 'SHA256SUMS.txt');
  if (!existsSync(sums)) fail('press-kit/files/SHA256SUMS.txt is missing');
  else {
    for (const line of readFileSync(sums, 'utf8').split('\n').filter(Boolean)) {
      const m = /^([0-9a-f]{64}) {2}([A-Za-z0-9._-]+)$/.exec(line);
      if (!m) fail(`press-kit checksum list: malformed line "${line.slice(0, 40)}"`);
      else listed.set(m[2], m[1]);
    }
  }
  const served = readdirSync(pressDir).filter((n) => n !== 'SHA256SUMS.txt');
  for (const name of served)
    if (!listed.has(name)) fail(`press-kit/files/${name} is not in the checksum list`);
  for (const [name, hash] of listed) {
    const file = join(pressDir, name);
    if (!existsSync(file)) fail(`press-kit checksum list names a missing file: ${name}`);
    else if (createHash('sha256').update(readFileSync(file)).digest('hex') !== hash)
      fail(`press-kit/files/${name}: checksum does not match the file`);
  }
  for (const [page, html] of htmlOf) {
    if (!page.endsWith(join('press-kit', 'index.html'))) continue;
    for (const [name, hash] of listed)
      if (!html.includes(hash) || !html.includes(`/press-kit/files/${name}`))
        fail(`press-kit page does not list ${name} with its checksum`);
  }
}

// The sitemap lists exactly the pages that are open to search engines: no noindex page, no missing page, no unknown
// address. While every page is noindex (pre-release) it must be empty.
const sitemapFile = join(dist, 'sitemap.xml');
if (existsSync(sitemapFile)) {
  const pathOf = (page) => rel(page).replace(/index\.html$/, '');
  const open = new Set(
    [...htmlOf]
      .filter(
        ([page, html]) =>
          !page.endsWith('404.html') && !html.includes('name="robots" content="noindex'),
      )
      .map(([page]) => pathOf(page)),
  );
  const known = new Set([...htmlOf.keys()].filter((p) => !p.endsWith('404.html')).map(pathOf));
  const listed = [...readFileSync(sitemapFile, 'utf8').matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => {
    try {
      return new URL(m[1].replace(/&amp;/g, '&')).pathname;
    } catch {
      return m[1];
    }
  });
  for (const path of listed) {
    if (!known.has(path)) fail(`sitemap lists ${path}, which is not a page of the build`);
    else if (!open.has(path)) fail(`sitemap lists ${path}, which is noindex`);
  }
  for (const path of open)
    if (!listed.includes(path)) fail(`sitemap is missing the open page ${path}`);
}

if (problems.length > 0) {
  console.error(`check-dist FAILED:\n- ${[...new Set(problems)].join('\n- ')}`);
  process.exit(1);
}
console.log(
  `check-dist OK: ${pages.length} pages, ${files.length} files in ${dist}/ (no style guide, ${analyticsBuild ? 'consent-gated analytics' : 'no analytics'}, 3 fonts, no broken internal links)`,
);
