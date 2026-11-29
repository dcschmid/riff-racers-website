// Pure helpers for the devlog list: read the studio's RSS feed and compare it with the posts the site links to.
// No network and no file access here, so the build never depends on the studio's site and tests can use fixtures.

export const DEVLOG_INDEX = 'https://brimframe.de/devlog/';
export const FEED_URL = 'https://brimframe.de/rss.xml';
const POST_URL = /^https:\/\/brimframe\.de\/devlog\/([a-z0-9]+(?:-[a-z0-9]+)*)\/$/;

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };

/** Text of an XML node: CDATA unwrapped, the five named entities and numeric references decoded. */
export function decodeXml(raw) {
  return raw
    .replace(/^\s*<!\[CDATA\[([\s\S]*?)\]\]>\s*$/, '$1')
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, name) => {
      if (name[0] === '#') {
        const code =
          name[1].toLowerCase() === 'x' ? parseInt(name.slice(2), 16) : parseInt(name.slice(1), 10);
        return Number.isFinite(code) && code > 0 && code < 0x110000
          ? String.fromCodePoint(code)
          : match;
      }
      return ENTITIES[name.toLowerCase()] ?? match;
    })
    .trim();
}

/** The posts of an RSS 2.0 feed: title, address, day (UTC) and categories. Items without a valid address are skipped. */
export function parseFeed(xml) {
  const posts = [];
  for (const [, item] of xml.matchAll(/<item>([\s\S]*?)<\/item>/g)) {
    // The text between <name> and </name>, found with indexOf: no pattern is built from a variable.
    const tag = (name) => {
      const open = item.indexOf(`<${name}>`);
      if (open < 0) return undefined;
      const start = open + name.length + 2;
      const end = item.indexOf(`</${name}>`, start);
      return end < 0 ? undefined : item.slice(start, end);
    };
    const url = tag('link') && decodeXml(tag('link'));
    const date = tag('pubDate') && new Date(decodeXml(tag('pubDate')));
    if (!url || !POST_URL.test(url) || !date || Number.isNaN(date.valueOf())) continue;
    posts.push({
      id: url.match(POST_URL)[1],
      url,
      title: decodeXml(tag('title') ?? ''),
      date: date.toISOString().slice(0, 10),
      categories: [...item.matchAll(/<category>([\s\S]*?)<\/category>/g)].map((m) =>
        decodeXml(m[1]),
      ),
    });
  }
  return posts;
}

/**
 * What the feed and the list say about each other. `missing`: in the feed but not listed. `orphaned`: listed but
 * no longer in the feed. `differing`: listed with another title or day than the feed.
 */
export function compareWithFeed(listed, feed) {
  const feedByUrl = new Map(feed.map((p) => [p.url, p]));
  const listedUrls = new Set(listed.map((p) => p.url));
  return {
    missing: feed.filter((p) => !listedUrls.has(p.url)),
    orphaned: listed.filter((p) => !feedByUrl.has(p.url)),
    differing: listed.filter((p) => {
      const f = feedByUrl.get(p.url);
      return f && (f.title !== p.title || f.date !== String(p.date));
    }),
  };
}

/** A content entry for a post, as a draft. Review and publish by hand: a new post is never published unseen. */
export function draftEntry(post) {
  return {
    publish: 'draft',
    date: post.date,
    title: post.title,
    url: post.url,
    sources: ['brimframe-devlog-feed'],
  };
}

/** Days between two ISO dates (b minus a). */
export const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);
