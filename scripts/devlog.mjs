// The studio's feed against the posts kept here: `node scripts/devlog.mjs check`.
//
// The Riffcharged Racing devlog lives in this repository (src/content/devlog/). The studio's RSS feed is only a release-gate
// warning: it says when the studio has published a Riffcharged Racing post that has not been moved here yet. It reports
//   NEW   a post in the feed that is not kept here          -> a problem (exit 1): move it, or decide not to
//   GONE  a post kept here that the feed no longer lists    -> a note (the studio may have retired it)
//   DIFF  the same post with another title or day           -> a note
// and exits 2 when the feed cannot be read (for example after the studio's address redirects here). It changes no file.
//
// This touches the network, so it is a maintainer and release-gate command and never part of the build: the build
// reads only the committed posts, and a failing feed or a slow site cannot break it.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';
import { FEED_URL, compareWithFeed, parseFeed } from './devlog-feed.mjs';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const dir = join(root, 'src/content/devlog');
const [command = 'check'] = process.argv.slice(2);
// For tests only: point the check at another address (an unreachable one proves the graceful failure).
const feedUrl = process.env.DEVLOG_FEED_URL ?? FEED_URL;

/** The posts kept here: the file name is the id, the title and day come from the front matter. */
const posts = () =>
  existsSync(dir)
    ? readdirSync(dir)
        .filter((f) => f.endsWith('.md'))
        .sort()
        .map((f) => {
          const front =
            /^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(join(dir, f), 'utf8'))?.[1] ?? '';
          const data = parse(front) ?? {};
          return { id: f.replace(/\.md$/, ''), title: data.title, date: String(data.date) };
        })
    : [];

/** One request with a time limit and a plain client name (nothing about the maintainer or the project). */
async function ask(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15_000);
  try {
    const response = await fetch(url, {
      redirect: 'manual',
      signal: controller.signal,
      headers: { 'user-agent': 'devlog-feed-check' },
    });
    return { status: response.status, body: response.status === 200 ? await response.text() : '' };
  } finally {
    clearTimeout(timer);
  }
}

if (command !== 'check') {
  console.error('usage: node scripts/devlog.mjs check');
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

const kept = posts();
const { missing, orphaned, differing } = compareWithFeed(kept, feed);
for (const post of missing)
  console.log(`NEW  in the feed, not kept here: ${post.url}  (${post.date}, ${post.title})`);
for (const post of orphaned) console.log(`GONE kept here, no longer in the feed: ${post.id}`);
for (const post of differing) console.log(`DIFF title or day differs from the feed: ${post.id}`);
console.log(
  `devlog check: ${kept.length} kept here, ${feed.length} in the feed, ${missing.length} not moved yet.`,
);
process.exit(missing.length > 0 ? 1 : 0);
