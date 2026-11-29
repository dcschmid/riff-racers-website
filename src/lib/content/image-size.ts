/**
 * Pixel size of a PNG, WebP or JPEG file from its bytes, without a dependency. Used by the asset manifest and
 * its tests, so "properly sized" and "consistent composition" are checked against the real files. Pure.
 */
export interface ImageSize {
  readonly width: number;
  readonly height: number;
  readonly format: 'png' | 'webp' | 'jpeg';
}

const u16le = (b: Uint8Array, o: number) => (b[o] ?? 0) | ((b[o + 1] ?? 0) << 8);
const u24le = (b: Uint8Array, o: number) => u16le(b, o) | ((b[o + 2] ?? 0) << 16);
const u32be = (b: Uint8Array, o: number) =>
  (((b[o] ?? 0) << 24) | ((b[o + 1] ?? 0) << 16) | ((b[o + 2] ?? 0) << 8) | (b[o + 3] ?? 0)) >>> 0;
const ascii = (b: Uint8Array, o: number, n: number) => String.fromCharCode(...b.slice(o, o + n));

export function imageSize(bytes: Uint8Array): ImageSize | null {
  // PNG: signature, then the IHDR chunk holds width and height as big-endian 32-bit numbers.
  if (bytes[0] === 0x89 && ascii(bytes, 1, 3) === 'PNG')
    return { width: u32be(bytes, 16), height: u32be(bytes, 20), format: 'png' };

  // WebP: RIFF container; the first chunk says which flavour it is.
  if (ascii(bytes, 0, 4) === 'RIFF' && ascii(bytes, 8, 4) === 'WEBP') {
    const chunk = ascii(bytes, 12, 4);
    if (chunk === 'VP8X')
      return { width: 1 + u24le(bytes, 24), height: 1 + u24le(bytes, 27), format: 'webp' };
    if (chunk === 'VP8 ')
      return {
        width: u16le(bytes, 26) & 0x3fff,
        height: u16le(bytes, 28) & 0x3fff,
        format: 'webp',
      };
    if (chunk === 'VP8L') {
      const bits = u32be(
        new Uint8Array([bytes[24] ?? 0, bytes[23] ?? 0, bytes[22] ?? 0, bytes[21] ?? 0]),
        0,
      );
      return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1, format: 'webp' };
    }
    return null;
  }

  // JPEG: walk the segments to the first start-of-frame marker.
  if (bytes[0] === 0xff && bytes[1] === 0xd8) {
    let o = 2;
    while (o + 9 < bytes.length) {
      if (bytes[o] !== 0xff) return null;
      const marker = bytes[o + 1] ?? 0;
      const length = ((bytes[o + 2] ?? 0) << 8) | (bytes[o + 3] ?? 0);
      const isFrame = marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker);
      if (isFrame)
        return {
          height: ((bytes[o + 5] ?? 0) << 8) | (bytes[o + 6] ?? 0),
          width: ((bytes[o + 7] ?? 0) << 8) | (bytes[o + 8] ?? 0),
          format: 'jpeg',
        };
      o += 2 + length;
    }
  }
  return null;
}
