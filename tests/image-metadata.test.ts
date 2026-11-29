import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { findLocalPath, findMetadata, stripMetadata } from '../src/lib/content/image-metadata';
import { REPO_ROOT } from '../src/lib/content/load-raw';

const enc = (s: string) => new TextEncoder().encode(s);
const cat = (...parts: Uint8Array[]) => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0;
  for (const p of parts) {
    out.set(p, o);
    o += p.length;
  }
  return out;
};
const be32 = (n: number) =>
  new Uint8Array([(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]);
const le32 = (n: number) =>
  new Uint8Array([n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255]);
const pngChunk = (type: string, data: Uint8Array) =>
  cat(be32(data.length), enc(type), data, be32(0));
const PNG_SIG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

const png = (withText: boolean) =>
  cat(
    PNG_SIG,
    pngChunk('IHDR', new Uint8Array(13)),
    pngChunk('pHYs', new Uint8Array(9)),
    ...(withText
      ? [
          pngChunk('tEXt', enc('File\0/home/someone/Downloads/work.blend')),
          pngChunk('eXIf', new Uint8Array(8)),
          pngChunk('tIME', new Uint8Array(7)),
        ]
      : []),
    pngChunk('IDAT', new Uint8Array([1, 2, 3, 4])),
    pngChunk('IEND', new Uint8Array(0)),
  );

const webpChunk = (type: string, data: Uint8Array) =>
  cat(enc(type), le32(data.length), data, data.length % 2 ? new Uint8Array(1) : new Uint8Array(0));
const webp = (withMeta: boolean) => {
  const body = cat(
    enc('WEBP'),
    webpChunk('VP8X', new Uint8Array([withMeta ? 0x0c : 0, 0, 0, 0, 0, 0, 0, 0, 0, 0])),
    webpChunk('VP8 ', new Uint8Array(10)),
    ...(withMeta
      ? [webpChunk('EXIF', enc('/Users/someone/x')), webpChunk('XMP ', enc('<x/>'))]
      : []),
  );
  return cat(enc('RIFF'), le32(body.length), body);
};

const jpeg = (withMeta: boolean) =>
  cat(
    new Uint8Array([0xff, 0xd8]),
    new Uint8Array([0xff, 0xe0, 0x00, 0x04, 0x4a, 0x46]),
    ...(withMeta
      ? [
          new Uint8Array([0xff, 0xe1, 0x00, 0x06, 0x45, 0x78, 0x69, 0x66]),
          new Uint8Array([0xff, 0xfe, 0x00, 0x04, 0x68, 0x69]),
        ]
      : []),
    new Uint8Array([0xff, 0xda, 0x00, 0x02, 0x00, 0x01, 0x02, 0xff, 0xd9]),
  );

describe('image metadata', () => {
  it('finds text, EXIF and time chunks in a PNG and a local path in them', () => {
    expect(findMetadata(png(true)).sort()).toEqual(['eXIf', 'tEXt', 'tIME']);
    expect(findMetadata(png(false))).toEqual([]);
    expect(findLocalPath(png(true))).toContain('/home/someone');
    expect(findLocalPath(png(false))).toBeNull();
  });

  it('removes them from a PNG without touching anything else', () => {
    const clean = stripMetadata(png(true));
    expect(findMetadata(clean)).toEqual([]);
    expect(findLocalPath(clean)).toBeNull();
    expect(Array.from(clean)).toEqual(Array.from(png(false)));
  });

  it('removes EXIF and XMP from a WebP and fixes the size and the flags', () => {
    expect(findMetadata(webp(true)).sort()).toEqual(['EXIF', 'XMP ']);
    const clean = stripMetadata(webp(true));
    expect(findMetadata(clean)).toEqual([]);
    expect(new DataView(clean.buffer).getUint32(4, true)).toBe(clean.length - 8);
    expect(clean[20]! & 0x0c).toBe(0);
    expect(findLocalPath(webp(true))).toContain('/Users/someone');
  });

  it('removes EXIF and comments from a JPEG and keeps the scan', () => {
    expect(findMetadata(jpeg(true)).sort()).toEqual(['FFE1', 'FFFE']);
    const clean = stripMetadata(jpeg(true));
    expect(Array.from(clean)).toEqual(Array.from(jpeg(false)));
  });

  it('returns unknown data and clean files unchanged', () => {
    const text = enc('not an image');
    expect(stripMetadata(text)).toBe(text);
    const clean = png(false);
    expect(stripMetadata(clean)).toBe(clean);
    expect(findMetadata(text)).toEqual([]);
  });
});

describe('every image in the repository is free of metadata and local paths', () => {
  const walk = (dir: string): string[] =>
    readdirSync(dir).flatMap((name) => {
      const full = join(dir, name);
      return statSync(full).isDirectory() ? walk(full) : [full];
    });
  const images = [
    ...walk(join(REPO_ROOT, 'src/assets')),
    ...walk(join(REPO_ROOT, 'docs/design')),
  ].filter((f) => /\.(png|jpe?g|webp)$/i.test(f));

  it('has images to check', () => {
    expect(images.length).toBeGreaterThan(40);
  });

  for (const file of images) {
    it(`${file.replace(REPO_ROOT, '')}`, () => {
      const bytes = new Uint8Array(readFileSync(file));
      expect(findMetadata(bytes), 'metadata chunks').toEqual([]);
      expect(findLocalPath(bytes), 'local path').toBeNull();
    });
  }
});
