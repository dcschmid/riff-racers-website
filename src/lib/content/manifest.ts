/**
 * Renders docs/asset-manifest.md: every image the site ships, what it shows, where it comes from, whether it
 * may be used, and what is not available. Generated from `src/content` and the real files, so it cannot drift.
 * Pure: the same content and files always give the same text. Regenerate with `pnpm run content:register`.
 */
import { publicEntries } from './public';
import type { ContentSet, Entry } from './schemas';

export interface FileInfo {
  readonly bytes: number;
  readonly width: number;
  readonly height: number;
  readonly sha256: string;
}

const esc = (text: string) => text.replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();
const kb = (bytes: number) => `${Math.round(bytes / 1024)} KB`;

/** Content that is deliberately not published, with the reason. The part about karts is derived below. */
const NOT_PUBLISHED: readonly { what: string; why: string }[] = [
  {
    what: 'Long driver biographies, relationships, quotes, goals and weaknesses',
    why: "The owner's draft calls them proposals that are not canon yet; the owner chose the short biography only (2026-11-29).",
  },
  {
    what: 'Driver animations and motion clips',
    why: 'The game has them, but none is approved for the website.',
  },
  {
    what: 'Driver statistics, rivalries and personality traits',
    why: 'No verified source; omitted on purpose.',
  },
  {
    what: 'Video and trailers',
    why: 'Six trailers exist as YouTube embeds in the BrimFrame devlog. The owner chose no video for now (2026-11-29), so the media page and the press kit show none and fake none.',
  },
  {
    what: 'The twelve driver portraits as press downloads',
    why: 'The owner approved the logo, the key art and the screenshots for download, not the portraits, because the driver art is still a work in progress (2026-11-29).',
  },
  {
    what: 'Artwork from a later redesign of the drivers or karts',
    why: 'The game docs record no such redesign; the portraits show the current models.',
  },
];

/** Which pages use an image, from the records that point at it. */
function usedBy(set: ContentSet, mediaId: string): string[] {
  const out: string[] = [];
  for (const d of set.drivers) if (d.data.media === mediaId) out.push(`drivers/${d.id}`);
  for (const k of set.karts) if (k.data.media === mediaId) out.push(`karts/${k.id}`);
  for (const t of set.tracks) {
    if (t.data.media === mediaId) out.push(`tracks/${t.id}`);
    if (t.data.gallery.includes(mediaId)) out.push(`tracks/${t.id} (gallery)`);
  }
  for (const w of set.worlds) if (w.data.media.includes(mediaId)) out.push(`worlds/${w.id}`);
  return out;
}

export function renderAssetManifest(set: ContentSet, files: ReadonlyMap<string, FileInfo>): string {
  const out: string[] = [];
  const line = (text = '') => out.push(text);
  const media = publicEntries(set, 'media');

  line('# Asset manifest');
  line();
  line(
    '> Generated from `src/content` and the files in `src/assets` by `pnpm run content:register`. Do not edit by hand: change the content and regenerate.',
  );
  line();
  line(
    'Every image the site ships has a `media` record with its source, licence and the owner approval, and a driver or kart can only use an image that shows it. This manifest lists them, shows which drivers and karts have images and records what is **not** available. How to add or replace an image: [docs/content.md](content.md).',
  );
  line();

  // --- coverage ----------------------------------------------------------------------------------
  const drivers = publicEntries(set, 'drivers');
  const karts = publicEntries(set, 'karts');
  line(`## Drivers and karts (${drivers.length} drivers, ${karts.length} karts)`);
  line();
  line('| Driver | Portrait | Kart | Kart image |');
  line('| --- | --- | --- | --- |');
  for (const d of drivers) {
    const kart = karts.find((k) => k.data.driver === d.id);
    const kartImage = kart?.data.media ? `\`${kart.data.media}\`` : '**not available**';
    line(
      `| ${esc(d.data.name)} | ${d.data.media ? `\`${d.data.media}\`` : '**not available**'} | ${kart ? esc(kart.data.name) : '**no kart**'} | ${kartImage} |`,
    );
  }
  line();

  // --- images ------------------------------------------------------------------------------------
  line(`## Images (${media.length})`);
  line();
  line(
    '| Id | Category | File | Shows | Pixels | Size | Licence | Approved | Press | Context | Sources | Used by |',
  );
  line('| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
  const row = (m: Entry<'media'>) => {
    const f = files.get(m.data.file);
    const shows = m.data.shows
      ? [
          m.data.shows.driver && `driver ${m.data.shows.driver}`,
          m.data.shows.kart && `kart ${m.data.shows.kart}`,
        ]
          .filter(Boolean)
          .join(', ')
      : '-';
    const a = m.data.approval;
    const press = m.data.press ? `${m.data.press.by}, ${m.data.press.on}` : 'no';
    const context = m.data.context ? esc(m.data.context) : 'not stated';
    return `| \`${m.id}\` | ${m.data.category} | ${[m.data.file, ...(m.data.exports ?? [])].map((name) => `\`${name}\``).join(', ')} | ${shows} | ${f ? `${f.width} x ${f.height}` : '**missing**'} | ${f ? kb(f.bytes) : '-'} | ${m.data.license} | ${a ? `${a.by}, ${a.on}, ${a.scope}` : '**none**'} | ${press} | ${context} | ${m.data.sources.map((s) => `\`${s}\``).join(', ')} | ${usedBy(set, m.id).join(', ') || 'page code'} |`;
  };
  for (const m of media) line(row(m));
  line();

  // --- press downloads ---------------------------------------------------------------------------
  const pressed = media.filter((m) => m.data.press);
  line(`## Press kit downloads (${pressed.length})`);
  line();
  line(
    'The originals of the images the owner approved as downloads, served unchanged from `/press-kit/files/` with a `SHA256SUMS.txt`. The driver portraits and the link-preview card are not offered.',
  );
  line();
  line('| Download | Category | SHA-256 |');
  line('| --- | --- | --- |');
  for (const m of pressed) {
    const f = files.get(m.data.file);
    const extension = (m.data.file.split('.').pop() ?? '').toLowerCase().replace('jpeg', 'jpg');
    line(
      `| \`riffcharged-racing-${m.id}.${extension}\` | ${m.data.category} | \`${f?.sha256 ?? 'missing'}\` |`,
    );
  }
  line();

  // --- not available -----------------------------------------------------------------------------
  line('## Not available or not published');
  line();
  line('| What | Why |');
  line('| --- | --- |');
  const kartsWithout = karts.filter((k) => !k.data.media);
  if (kartsWithout.length > 0)
    line(
      `| Images of ${kartsWithout.length} of ${karts.length} karts (${kartsWithout.map((k) => esc(k.data.name)).join(', ')}) | The game repository has only concept references without a licence statement. The owner chose to list the karts without images until renderings are supplied or approved (2026-11-29). |`,
    );
  for (const item of NOT_PUBLISHED) line(`| ${esc(item.what)} | ${esc(item.why)} |`);
  line();
  return out.join('\n') + '\n';
}
