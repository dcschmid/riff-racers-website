import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { imageSize } from '../src/lib/content/image-size';
import { REPO_ROOT, loadContentFromDisk, loadFileInfo } from '../src/lib/content/load-raw';
import { renderAssetManifest } from '../src/lib/content/manifest';
import { publicEntries } from '../src/lib/content/public';

const file = join(REPO_ROOT, 'docs/asset-manifest.md');
const { set } = loadContentFromDisk();
const files = loadFileInfo(set);
const generated = renderAssetManifest(set, files);

describe('docs/asset-manifest.md', () => {
  // `pnpm run content:register` sets UPDATE_REGISTER=1 and rewrites the file instead of comparing.
  if (process.env.UPDATE_REGISTER === '1') {
    it('is regenerated', () => {
      writeFileSync(file, generated);
      expect(generated.length).toBeGreaterThan(500);
    });
  } else {
    it('is up to date with the content (run `pnpm run content:register` if this fails)', () => {
      expect(readFileSync(file, 'utf8')).toBe(generated);
    });
  }

  it('is deterministic and lists every published image', () => {
    expect(renderAssetManifest(set, loadFileInfo(set))).toBe(generated);
    for (const m of publicEntries(set, 'media')) expect(generated).toContain(`\`${m.id}\``);
  });

  it('records the missing kart images and the content that is not published', () => {
    expect(set.karts.every((k) => !k.data.media)).toBe(true);
    expect(generated).toContain(`Images of ${set.karts.length} of ${set.karts.length} karts`);
    expect(generated).toContain('Long driver biographies');
    expect(generated).toContain('Driver statistics, rivalries and personality traits');
    expect(generated).not.toContain('**missing**');
  });
});

describe('the images on disk', () => {
  it('every published image exists and has a readable pixel size', () => {
    for (const m of publicEntries(set, 'media')) {
      const info = files.get(m.data.file);
      expect(info, m.id).toBeDefined();
      expect(info!.width, m.id).toBeGreaterThan(0);
      expect(info!.height, m.id).toBeGreaterThan(0);
    }
  });

  it('shows the twelve driver portraits in one size and one composition, each under 300 KB', () => {
    const portraits = publicEntries(set, 'drivers').map((d) =>
      files.get(set.media.find((m) => m.id === d.data.media)!.data.file)!,
    );
    expect(portraits).toHaveLength(12);
    for (const p of portraits) {
      expect([p.width, p.height]).toEqual([384, 512]);
      expect(p.bytes).toBeLessThan(300 * 1024);
    }
  });

  it('has no duplicated image: no two files share their content', () => {
    const seen = new Map<string, string>();
    for (const m of set.media) {
      const hash = files.get(m.data.file)?.sha256;
      if (!hash) continue;
      expect(seen.get(hash), `${m.id} duplicates ${seen.get(hash)}`).toBeUndefined();
      seen.set(hash, m.id);
    }
  });

  it('keeps every captured and rendered image under a size budget', () => {
    // The brand originals (banner, logo) are large masters; Astro turns them into small responsive variants
    // and never ships the original, so the budget is for the images that are shown as they are.
    for (const m of set.media.filter((x) => !x.data.file.startsWith('brand/')))
      expect(files.get(m.data.file)!.bytes, m.id).toBeLessThan(600 * 1024);
  });
});

describe('imageSize', () => {
  it('reads PNG, WebP and JPEG files of the project', () => {
    const read = (relative: string) =>
      imageSize(readFileSync(join(REPO_ROOT, 'src/assets', relative)));
    expect(read('media/drivers/mika-blaze.png')).toEqual({
      width: 384,
      height: 512,
      format: 'png',
    });
    expect(read('media/tracks/iron-chorus.webp')?.format).toBe('webp');
    expect(
      read('devlog/2026-12-first-public-alpha/riff-racers-alpha-trailer-poster.jpg')?.format,
    ).toBe('jpeg');
    expect(read('brand/riffcharged-racing-social-card.png')).toEqual({
      width: 1200,
      height: 630,
      format: 'png',
    });
  });

  it('refuses something that is not an image', () => {
    expect(imageSize(new TextEncoder().encode('not an image at all, just text'))).toBeNull();
    expect(imageSize(new Uint8Array())).toBeNull();
  });

  it('reads a hand-made lossy and lossless WebP header', () => {
    const lossy = new Uint8Array(40);
    lossy.set(new TextEncoder().encode('RIFF'), 0);
    lossy.set(new TextEncoder().encode('WEBPVP8 '), 8);
    lossy[26] = 0x40;
    lossy[27] = 0x01; // width 320
    lossy[28] = 0xf0;
    lossy[29] = 0x00; // height 240
    expect(imageSize(lossy)).toEqual({ width: 320, height: 240, format: 'webp' });
    const lossless = new Uint8Array(40);
    lossless.set(new TextEncoder().encode('RIFF'), 0);
    lossless.set(new TextEncoder().encode('WEBPVP8L'), 8);
    // 14 bits width-1 and 14 bits height-1, packed little-endian after the 0x2f signature byte
    const bits = 99 | (49 << 14); // 100 x 50
    lossless[21] = bits & 0xff;
    lossless[22] = (bits >> 8) & 0xff;
    lossless[23] = (bits >> 16) & 0xff;
    lossless[24] = (bits >> 24) & 0xff;
    expect(imageSize(lossless)).toEqual({ width: 100, height: 50, format: 'webp' });
  });
});

describe('press kit downloads', () => {
  const pressed = publicEntries(set, 'media').filter((m) => m.data.press);

  it('offers exactly the logo, the key art and the screenshots, and no portrait or card', () => {
    expect(new Set(pressed.map((m) => m.data.category))).toEqual(
      new Set(['logo', 'key-art', 'screenshot']),
    );
    expect(pressed).toHaveLength(23);
    expect(
      publicEntries(set, 'media').filter(
        (m) => ['character', 'social-card'].includes(m.data.category) && m.data.press,
      ),
    ).toEqual([]);
    expect(generated).toContain('## Press kit downloads (23)');
  });

  it('serves the unchanged original: same bytes as the source, clean, and the checksum matches', async () => {
    const { readPressFile, renderChecksums } = await import('../src/lib/press');
    const served = pressed.map(readPressFile);
    for (const file of served) {
      const source = readFileSync(join(REPO_ROOT, 'src/assets', file.entry.data.file));
      expect(Buffer.from(file.bytes).equals(source), `${file.name} is not the original`).toBe(true);
      expect(file.sha256, file.name).toBe(files.get(file.entry.data.file)!.sha256);
      expect(file.name).toMatch(/^riffcharged-racing-[a-z0-9-]+\.(png|webp|jpg)$/);
    }
    expect(new Set(served.map((f) => f.name)).size).toBe(served.length);
    const sums = renderChecksums(served);
    for (const line of sums.trim().split('\n'))
      expect(line).toMatch(/^[0-9a-f]{64} {2}riffcharged-racing-[a-z0-9-]+\.(png|webp|jpg)$/);
    expect(sums.trim().split('\n')).toHaveLength(23);
  });

  it('refuses a record that points outside the asset folder', async () => {
    const { readPressFile } = await import('../src/lib/press');
    const bad = { ...pressed[0]!, data: { ...pressed[0]!.data, file: '../package.json' } };
    expect(() => readPressFile(bad)).toThrow(/outside the asset folder|unsupported/);
  });
});
