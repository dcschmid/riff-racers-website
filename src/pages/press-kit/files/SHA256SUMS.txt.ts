/** Checksums of the press downloads, in `sha256sum -c` format. Built from the same bytes the downloads serve. */
import type { APIRoute } from 'astro';
import { getPressMedia } from '../../../lib/content';
import { readPressFile, renderChecksums } from '../../../lib/press';

export const GET: APIRoute = async () => {
  const files = (await getPressMedia()).map(readPressFile);
  return new Response(renderChecksums(files), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
