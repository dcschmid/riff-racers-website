/**
 * Press-kit files: the originals of the images the owner approved for download, read from src/assets at build
 * time. Never the website variants, never a path that is not in a published `media` record with a press
 * approval. Metadata is removed (a no-op for clean files), and each file's size, pixels and SHA-256 are computed
 * from exactly the bytes that are served, so the page and the checksum list cannot disagree with the download.
 * Runs at build time only (Node).
 */
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { imageSize } from './content/image-size';
import { stripMetadata } from './content/image-metadata';
import type { Entry } from './content/schemas';

// The build runs at the project root. (`import.meta.url` points into the bundled output, not into src.)
const ASSETS = join(process.cwd(), 'src/assets');

export interface PressFile {
  /** The media record this file belongs to. */
  readonly id: string;
  readonly entry: Entry<'media'>;
  /** The download name, `riffcharged-racing-<media id>.<ext>`. */
  readonly name: string;
  readonly href: string;
  readonly mime: string;
  readonly bytes: Uint8Array;
  readonly size: number;
  readonly sha256: string;
  readonly width: number;
  readonly height: number;
}

const MIME: Record<string, string> = {
  png: 'image/png',
  webp: 'image/webp',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
};

export const PRESS_BASE = '/press-kit/files/';
export const CHECKSUMS_NAME = 'SHA256SUMS.txt';

/** Read one approved original. The path comes from a validated record and is checked to stay inside src/assets. */
export function readPressFile(entry: Entry<'media'>): PressFile {
  const relative = entry.data.file;
  if (relative.includes('..') || relative.startsWith('/') || relative.includes('\\'))
    throw new Error(`Press file "${entry.id}" points outside the asset folder: ${relative}`);
  const bytes = stripMetadata(new Uint8Array(readFileSync(join(ASSETS, relative))));
  const extension = (relative.split('.').pop() ?? '').toLowerCase();
  const mime = MIME[extension];
  if (!mime) throw new Error(`Press file "${entry.id}" has an unsupported type: ${extension}`);
  const size = imageSize(bytes);
  if (!size) throw new Error(`Press file "${entry.id}" is not a readable image`);
  const name = `riffcharged-racing-${entry.id}.${extension === 'jpeg' ? 'jpg' : extension}`;
  return {
    id: entry.id,
    entry,
    name,
    href: `${PRESS_BASE}${name}`,
    mime,
    bytes,
    size: bytes.length,
    sha256: createHash('sha256').update(bytes).digest('hex'),
    width: size.width,
    height: size.height,
  };
}

/** `sha256sum -c` format: the hash, two spaces, the file name. */
export const renderChecksums = (files: readonly PressFile[]): string =>
  files.map((f) => `${f.sha256}  ${f.name}`).join('\n') + '\n';
