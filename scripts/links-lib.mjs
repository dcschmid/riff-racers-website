// Pure helpers for the external link check: which addresses a built site sends visitors to, and how to judge an
// answer. No network and no file access here, so tests can use fixtures.

/** Every outside address in the `href` of a page, without the fragment, in order of first appearance. */
export function externalLinks(html, ownOrigin) {
  const found = new Set();
  for (const [, raw] of html.matchAll(/\shref="(https?:\/\/[^"]+)"/g)) {
    const url = raw.replace(/&amp;/g, '&').split('#')[0];
    if (ownOrigin && url.startsWith(ownOrigin)) continue;
    found.add(url);
  }
  return [...found];
}

/** `ok` for 200, `moved` for a redirect (the address should be updated), `broken` for anything else. */
export function judge(status) {
  if (status === 200) return 'ok';
  if (status >= 300 && status < 400) return 'moved';
  return 'broken';
}
