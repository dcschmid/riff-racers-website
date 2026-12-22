// External link check: `node scripts/links.mjs [dist]` (default dist). Asks every outside address that the built
// site links to for its page and reports the HTTP status. Exit 1 when a link is broken or moved, 2 when the check
// could not run. It touches the network, so it is a release-gate command and never part of the build.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import astroConfig from '../astro.config.mjs';
import { externalLinks, judge } from './links-lib.mjs';

const dist = resolve(process.argv[2] ?? 'dist');
if (!existsSync(dist)) {
  console.error(`links: ${dist} not found. Run "pnpm run build" first.`);
  process.exit(2);
}
const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
const origin = astroConfig.site;
const where = new Map();
for (const file of walk(dist).filter((f) => f.endsWith('.html')))
  for (const url of externalLinks(readFileSync(file, 'utf8'), origin))
    where.set(url, [
      ...(where.get(url) ?? []),
      file.slice(dist.length).replace(/index\.html$/, ''),
    ]);

async function ask(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15_000);
  try {
    const response = await fetch(url, {
      redirect: 'manual',
      signal: controller.signal,
      headers: { 'user-agent': 'link-check' },
    });
    return { status: response.status, location: response.headers.get('location') };
  } finally {
    clearTimeout(timer);
  }
}

let problems = 0;
for (const [url, pages] of [...where].sort()) {
  let result;
  try {
    result = await ask(url);
  } catch (error) {
    result = {
      status: 0,
      location: null,
      error: error.name === 'AbortError' ? 'timeout' : error.message,
    };
  }
  // An address that redirects to another one the site links to is fine: older devlog posts keep the itch.io address the
  // game had under its former name.
  const known = result.status === 0 ? false : where.has(result.location);
  const verdict = result.status === 0 ? 'broken' : known ? 'ok' : judge(result.status);
  if (verdict !== 'ok') problems += 1;
  console.log(
    `${verdict === 'ok' ? 'ok   ' : verdict === 'moved' ? 'MOVED' : 'BROKE'} ${String(result.status || result.error).padEnd(7)} ${url}${result.location ? ` -> ${result.location}` : ''}  (${pages.length} page${pages.length === 1 ? '' : 's'})`,
  );
}
console.log(`links: ${where.size} outside address(es), ${problems} problem(s).`);
process.exit(problems > 0 ? 1 : 0);
