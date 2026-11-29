/** `/sitemap.xml`: the public pages, or nothing while the site is pre-release (see src/lib/sitemap.ts). */
import type { APIRoute } from 'astro';
import { SITE } from '../config/site';
import { getPublicPages } from '../lib/content';
import { renderSitemap } from '../lib/sitemap';

export const GET: APIRoute = async () =>
  new Response(renderSitemap(await getPublicPages(), SITE.url, SITE.indexable), {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
