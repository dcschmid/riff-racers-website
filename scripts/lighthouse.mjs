// Lighthouse lab run, reproducible: `CHROME_PATH=<chromium> node scripts/lighthouse.mjs <base-url> [--out dir] [--runs 3]
//   [--preset mobile|desktop] [path ...]`. It runs a pinned Lighthouse through npx (nothing is added to package.json),
// once or several times per page, and prints a Markdown table with the median of each score and metric.
//
// Settings are Lighthouse's own defaults: the mobile preset emulates a Moto G Power on a simulated slow 4G
// connection with a 4x CPU slowdown; the desktop preset is a 1350x940 window without throttling. These are lab
// numbers against a plain static server (no compression, no CDN): they show how the page is built, not what a
// visitor on Render will measure. Field data does not exist before launch.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

export const LIGHTHOUSE_VERSION = '13.6.0';
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i < 0 ? fallback : args[i + 1];
};
const positional = args.filter((a, i) => !a.startsWith('--') && !args[i - 1]?.startsWith('--'));
const [base, ...paths] = positional;
if (!base || !process.env.CHROME_PATH) {
  console.error(
    'usage: CHROME_PATH=<chromium> node scripts/lighthouse.mjs <base-url> [--out dir] [--runs n] [--preset mobile|desktop] [path ...]',
  );
  process.exit(2);
}
const out = resolve(flag('out', 'lighthouse-report'));
const runs = Number(flag('runs', '1'));
const preset = flag('preset', 'mobile');
const pages = paths.length > 0 ? paths : ['/'];
mkdirSync(out, { recursive: true });

const median = (values) => [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
const rows = [];
for (const path of pages) {
  const results = [];
  for (let run = 1; run <= runs; run += 1) {
    const file = join(out, `${preset}${path.replace(/\W+/g, '-')}run${run}.json`);
    const presetFlags = preset === 'desktop' ? ['--preset=desktop'] : [];
    execFileSync(
      'npx',
      [
        '--yes',
        `lighthouse@${LIGHTHOUSE_VERSION}`,
        new URL(path, base).href,
        '--only-categories=performance,accessibility,best-practices,seo',
        '--chrome-flags=--headless=new --no-sandbox',
        '--output=json',
        `--output-path=${file}`,
        '--quiet',
        ...presetFlags,
      ],
      { stdio: ['ignore', 'ignore', 'ignore'], env: process.env, timeout: 240_000 },
    );
    results.push(JSON.parse(readFileSync(file, 'utf8')));
  }
  const score = (key) => median(results.map((r) => Math.round(r.categories[key].score * 100)));
  const metric = (id) => median(results.map((r) => r.audits[id].numericValue));
  rows.push({
    path,
    performance: score('performance'),
    accessibility: score('accessibility'),
    bestPractices: score('best-practices'),
    seo: score('seo'),
    fcp: metric('first-contentful-paint'),
    lcp: metric('largest-contentful-paint'),
    tbt: metric('total-blocking-time'),
    cls: metric('cumulative-layout-shift'),
    kib: metric('total-byte-weight') / 1024,
  });
}
console.log(
  `Lighthouse ${LIGHTHOUSE_VERSION}, preset ${preset}, ${runs} run(s) per page, median\n`,
);
console.log('| Page | Perf | A11y | BP | SEO | FCP | LCP | TBT | CLS | Transfer |');
console.log('| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |');
for (const r of rows)
  console.log(
    `| \`${r.path}\` | ${r.performance} | ${r.accessibility} | ${r.bestPractices} | ${r.seo} | ${(r.fcp / 1000).toFixed(1)} s | ${(r.lcp / 1000).toFixed(1)} s | ${Math.round(r.tbt)} ms | ${r.cls.toFixed(3)} | ${Math.round(r.kib)} KiB |`,
  );
