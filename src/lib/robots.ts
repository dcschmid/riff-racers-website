/**
 * robots.txt. Crawling is always allowed: while the site is pre-release (`SITE.indexable` is false) every page
 * carries `noindex`, and a crawler can only obey that tag if it may fetch the page, so a blanket `Disallow` would
 * work against it. The sitemap is announced only once the site is open. Pure: no file or network access.
 */
export function renderRobots(origin: string, indexable: boolean): string {
  const lines = [
    indexable
      ? '# The site is open to search engines.'
      : '# Pre-release: every page carries noindex, which crawlers can only obey if they may fetch it.',
    'User-agent: *',
    'Allow: /',
  ];
  if (indexable) lines.push('', `Sitemap: ${origin}/sitemap.xml`);
  return `${lines.join('\n')}\n`;
}
