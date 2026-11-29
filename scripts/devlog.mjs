// The devlog list and the studio's site: `node scripts/devlog.mjs check [--write]` and `node scripts/devlog.mjs sync`.
//
//   check   asks every listed post for its page (HTTP status, no redirect), reads the studio's RSS feed and says which
//           posts are missing from the list, which are no longer in the feed and which differ. With --write it records
//           the day and the HTTP status in each entry. Exit 1 when anything is wrong, 2 when the check could not run.
//   sync    adds posts that are in the feed but not in the list as DRAFTS. Nothing is published unseen.
//
// This touches the network, so it is a maintainer and release-gate command and never part of the build: the build
// reads only the committed entries, and a failing feed or a slow site cannot break it.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse, stringify } from 'yaml';
import { FEED_URL, compareWithFeed, draftEntry, parseFeed } from './devlog-feed.mjs';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const dir = join(root, 'src/content/devlog');
const [command = 'check', ...flags] = process.argv.slice(2);
const write = flags.includes('--write');
const today = new Date().toISOString().slice(0, 10);
// For tests only: point the check at another address (an unreachable one proves the graceful failure).
const feedUrl = process.env.DEVLOG_FEED_URL ?? FEED_URL;

const entries = () =>
  existsSync(dir)
    ? readdirSync(dir)
        .filter((f) => f.endsWith('.yaml'))
        .sort()
        .map((f) => ({
          file: join(dir, f),
          id: f.replace(/\.yaml$/, ''),
          data: parse(readFileSync(join(dir, f), 'utf8')),
        }))
    : [];
const save = (file, data) =>
  writeFileSync(
    file,
    stringify(data, { lineWidth: 110, defaultStringType: 'PLAIN', defaultKeyType: 'PLAIN' }),
  );

/** One request with a time limit and a plain client name (nothing about the maintainer or the project). */
async function ask(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15_000);
  try {
    const response = await fetch(url, {
      redirect: 'manual',
      signal: controller.signal,
      headers: { 'user-agent': 'devlog-link-check' },
    });
    return { status: response.status, body: response.status === 200 ? await response.text() : '' };
  } finally {
    clearTimeout(timer);
  }
}

if (command !== 'check' && command !== 'sync') {
  console.error('usage: node scripts/devlog.mjs check [--write] | sync');
  process.exit(2);
}

let feed;
try {
  const answer = await ask(feedUrl);
  if (answer.status !== 200) throw new Error(`the feed answered HTTP ${answer.status}`);
  feed = parseFeed(answer.body);
  if (feed.length === 0) throw new Error('the feed has no readable posts');
} catch (error) {
  console.error(`devlog: could not read ${feedUrl}: ${error.message}. Nothing was changed.`);
  process.exit(2);
}

if (command === 'sync') {
  mkdirSync(dir, { recursive: true });
  const listed = entries().map((e) => e.data);
  const { missing } = compareWithFeed(listed, feed);
  for (const post of missing) save(join(dir, `${post.id}.yaml`), draftEntry(post));
  console.log(
    `devlog sync: ${missing.length} new post(s) added as draft${missing.length === 1 ? '' : 's'}.`,
  );
  for (const post of missing) console.log(`  + ${post.date}  ${post.title}  (${post.url})`);
  if (missing.length > 0)
    console.log(
      'Review them, run "node scripts/devlog.mjs check --write", then set publish: published.',
    );
  process.exit(0);
}

let failures = 0;
const list = entries();
const results = [];
for (const entry of list) {
  let status;
  try {
    status = (await ask(entry.data.url)).status;
  } catch (error) {
    status = error.name === 'AbortError' ? 'timeout' : `error: ${error.message}`;
  }
  results.push({ entry, status });
  if (status !== 200) failures += 1;
  console.log(`${status === 200 ? 'ok  ' : 'FAIL'} ${String(status).padEnd(7)} ${entry.data.url}`);
  if (write && typeof status === 'number') {
    save(entry.file, { ...entry.data, checkedOn: today, httpStatus: status });
  }
}
const { missing, orphaned, differing } = compareWithFeed(
  list.map((e) => e.data),
  feed,
);
for (const post of missing)
  console.log(`NEW  in the feed, not listed: ${post.url}  (run: node scripts/devlog.mjs sync)`);
for (const entry of orphaned) console.log(`GONE listed, no longer in the feed: ${entry.url}`);
for (const entry of differing) console.log(`DIFF title or day differs from the feed: ${entry.url}`);
failures += missing.length + orphaned.length + differing.length;
console.log(
  `devlog check: ${list.length} listed, ${feed.length} in the feed, ${failures} problem(s)${write ? ', status recorded' : ''}.`,
);
process.exit(failures > 0 ? 1 : 0);
