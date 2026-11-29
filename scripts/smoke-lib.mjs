// Pure helpers for the smoke test: what a deployed page, its headers and its redirects have to look like.
// No network and no file access here, so the unit tests can use fixtures.

/** The addresses in a sitemap, as paths (the origin is replaced, so a staging copy can be tested the same way). */
export function sitemapPaths(xml) {
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
}

/** Problems with one page of the site. `open` is whether the site is open to search engines (robots.txt names a sitemap). */
export function pageProblems(html, path, open) {
  const problems = [];
  const title = /<title>([^<]*)<\/title>/.exec(html)?.[1];
  if (!title) problems.push('no <title>');
  const canonical = /<link rel="canonical" href="([^"]+)"/.exec(html)?.[1];
  if (!canonical) problems.push('no canonical address');
  else if (new URL(canonical).pathname !== path)
    problems.push(`canonical ${canonical} is not this page`);
  const noindex = /name="robots" content="noindex/.test(html);
  if (open && noindex) problems.push('noindex although the site is open');
  if (!open && !noindex) problems.push('no noindex although the site is not open');
  if (!/<html lang="en"/.test(html)) problems.push('no lang="en"');
  if ((html.match(/<h1[\s>]/g) ?? []).length !== 1) problems.push('not exactly one <h1>');
  if (!/<meta http-equiv="content-security-policy"/.test(html))
    problems.push('no Content Security Policy');
  return problems;
}

/** The response headers that a Render blueprint promises for `path`, as `[name, value]` pairs (lower-case names). */
export function promisedHeaders(blueprint, path) {
  const [service] = blueprint.services;
  return service.headers.filter((h) => h.path === path).map((h) => [h.name.toLowerCase(), h.value]);
}

/** Headers that differ from the promise. A promised header that is missing or has another value is a problem. */
export function headerProblems(promised, actual) {
  return promised.flatMap(([name, value]) => {
    const got = actual.get(name);
    return got === value
      ? []
      : [
          `${name}: promised "${value}", got ${got === null || got === undefined ? 'nothing' : `"${got}"`}`,
        ];
  });
}

/** Does a redirect lead to the same path on the new origin? */
export function redirectsTo(status, location, targetOrigin, path) {
  return (
    (status === 301 || status === 308) &&
    typeof location === 'string' &&
    new URL(location, targetOrigin).href === new URL(path, targetOrigin).href
  );
}
