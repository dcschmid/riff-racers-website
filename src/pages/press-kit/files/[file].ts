/** The approved press originals as static downloads: `/press-kit/files/riffcharged-racing-<id>.<ext>`. */
import type { APIRoute } from 'astro';
import { getPressMedia } from '../../../lib/content';
import { readPressFile } from '../../../lib/press';

export async function getStaticPaths() {
  return (await getPressMedia()).map((entry) => {
    const file = readPressFile(entry);
    return { params: { file: file.name }, props: { id: entry.id } };
  });
}

export const GET: APIRoute = async ({ props }) => {
  const entry = (await getPressMedia()).find((m) => m.id === props.id);
  if (!entry) return new Response('Not found', { status: 404 });
  const file = readPressFile(entry);
  return new Response(new Uint8Array(file.bytes), {
    headers: { 'Content-Type': file.mime, 'Content-Length': String(file.size) },
  });
};
