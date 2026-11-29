/**
 * The sitemap, from the public page list. While the site is pre-release (`SITE.indexable` is false) every page is
 * `noindex`, so the sitemap offers nothing to search engines: an empty list, with a comment that says why. When the
 * site is opened at the release gate the same page list, which contains published content only, fills it.
 * Pure: no file or network access.
 */
const escapeXml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function renderSitemap(
  pages: readonly { readonly path: string }[],
  origin: string,
  indexable: boolean,
): string {
  const head = '<?xml version="1.0" encoding="UTF-8"?>\n';
  if (!indexable)
    return `${head}<!-- Pre-release: every page is noindex, so nothing is offered to search engines yet. -->\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>\n`;
  const urls = [...new Set(pages.map((p) => `${origin}${p.path}`))].sort();
  return `${head}<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((url) => `  <url><loc>${escapeXml(url)}</loc></url>`)
    .join('\n')}\n</urlset>\n`;
}
