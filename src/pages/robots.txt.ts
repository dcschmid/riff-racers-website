/** `/robots.txt`: see src/lib/robots.ts. */
import type { APIRoute } from 'astro';
import { SITE } from '../config/site';
import { renderRobots } from '../lib/robots';

export const GET: APIRoute = () =>
  new Response(renderRobots(SITE.url, SITE.indexable), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
