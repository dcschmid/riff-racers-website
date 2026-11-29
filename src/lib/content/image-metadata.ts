/**
 * Metadata inside image files: what is there, whether it leaks a local path, and a lossless way to remove it.
 * A render or a screenshot can carry the author's folder names, user name and tool settings in text chunks,
 * EXIF or XMP. None of that belongs on a public site or in a press download, so every shipped image is checked
 * and the sanitised copies are made by removing whole chunks: pixels and colour data are never re-encoded.
 * Pure functions over bytes; PNG, WebP and JPEG.
 */

const text = (bytes: Uint8Array, offset: number, length: number) =>
  String.fromCharCode(...bytes.slice(offset, offset + length));
const u32be = (b: Uint8Array, o: number) =>
  (((b[o] ?? 0) << 24) | ((b[o + 1] ?? 0) << 16) | ((b[o + 2] ?? 0) << 8) | (b[o + 3] ?? 0)) >>> 0;
const u32le = (b: Uint8Array, o: number) =>
  ((b[o] ?? 0) | ((b[o + 1] ?? 0) << 8) | ((b[o + 2] ?? 0) << 16) | ((b[o + 3] ?? 0) << 24)) >>> 0;

/** PNG chunks that carry text, EXIF or a timestamp. Colour, size and pixel chunks are kept. */
const PNG_METADATA = new Set(['tEXt', 'zTXt', 'iTXt', 'eXIf', 'tIME']);
/** WebP chunks that carry EXIF or XMP. The colour profile (ICCP) is kept. */
const WEBP_METADATA = new Set(['EXIF', 'XMP ']);

interface Piece {
  readonly name: string;
  readonly start: number;
  readonly end: number;
}

/** The pieces of a file in order: PNG chunks, WebP chunks, JPEG segments (the scan data is one last piece). */
function pieces(bytes: Uint8Array): { kind: 'png' | 'webp' | 'jpeg'; pieces: Piece[] } | null {
  if (bytes[0] === 0x89 && text(bytes, 1, 3) === 'PNG') {
    const out: Piece[] = [];
    let o = 8;
    while (o + 12 <= bytes.length) {
      const end = o + 12 + u32be(bytes, o);
      out.push({ name: text(bytes, o + 4, 4), start: o, end });
      o = end;
    }
    return { kind: 'png', pieces: out };
  }
  if (text(bytes, 0, 4) === 'RIFF' && text(bytes, 8, 4) === 'WEBP') {
    const out: Piece[] = [];
    let o = 12;
    while (o + 8 <= bytes.length) {
      const size = u32le(bytes, o + 4);
      const end = o + 8 + size + (size & 1);
      out.push({ name: text(bytes, o, 4), start: o, end: Math.min(end, bytes.length) });
      o = end;
    }
    return { kind: 'webp', pieces: out };
  }
  if (bytes[0] === 0xff && bytes[1] === 0xd8) {
    const out: Piece[] = [];
    let o = 2;
    while (o + 4 <= bytes.length && bytes[o] === 0xff) {
      const marker = bytes[o + 1] ?? 0;
      if (marker === 0xda) break; // start of scan: the rest is image data
      const end = o + 2 + (((bytes[o + 2] ?? 0) << 8) | (bytes[o + 3] ?? 0));
      out.push({ name: `FF${marker.toString(16).toUpperCase()}`, start: o, end });
      o = end;
    }
    out.push({ name: 'SCAN', start: o, end: bytes.length });
    return { kind: 'jpeg', pieces: out };
  }
  return null;
}

/** JPEG segments that carry metadata: EXIF/XMP (APP1), IPTC and others (APP3 to APP13, APP15), comments. */
const isJpegMetadata = (name: string) => {
  const marker = parseInt(name.slice(2), 16);
  return (
    marker === 0xe1 || (marker >= 0xe3 && marker <= 0xed) || marker === 0xef || marker === 0xfe
  );
};

const isMetadata = (kind: string, name: string) =>
  kind === 'png'
    ? PNG_METADATA.has(name)
    : kind === 'webp'
      ? WEBP_METADATA.has(name)
      : isJpegMetadata(name);

/** Names of the metadata chunks or segments in the file (empty for a clean file or an unknown format). */
export function findMetadata(bytes: Uint8Array): string[] {
  const parsed = pieces(bytes);
  if (!parsed) return [];
  return [
    ...new Set(parsed.pieces.filter((p) => isMetadata(parsed.kind, p.name)).map((p) => p.name)),
  ];
}

/** A local folder path or user home anywhere in the bytes, for example `/home/name/` or `C:\Users\`. */
export function findLocalPath(bytes: Uint8Array): string | null {
  const raw = Array.from(bytes, (b) => String.fromCharCode(b)).join('');
  const match =
    /(\/home\/[A-Za-z0-9._-]+|\/Users\/[A-Za-z0-9._ -]+|[A-Za-z]:\\(?:Users|Documents)[^\0]*)/.exec(
      raw,
    );
  return match ? match[0].slice(0, 60) : null;
}

/** The same file without metadata. Whole chunks are removed, so pixels and colour data stay byte for byte. */
export function stripMetadata(bytes: Uint8Array): Uint8Array {
  const parsed = pieces(bytes);
  if (!parsed) return bytes;
  const kept = parsed.pieces.filter((p) => !isMetadata(parsed.kind, p.name));
  if (kept.length === parsed.pieces.length) return bytes;
  const header = parsed.kind === 'png' ? 8 : parsed.kind === 'webp' ? 12 : 2;
  const parts = [bytes.slice(0, header), ...kept.map((p) => bytes.slice(p.start, p.end))];
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let o = 0;
  for (const part of parts) {
    out.set(part, o);
    o += part.length;
  }
  if (parsed.kind === 'webp') {
    // The container size counts everything after the first eight bytes; the extended header lists which
    // metadata chunks exist, so those flags (EXIF 0x08, XMP 0x04) are cleared as well.
    new DataView(out.buffer).setUint32(4, out.length - 8, true);
    if (text(out, 12, 4) === 'VP8X') out[20] = (out[20] ?? 0) & ~0x0c;
  }
  return out;
}
