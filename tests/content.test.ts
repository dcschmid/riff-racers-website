import { extensionOf } from '../src/lib/content/markdown';
import { parsePostText } from '../src/lib/content/post-text';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROUTES } from '../src/config/routes';
import { describeRelease, formatDate } from '../src/lib/content/release-text';
import {
  expandRichText,
  hasStrayBraces,
  parseRichText,
  plainText,
} from '../src/lib/content/rich-text';
import {
  currentRelease,
  isPhaseAvailable,
  listPublicPages,
  publicEntries,
  showsVersion,
} from '../src/lib/content/public';
import {
  defaultContext,
  formatIssues,
  loadContentFromDisk,
  REPO_ROOT,
  validateContentOnDisk,
} from '../src/lib/content/load-raw';
import { driverDescription } from '../src/lib/content/driver-meta';
import { isPublic, validateContent } from '../src/lib/content/rules';
import type { Issue } from '../src/lib/content/rules';
import { COLLECTIONS, SCHEMAS, releaseSchema } from '../src/lib/content/schemas';
import { parseWorlds } from '../src/lib/tokens';
import { buildRoadmap } from '../src/lib/content/roadmap';
import { baseRaw, build, ctx } from './support/content-fixtures';
import type { Overrides } from './support/content-fixtures';

const codes = (issues: readonly Issue[]) => [...new Set(issues.map((i) => i.code))].sort();
const check = (overrides: Overrides = {}) => validateContent(build(overrides), ctx);
const AVAILABLE = {
  state: 'available',
  version: '0.1.0',
  buildId: 'abc123',
  releaseDate: '2026-12-01',
  dateSource: 'ok-source',
  evidence: ['ok-source'],
  platforms: [
    { platform: 'windows', distribution: 'itch-io', availability: 'available', link: 'itch-io' },
  ],
};

describe('the fixtures themselves', () => {
  it('start from a valid set, so every failure below is caused by the change under test', () => {
    expect(formatIssues(check())).toBe('');
  });
});

describe('the real content', () => {
  const { set, issues } = validateContentOnDisk();

  it('has no schema or rule problems', () => {
    expect(formatIssues(issues)).toBe('');
  });

  it('has an entry directory for every collection', () => {
    for (const collection of COLLECTIONS)
      expect(existsSync(join(REPO_ROOT, 'src/content', collection)), collection).toBe(true);
  });

  it('traces every published entry to at least one verified source', () => {
    const verified = new Set(
      set.sources.filter((s) => s.data.status === 'verified').map((s) => s.id),
    );
    let checked = 0;
    for (const collection of COLLECTIONS) {
      if (collection === 'sources') continue;
      for (const entry of set[collection] as readonly {
        id: string;
        data: { sources: readonly string[] };
      }[]) {
        if (!isPublic(collection, entry.data as never)) continue;
        checked++;
        expect(entry.data.sources.length, `${collection}/${entry.id}`).toBeGreaterThan(0);
        for (const s of entry.data.sources)
          expect(verified.has(s), `${collection}/${entry.id} cites ${s}`).toBe(true);
      }
    }
    expect(checked).toBeGreaterThan(30);
  });

  it('keeps the unverified claims in the register as blocked, never published', () => {
    const blocked = set.sources.filter((s) => s.data.status === 'blocked').map((s) => s.id);
    expect(blocked.sort()).toEqual([
      'browser-build-availability',
      'release-dates',
      'steam-availability',
    ]);
  });

  it('publishes the twelve approved drivers in game order, each with its owner-supplied profile', () => {
    const drivers = publicEntries(set, 'drivers');
    expect(drivers.map((d) => d.data.name)).toEqual([
      'Mika Blaze',
      'Daniel Stormforge',
      'Tex Rivers',
      'Nia Solara',
      'Rhythm Kaur',
      'Zoe Volt',
      'Jax Monroe',
      'Luca Moretti',
      'Leo Cruz',
      'Sage Chen',
      'Valen Koa',
      'Imani Reed',
    ]);
    for (const d of drivers) {
      // Daniel Stormforge joined with 0.3.1-alpha.1; the others keep the names and profiles of 2026-11-29.
      const newcomer = d.id === 'daniel-stormforge';
      expect(d.data.sources, d.id).toContain(
        newcomer ? 'owner-meet-the-drivers-order' : 'owner-roster-approval',
      );
      if (!newcomer) expect(d.data.sources, d.id).toContain('owner-driver-profiles');
      expect(d.data.gameId, d.id).toMatch(/^[a-z]+_[a-z]+$/);
      expect(d.data.genre, d.id).toBeTruthy();
      expect(d.data.summary, d.id).toBeTruthy();
      expect(d.data.media, d.id).toBe(`driver-${d.id}`);
    }
    // The nicknames as the game shows them in the driver selection (game/content/driver_bios.lua, checked 2026-12-31).
    expect(drivers.map((d) => d.data.epithet)).toEqual([
      'The Headliner',
      'The Steel Composer',
      'The Long-Haul Fox',
      'The Corner Artist',
      'The Choreographer',
      'The Bassline',
      'The Rebel',
      'The Stylist',
      'The Crowd Favorite',
      'The Quiet Line',
      'The Heartbeat',
      'The Groove Strategist',
    ]);
  });

  it('shows each driver portrait only with provenance, all rights reserved and the owner approval', () => {
    for (const d of publicEntries(set, 'drivers')) {
      const m = set.media.find((x) => x.id === d.data.media);
      expect(m, d.id).toBeDefined();
      expect(m!.data.license, d.id).toBe('owner-supplied');
      expect(m!.data.approval?.by, d.id).toBe('owner');
      expect(m!.data.sources, d.id).toContain('game-driver-portraits');
      expect(m!.data.alt, d.id).toContain(d.data.name);
    }
  });

  const CURRENT_VERSION = currentRelease(set, 'alpha')?.data.version;

  it('tells captures of the available version from earlier ones by the build their context names', () => {
    const shots = publicEntries(set, 'media').filter((m) => m.data.category === 'screenshot');
    expect(CURRENT_VERSION).toBe('0.3.2-alpha');
    expect(shots.filter((m) => showsVersion(m, CURRENT_VERSION))).toHaveLength(43);
    expect(shots.filter((m) => !showsVersion(m, CURRENT_VERSION))).toHaveLength(0);
    // The next release turns all of them into earlier captures; without a release nothing is current.
    expect(shots.some((m) => showsVersion(m, '0.3.2-alpha.1') || showsVersion(m, undefined))).toBe(
      false,
    );
  });

  it('gives every published track a capture with provenance, the owner approval and a recorded source', () => {
    for (const t of publicEntries(set, 'tracks')) {
      const m = set.media.find((x) => x.id === t.data.media);
      expect(m, t.id).toBeDefined();
      expect(m!.data.approval?.by, t.id).toBe('owner');
      expect(m!.data.provenance, t.id).toMatch(/Screenshot of the running game/);
      expect(showsVersion(m!, CURRENT_VERSION), t.id).toBe(true);
      expect(m!.data.sources, t.id).toContain('captures-0-3-2-alpha');
      expect(m!.data.alt, t.id).toContain(t.data.name.split(' ')[0]);
    }
  });

  // The names, the order and the game ids of the five tracks, as the game's own registry
  // (game/content/tracks.json, checked 2026-11-29) states them. The devlog article "Into the Cathedral" is
  // about the track the game calls "Cathedral Circuit"; the game's name is the one shown.
  const GAME_TRACKS = [
    ['iron-chorus', 'Iron Chorus', 'iron_chorus', 2],
    ['razorline-riot', 'Razorline Riot', 'razorline_riot', 4],
    ['cathedral-circuit', 'Cathedral Circuit', 'cathedral_of_ash', 3],
    ['thunderforge', 'Thunderforge', 'machine_reign', 4],
    ['frostfire-run', 'Frostfire Run', 'frostfire_run', 5],
  ] as const;

  it('publishes the five Metal World tracks with the game names, order, ids and difficulty', () => {
    const tracks = publicEntries(set, 'tracks').filter((t) => t.data.world === 'metal-world');
    expect(tracks.map((t) => [t.id, t.data.name, t.data.gameId, t.data.difficulty])).toEqual(
      GAME_TRACKS.map((t) => [...t]),
    );
    expect(tracks.map((t) => t.data.order)).toEqual([1, 2, 3, 4, 5]);
  });

  it('gives every track a complete, sourced profile: summary, setting, sections, a lead capture and captures of the current version only', () => {
    for (const t of publicEntries(set, 'tracks')) {
      expect(t.data.summary.length, t.id).toBeGreaterThanOrEqual(50);
      expect(t.data.summary.length, t.id).toBeLessThanOrEqual(160);
      expect(t.data.setting, t.id).toBeTruthy();
      expect(t.data.sections.length, t.id).toBeGreaterThanOrEqual(5);
      // The changelog of 0.3.0-alpha.1 promises at least this much on every track.
      expect(t.data.shortcuts.length, t.id).toBeGreaterThanOrEqual(2);
      expect(t.data.jumps.length, t.id).toBeGreaterThanOrEqual(2);
      expect(t.data.hazards.length, t.id).toBeGreaterThanOrEqual(4);
      expect(t.data.pitLane, t.id).toBeDefined();
      // The long profile (decision 89): every named part is explained, and the lap comes with weather and tips.
      expect(t.data.story.length, t.id).toBeGreaterThanOrEqual(2);
      expect(t.data.weather, t.id).toBeTruthy();
      expect(t.data.tips.length, t.id).toBeGreaterThanOrEqual(3);
      const parts = [
        ...t.data.sections,
        ...t.data.shortcuts,
        ...t.data.jumps,
        ...t.data.hazards,
        t.data.pitLane!,
      ];
      for (const part of parts) expect(part.note, `${t.id}: ${part.name}`).toBeTruthy();
      // Lengths, heights, speeds and times change between builds, so no text states a figure.
      const texts = [...t.data.story, ...t.data.tips, t.data.weather, ...parts.map((p) => p.note)];
      for (const text of texts) expect(text, t.id).not.toMatch(/\d/);
      expect(t.data.media, t.id).toBeTruthy();
      const shown = t.data.gallery.map((id) => set.media.find((m) => m.id === id)!);
      const current = shown.filter((m) => showsVersion(m, CURRENT_VERSION));
      expect(current.length, t.id).toBeGreaterThanOrEqual(6);
      expect(shown.length - current.length, t.id).toBe(0);
      expect(new Set([t.data.media, ...t.data.gallery]).size, t.id).toBe(t.data.gallery.length + 1);
      expect(t.data.description, t.id).toContain('Riffcharged Racing');
      expect(t.data.hook, t.id).toBeTruthy();
      expect(t.data.sources, t.id).toContain('game-tracks-registry');
      expect(t.data.sources, t.id).toContain('game-world-track-docs');
    }
  });

  it('lists every track page with its own meta description, and falls back to the summary without one', () => {
    const pages = listPublicPages(set).filter((p) => p.path.includes('/tracks/'));
    const tracks = publicEntries(set, 'tracks');
    expect(pages.map((p) => p.description).sort()).toEqual(
      tracks.map((t) => t.data.description).sort(),
    );
    const plain = {
      ...set,
      tracks: set.tracks.map((t) => ({ ...t, data: { ...t.data, description: undefined } })),
    };
    const fallback = listPublicPages(plain).filter((p) => p.path.includes('/tracks/'));
    expect(fallback.map((p) => p.description).sort()).toEqual(
      tracks.map((t) => t.data.summary).sort(),
    );
  });

  it('has unique part names inside a track and unique track summaries', () => {
    const summaries = new Set<string>();
    for (const t of publicEntries(set, 'tracks')) {
      for (const list of ['sections', 'hazards', 'jumps', 'shortcuts'] as const) {
        const names = t.data[list].map((p) => p.name);
        expect(new Set(names).size, `${t.id} ${list}`).toBe(names.length);
      }
      expect(summaries.has(t.data.summary), t.id).toBe(false);
      summaries.add(t.data.summary);
    }
  });

  it('shows every track capture with provenance, the owner approval and a recorded source', () => {
    for (const t of publicEntries(set, 'tracks')) {
      for (const id of [t.data.media!, ...t.data.gallery]) {
        const m = set.media.find((x) => x.id === id)!;
        expect(m, `${t.id} ${id}`).toBeDefined();
        expect(m.data.approval?.by, id).toBe('owner');
        expect(
          m.data.sources.some(
            (s) => s.startsWith('devlog-captures-') || s.startsWith('captures-0-3-'),
          ),
          id,
        ).toBe(true);
        expect(m.data.alt, id).toContain(t.data.name.split(' ')[0]);
        expect(m.data.alt.length, id).toBeGreaterThan(40);
      }
    }
  });

  it('gives every track its own overview map: a track-map image with the owner approval, a recorded source and alt text that names the track', () => {
    const used = new Set<string>();
    for (const t of publicEntries(set, 'tracks')) {
      const m = set.media.find((x) => x.id === t.data.map);
      expect(m, t.id).toBeDefined();
      expect(m!.data.category, t.id).toBe('track-map');
      expect(m!.data.approval?.by, t.id).toBe('owner');
      expect(m!.data.sources, t.id).toContain('captures-0-3-2-alpha');
      expect(showsVersion(m!, CURRENT_VERSION), t.id).toBe(true);
      expect(m!.data.press, t.id).toBeUndefined();
      expect(m!.data.alt, t.id).toContain(t.data.name.split(' ')[0]);
      expect(m!.data.alt.length, t.id).toBeGreaterThan(40);
      expect(used.has(m!.id), `${t.id} reuses ${m!.id}`).toBe(false);
      used.add(m!.id);
    }
  });

  it('gives every driver one link-preview card, drawn from the portrait and naming the driver', () => {
    const cards = publicEntries(set, 'media').filter((m) => m.data.category === 'social-card');
    for (const d of publicEntries(set, 'drivers')) {
      const own = cards.filter((m) => m.data.shows?.driver === d.id);
      expect(own, d.id).toHaveLength(1);
      expect(own[0]!.data.derivedFrom, d.id).toBe(d.data.media);
      expect(own[0]!.data.alt, d.id).toContain(
        d.data.epithet ? `${d.data.name}, ${d.data.epithet}` : d.data.name,
      );
      expect(own[0]!.data.press, d.id).toBeUndefined();
    }
  });

  it('refuses a map that is not a track-map, one map for two tracks, and a track-map that no track uses', () => {
    const MAP = (extra = {}) => ({
      ...baseRaw().media.shot,
      order: 2,
      file: 'media/shot.webp',
      category: 'track-map',
      alt: 'Track One from above at an angle: a long loop of track through a dark industrial site.',
      ...extra,
    });
    const tracks = (one: object, two: object = {}) => ({
      'track-one': { ...baseRaw().tracks['track-one'], ...one },
      'track-two': { ...baseRaw().tracks['track-two'], ...two },
    });
    // The valid case.
    expect(check({ media: { 'map-one': MAP() }, tracks: tracks({ map: 'map-one' }) })).toEqual([]);
    // A screenshot used as a map.
    expect(codes(check({ tracks: tracks({ map: 'shot' }) }))).toContain('track-map');
    // One map for two tracks.
    expect(
      codes(
        check({
          media: { 'map-one': MAP() },
          tracks: tracks({ map: 'map-one' }, { map: 'map-one' }),
        }),
      ),
    ).toContain('media-reused');
    // A track-map that belongs to no track.
    expect(codes(check({ media: { 'map-one': MAP() } }))).toContain('track-map');
    // A map that does not exist.
    expect(codes(check({ tracks: tracks({ map: 'nope' }) }))).toContain('ref-missing');
    // The same goes for the image of the link preview.
    expect(codes(check({ tracks: tracks({ preview: 'nope' }) }))).toContain('ref-missing');
  });

  it('does not describe layout changes as shipped: no redesign, rebuild or sprint wording in public track text', () => {
    const text = JSON.stringify(publicEntries(set, 'tracks').map((t) => t.data));
    expect(text).not.toMatch(/redesign|rebuil|sprint|v2|polish/i);
  });

  it('gives a further world its own pages without any code change, and never a draft one', () => {
    const second = {
      worlds: {
        'world-two': {
          publish: 'published',
          order: 2,
          name: 'World Two',
          genre: 'Funk',
          summary: 'The second world.',
          description:
            'World Two is the second world, with tracks that each have their own genre flavour.',
          sources: ['ok-source'],
        },
      },
      tracks: {
        'other-track': {
          publish: 'published',
          order: 1,
          world: 'world-two',
          name: 'Other Track',
          genre: 'Funk',
          summary:
            'A track of the second world, written long enough to be a real meta description.',
          sources: ['ok-source'],
        },
      },
    };
    const paths = (overrides: Parameters<typeof build>[0]) =>
      listPublicPages(build(overrides)).map((p) => p.path);
    expect(paths(second)).toEqual(
      expect.arrayContaining(['/worlds/world-two/', '/worlds/world-two/tracks/other-track/']),
    );
    const draftWorld = {
      ...second,
      worlds: { 'world-two': { ...second.worlds['world-two'], publish: 'draft' } },
    };
    expect(paths(draftWorld)).not.toContain('/worlds/world-two/tracks/other-track/');
    expect(paths(draftWorld)).not.toContain('/worlds/world-two/');
  });

  // The twelve fixed driver and kart pairs as the game's registry (game/content/racers.json, checked 2026-12-31)
  // states them: driver id, kart id, the kart's display name and its game id.
  const GAME_PAIRS = [
    ['mika-blaze', 'hard-rock-kart', 'Hard Rock Kart', 'hard_rock_kart'],
    ['daniel-stormforge', 'iron-valkyrie', 'The Iron Valkyrie', 'iron_valkyrie'],
    ['tex-rivers', 'backroad-kart', 'Backroad Kart', 'backroad_kart'],
    ['nia-solara', 'indie-pop-kart', 'Indie Pop Kart', 'indie_pop_kart'],
    ['rhythm-kaur', 'dance-fusion-kart', 'Dance Fusion Kart', 'dance_fusion_kart'],
    ['zoe-volt', 'drum-bass-kart', 'Drum & Bass Kart', 'drum_bass_kart'],
    ['jax-monroe', 'punk-rock-kart', 'Punk Rock Kart', 'punk_rock_kart'],
    ['luca-moretti', 'italo-disco-kart', 'Italo Disco Kart', 'italo_disco_kart'],
    ['leo-cruz', 'latin-pop-kart', 'Latin Pop Kart', 'latin_pop_kart'],
    ['sage-chen', 'lofi-kart', 'Lo-fi Kart', 'lofi_kart'],
    ['valen-koa', 'percussion-kart', 'Percussion Kart', 'percussion_kart'],
    ['imani-reed', 'neo-soul-kart', 'Neo Soul Kart', 'neo_soul_kart'],
  ] as const;

  it('lists the twelve karts in roster order, each paired with its own driver as the game fixes it', () => {
    const karts = publicEntries(set, 'karts');
    expect(karts.map((k) => [k.data.driver, k.id, k.data.name, k.data.gameId])).toEqual(
      GAME_PAIRS.map((p) => [...p]),
    );
    expect(karts.map((k) => k.data.order)).toEqual(
      publicEntries(set, 'drivers').map((d) => d.data.order),
    );
    expect(new Set(karts.map((k) => k.data.driver)).size).toBe(12);
  });

  it('shows a capture of every kart from the current version, and publishes no kart text: none is approved', () => {
    for (const k of publicEntries(set, 'karts')) {
      expect(k.data.summary, k.id).toBeUndefined();
      expect(k.data.media, k.id).toBe(`kart-${k.id}`);
      const m = set.media.find((x) => x.id === k.data.media)!;
      expect(m.data.category, k.id).toBe('kart');
      expect(m.data.shows, k.id).toEqual({ kart: k.id });
      expect(m.data.alt, k.id).toContain(k.data.name);
      expect(showsVersion(m, CURRENT_VERSION), k.id).toBe(true);
      expect(m.data.press, k.id).toBeUndefined();
    }
  });

  it('gives every driver a unique portrait that shows them, and a page description of 50 to 160 characters', () => {
    const used = new Set<string>();
    for (const d of publicEntries(set, 'drivers')) {
      const media = set.media.find((m) => m.id === d.data.media)!;
      expect(media.data.shows, d.id).toEqual({ driver: d.id });
      expect(used.has(media.id), `${d.id} reuses ${media.id}`).toBe(false);
      used.add(media.id);
      const description = driverDescription(d.data);
      expect(description.length, d.id).toBeGreaterThanOrEqual(50);
      expect(description.length, d.id).toBeLessThanOrEqual(160);
    }
    expect(used.size).toBe(12);
  });

  it('keeps the lead of a driver short and gives every driver the same full profile from the approved sources', () => {
    for (const d of publicEntries(set, 'drivers')) {
      expect(d.data.summary!.length, d.id).toBeLessThanOrEqual(160);
      expect(d.data.story!.split('\n\n'), d.id).toHaveLength(3);
      for (const field of ['quote', 'style', 'strength', 'weakness', 'goal', 'computer'] as const)
        expect(d.data[field], `${d.id} ${field}`).toBeTruthy();
      expect(d.data.traits!.length, d.id).toBeGreaterThanOrEqual(3);
      expect(d.data.sources, d.id).toContain('owner-driver-profiles-en');
      expect(d.data.sources, d.id).toContain('game-ai-temperaments');
      // Driver and kart together first, then three pictures of the driver in the game.
      expect(d.data.gallery[0], d.id).toBe(`devlog-meet-the-drivers-${d.id}`);
      expect(d.data.gallery, d.id).toHaveLength(4);
    }
    for (const k of publicEntries(set, 'karts')) expect(k.data.look, k.id).toBeTruthy();
  });

  it('names the six pairs of the game, and every friendship and rivalry from both sides', () => {
    // game/content/foundation/rivalry.json, `seeds` (checked 2026-12-31).
    const pairs = [
      ['mika-blaze', 'jax-monroe'],
      ['daniel-stormforge', 'zoe-volt'],
      ['rhythm-kaur', 'leo-cruz'],
      ['nia-solara', 'imani-reed'],
      ['tex-rivers', 'valen-koa'],
      ['luca-moretti', 'sage-chen'],
    ];
    const pairOf = new Map(publicEntries(set, 'drivers').map((d) => [d.id, d.data.pair]));
    for (const [a, b] of pairs) {
      expect(pairOf.get(a!), a).toBe(b);
      expect(pairOf.get(b!), b).toBe(a);
    }
  });

  it('refuses a one-sided friendship, a pair that is not mutual and a picture that does not name the driver', () => {
    const driver = (order: number, extra: Record<string, unknown> = {}) => ({
      publish: 'published',
      order,
      name: `Driver ${order}`,
      sources: ['ok-source'],
      ...extra,
    });
    const grid = (...ids: string[]) => ids.map((id) => ({ driver: id, text: `About ${id}.` }));
    const both = (a: Record<string, unknown>, b: Record<string, unknown>) =>
      codes(check({ drivers: { a: driver(1, a), b: driver(2, b) } }));
    expect(both({ grid: grid('b'), pair: 'b' }, { grid: grid('a'), pair: 'a' })).toEqual([]);
    expect(both({ grid: grid('b') }, {})).toContain('driver-grid');
    expect(both({ grid: grid('a') }, {})).toContain('driver-grid');
    expect(both({ grid: grid('nobody') }, {})).toContain('ref-missing');
    expect(both({ grid: grid('b'), pair: 'b' }, { grid: grid('a') })).toContain('driver-grid');
    expect(both({ gallery: ['shot'] }, {})).toContain('media-subject');
    expect(both({ gallery: ['no-such-picture'] }, {})).toContain('ref-missing');
  });

  it('adds a thirteenth driver with their kart and pages from content alone, and never from a draft', () => {
    const extra = (publish: string) => ({
      media: {
        'portrait-thirteen': {
          ...baseRaw().media.shot,
          order: 2,
          file: 'media/shot.webp',
          alt: 'A thirteenth driver in a red race suit and helmet.',
          context: 'Render of the thirteenth driver.',
          shows: { driver: 'thirteenth' },
        },
      },
      drivers: {
        thirteenth: {
          publish,
          order: 1,
          name: 'Thirteenth Driver',
          media: 'portrait-thirteen',
          sources: ['ok-source'],
        },
      },
      karts: {
        'thirteenth-kart': {
          publish,
          order: 1,
          name: 'Thirteenth Kart',
          driver: 'thirteenth',
          sources: ['ok-source'],
        },
      },
    });
    expect(check(extra('published'))).toEqual([]);
    const pages = (publish: string) => listPublicPages(build(extra(publish))).map((p) => p.path);
    expect(pages('published')).toContain('/drivers/thirteenth/');
    expect(pages('draft')).not.toContain('/drivers/thirteenth/');
  });

  it('lists the seven built features, each in the Alpha, the one public release', () => {
    const features = publicEntries(set, 'features');
    expect(features.map((f) => f.id)).toEqual([
      'drift-boost',
      'boost-pads-ramps',
      'groove-amplify',
      'difficulty-tiers',
      'full-field',
      'local-coop',
      'keyboard-gamepad',
    ]);
    for (const f of features) {
      expect(f.data.availability, f.id).toBe('in-public-build');
      expect(f.data.release, f.id).toBe('alpha');
      expect(f.data.stage, f.id).toBe('built');
      expect(f.data.sources, f.id).toContain('alpha-scope');
      // Every feature is traced to a game source, never only to the brief or the owner's wording.
      expect(
        f.data.sources.some((id) => id.startsWith('game-')),
        f.id,
      ).toBe(true);
    }
  });

  it('never says online play exists, and states that co-op is local', () => {
    const text = JSON.stringify([...publicEntries(set, 'features'), ...publicEntries(set, 'copy')]);
    expect(text).not.toMatch(
      /online (play|race|multiplayer) (is|are) (available|supported|included)/i,
    );
    expect(text).not.toMatch(/rhythm (game|gameplay)/i);
    expect(publicEntries(set, 'features').find((f) => f.id === 'local-coop')?.data.summary).toMatch(
      /local only/,
    );
  });

  it('shows only the current Alpha as available, with its version, date and itch.io links', () => {
    expect(isPhaseAvailable(set, 'alpha')).toBe(true);
    expect(isPhaseAvailable(set, 'beta')).toBe(false);
    expect(isPhaseAvailable(set, 'demo')).toBe(false);
    // The earlier Alphas are archived; 0.3.2-alpha is the build itch.io serves, macOS included.
    const first = set.releases.find((r) => r.id === 'alpha')!;
    expect(first.data.state).toBe('archived');
    expect(first.data.version).toBe('0.1.0-alpha.1');
    expect(first.data.releaseDate).toBe('2026-11-30');
    const second = set.releases.find((r) => r.id === 'sprint-05')!;
    expect(second.data.state).toBe('archived');
    expect(second.data.version).toBe('0.2.0-alpha.1');
    expect(second.data.releaseDate).toBe('2026-12-06');
    const third = set.releases.find((r) => r.id === 'sprint-06')!;
    expect(third.data.state).toBe('archived');
    expect(third.data.version).toBe('0.3.0-alpha.1');
    expect(third.data.releaseDate).toBe('2026-12-30');
    const drivers = set.releases.find((r) => r.id === 'alpha-0-3-1')!;
    expect(drivers.data.state).toBe('archived');
    expect(drivers.data.version).toBe('0.3.1-alpha.1');
    expect(drivers.data.releaseDate).toBe('2026-12-30');
    const alpha = currentRelease(set, 'alpha')!;
    expect(alpha.id).toBe('alpha-0-3-2');
    expect(alpha.data.state).toBe('available');
    expect(alpha.data.version).toBe('0.3.2-alpha');
    expect(alpha.data.releaseDate).toBe('2026-12-31');
    expect(alpha.data.dateSource).toBe('github-0-3-2-alpha-release');
    expect(
      alpha.data.platforms.map((p) => `${p.platform}/${p.distribution}/${p.availability}`),
    ).toEqual(['windows/itch-io/available', 'linux/itch-io/available', 'macos/itch-io/available']);
    const shipped = ['alpha', 'sprint-05', 'sprint-06', 'alpha-0-3-1', 'alpha-0-3-2'];
    for (const r of set.releases.filter((r) => !shipped.includes(r.id))) {
      expect(r.data.state, r.id).toBe('upcoming');
      expect(r.data.releaseDate, r.id).toBeNull();
    }
    // No future date is promised for any step.
    for (const r of set.roadmap) expect(r.data.targetDate, r.id).toBeNull();
  });

  it('publishes the five Metal World tracks in game order', () => {
    const names = publicEntries(set, 'tracks').map((t) => t.data.name);
    expect(names).toEqual([
      'Iron Chorus',
      'Razorline Riot',
      'Cathedral Circuit',
      'Thunderforge',
      'Frostfire Run',
    ]);
  });

  it('registers every shipped brand and media asset, so no unregistered image ships', () => {
    const registered = new Set(set.media.flatMap((m) => [m.data.file, ...(m.data.exports ?? [])]));
    const files = (dir: string): string[] =>
      readdirSync(join(REPO_ROOT, 'src/assets', dir), { withFileTypes: true }).flatMap((entry) =>
        entry.name.startsWith('.')
          ? []
          : entry.isDirectory()
            ? files(`${dir}/${entry.name}`)
            : [`${dir}/${entry.name}`],
      );
    for (const dir of ['brand', 'media']) {
      for (const file of files(dir)) {
        expect(registered.has(file), `src/assets/${file} has no media entry`).toBe(true);
      }
    }
  });

  it('only uses world accents that exist in worlds.css', () => {
    const css = readFileSync(join(REPO_ROOT, 'src/styles/worlds.css'), 'utf8');
    const known = new Set(parseWorlds(css).keys());
    for (const world of set.worlds)
      if (world.data.accent) expect(known.has(world.data.accent), world.id).toBe(true);
  });

  it('keeps content ids and file names kebab-case and never uses fixtures', () => {
    for (const collection of COLLECTIONS) {
      for (const file of readdirSync(join(REPO_ROOT, 'src/content', collection))) {
        if (file.startsWith('.')) continue;
        expect(file, `${collection}/${file}`).toMatch(
          new RegExp(`^[a-z0-9]+(-[a-z0-9]+)*\\.${extensionOf(collection)}$`),
        );
        expect(file).not.toMatch(/fixture|^test-/);
      }
    }
  });

  it('has the 35-sprint roadmap of the owner: phases, titles, target versions and statuses', () => {
    const view = buildRoadmap(set);
    const rows = view.items.map((i) => [
      i.label,
      i.entry.data.phase,
      i.entry.data.targetVersion,
      i.entry.data.status,
    ]);
    const phaseOf = (n: number) =>
      n <= 4
        ? 'alpha'
        : n <= 8
          ? 'road-to-beta'
          : n <= 19
            ? 'road-to-final-demo'
            : n <= 30
              ? 'road-to-full-release'
              : 'beyond-the-base-game';
    const TARGETS: Record<number, string> = {
      5: '0.2.0-alpha.1',
      6: '0.3.0-alpha.1',
      7: '0.4.0-alpha.1',
      8: '0.5.0-beta.1',
      19: '0.16.0',
      30: '1.0.0',
      31: '1.1.0',
      35: '1.5.0',
    };
    for (let n = 9; n <= 18; n++) TARGETS[n] = `0.${n - 3}.0-beta.1`;
    for (let n = 20; n <= 29; n++) TARGETS[n] = `0.${n - 3}.0-preview.1`;
    for (let n = 32; n <= 34; n++) TARGETS[n] = `1.${n - 30}.0`;
    expect(rows).toEqual([
      ['Sprints 01–04', 'alpha', '0.1.0-alpha.1', 'released'],
      ...Array.from({ length: 31 }, (_, i) => {
        const n = i + 5;
        return [
          `Sprint ${String(n).padStart(2, '0')}`,
          phaseOf(n),
          TARGETS[n],
          // Sprint 05 shipped as 0.2.0-alpha.1 on 2026-12-06, Sprint 06 as 0.3.0-alpha.1 on 2026-12-30.
          n <= 6 ? 'released' : 'planned',
        ];
      }),
    ]);
    // Every sprint number from 1 to 35 is covered exactly once.
    const covered = view.items.flatMap((i) =>
      Array.from({ length: i.lastSprint - i.firstSprint + 1 }, (_, k) => i.firstSprint + k),
    );
    expect(covered).toEqual(Array.from({ length: 35 }, (_, i) => i + 1));
    // Titles, as the owner wrote them; the long ones must survive unchanged.
    expect(view.items.find((i) => i.id === 'sprint-05')?.entry.data.title).toBe(
      'Ultimate Racing Experience',
    );
    expect(view.items.find((i) => i.id === 'sprint-18')?.entry.data.title).toBe(
      'Ultimate Cinematic Racing Moments & Highlight Experience',
    );
    // No released item without its release record; no unreleased item with a date or a shipped build.
    for (const item of view.items) {
      expect(item.entry.data.targetDate, item.id).toBeNull();
      if (item.entry.data.status === 'released') expect(item.shipped, item.id).toBeDefined();
      else expect(item.shipped, item.id).toBeUndefined();
    }
  });

  it('groups the sprints into five phases with one milestone each, and opens the phase of the current sprint', () => {
    const view = buildRoadmap(set);
    expect(
      view.phases.map((p) => [
        p.number,
        p.entry.data.title,
        p.label,
        p.entry.data.milestone,
        p.milestoneVersion,
        p.status,
        p.expanded,
      ]),
    ).toEqual([
      ['Phase 01', 'Alpha', 'Sprints 01–04', 'Public Alpha', '0.1.0-alpha.1', 'released', false],
      [
        'Phase 02',
        'Road to Beta',
        'Sprints 05–08',
        'Public Beta',
        '0.5.0-beta.1',
        'in-development',
        true,
      ],
      ['Phase 03', 'Road to Final Demo', 'Sprints 09–19', 'Final Demo', '0.16.0', 'planned', false],
      [
        'Phase 04',
        'Road to Full Release',
        'Sprints 20–30',
        'Full Game 1.0',
        '1.0.0',
        'planned',
        false,
      ],
      [
        'Phase 05',
        'Beyond the Base Game',
        'Sprints 31–35',
        'Ten Music Worlds',
        '1.5.0',
        'planned',
        false,
      ],
    ]);
    expect(view.current?.id).toBe('sprint-07');
    expect(view.latest?.release.id).toBe('alpha-0-3-2');
    expect(view.latest?.item?.id).toBe('sprint-06');
    // The five expansions are DLC I to V, on sprints 31 to 35.
    expect(
      view.items.filter((i) => i.entry.data.dlc).map((i) => [i.firstSprint, i.entry.data.dlc]),
    ).toEqual([
      [31, 1],
      [32, 2],
      [33, 3],
      [34, 4],
      [35, 5],
    ]);
    // The full release is a proposal, and the roadmap says so.
    expect(view.items.find((i) => i.id === 'sprint-30')?.entry.data.note).toMatch(
      /proposed full-release target.*approval/,
    );
  });

  it('counts the planned scope from the roadmap: 35 sprints, 10 worlds, 50 tracks, 200 layouts, 12 drivers, 5 DLC', () => {
    const scope = buildRoadmap(set).scope!;
    expect(scope.sprints).toBe(35);
    expect(scope.worlds).toEqual({ base: 5, dlc: 5, total: 10 });
    expect(scope.tracks).toEqual({ base: 25, dlc: 25, total: 50 });
    expect(scope.layouts).toEqual({ base: 100, dlc: 100, total: 200 });
    expect(scope.layoutNames).toEqual(['Original', 'Reverse', 'Alternative', 'Mirror']);
    expect(scope.drivers).toBe(12);
    expect(scope.dlcCount).toBe(5);
    // itch.io only; macOS is planned for later releases and never claimed for the Alpha.
    expect(scope.platforms.map((p) => p.platform)).toEqual(['linux', 'windows', 'macos']);
    const alpha = set.releases.find((r) => r.id === 'alpha')!;
    expect(alpha.data.platforms.some((p) => p.platform === 'macos')).toBe(false);
  });

  it('gives every planned sprint its own overview and four to six planned highlights', () => {
    const view = buildRoadmap(set);
    const planned = view.items.filter((i) => i.firstSprint >= 5);
    expect(planned).toHaveLength(31);
    const summaries = new Set<string>();
    for (const { id, entry } of planned) {
      const d = entry.data;
      // Two to four sentences, each one ending in a full stop.
      const sentences = d.summary.split(/(?<=\.)\s+/).length;
      expect(sentences, id).toBeGreaterThanOrEqual(2);
      expect(sentences, id).toBeLessThanOrEqual(4);
      expect(d.features.length, id).toBeGreaterThanOrEqual(4);
      expect(d.features.length, id).toBeLessThanOrEqual(6);
      expect(new Set(d.features).size, id).toBe(d.features.length);
      expect(summaries.has(d.summary), id).toBe(false);
      summaries.add(d.summary);
    }
    // Only Sprints 05 and 06 have a design brief of their own; every later sprint is an early plan.
    expect(
      planned.filter((i) => i.entry.data.contentStatus === 'documented').map((i) => i.id),
    ).toEqual(['sprint-05', 'sprint-06']);
  });

  it('describes each new music world on its own, without inventing track names', () => {
    const view = buildRoadmap(set);
    const worlds = view.items.filter((i) => (i.entry.data.musicWorld ?? 0) >= 2);
    expect(worlds.map((i) => i.entry.data.musicWorld)).toEqual([2, 3, 4, 5, 6, 7, 8, 9, 10]);
    const overviews = worlds.map((i) => i.entry.data.worldOverview);
    for (const [k, text] of overviews.entries()) expect(text, worlds[k]!.id).toBeTruthy();
    expect(new Set(overviews).size).toBe(overviews.length);
    // No approved track names exist beyond Metal World, so none are listed.
    for (const i of worlds) {
      expect(i.entry.data.plannedTracks, i.id).toEqual([]);
      expect(i.tracks, i.id).toEqual([]);
    }
    // Metal World shows its five published tracks, in order.
    expect(
      view.items.find((i) => i.id === 'sprints-01-04')?.tracks.map((t) => t.data.name),
    ).toEqual([
      'Iron Chorus',
      'Razorline Riot',
      'Cathedral Circuit',
      'Thunderforge',
      'Frostfire Run',
    ]);
  });

  it('does not say that gamepad support is untested: the owner confirmed it on 2026-11-30', () => {
    const text = JSON.stringify(
      [
        ...publicEntries(set, 'copy'),
        ...publicEntries(set, 'features'),
        ...publicEntries(set, 'faqs'),
      ].map((e) => e.data),
    );
    expect(text).not.toMatch(
      /not been tested on real controllers|controller hardware still needs/i,
    );
    const feature = publicEntries(set, 'features').find((f) => f.id === 'keyboard-gamepad');
    expect(feature?.data.sources).toContain('owner-controller-confirmation');
  });

  it('names no store but itch.io and no browser build in public text', () => {
    const text = JSON.stringify(
      [
        ...publicEntries(set, 'copy'),
        ...publicEntries(set, 'releases'),
        ...publicEntries(set, 'phases'),
        ...publicEntries(set, 'roadmap'),
        ...publicEntries(set, 'scope'),
        ...publicEntries(set, 'features'),
        ...publicEntries(set, 'faqs'),
      ].map((e) => e.data),
    );
    expect(text).not.toMatch(/\bsteam\b|\bgog\b|html5|webassembly|\bwasm\b/i);
  });

  it('publishes release notes only for the five Alpha builds that shipped', () => {
    const notes = publicEntries(set, 'changelog');
    expect(notes.map((n) => [n.id, n.data.release, n.data.version, n.data.date])).toEqual([
      ['v0-1-0-alpha-1', 'alpha', '0.1.0-alpha.1', '2026-11-30'],
      ['v0-2-0-alpha-1', 'sprint-05', '0.2.0-alpha.1', '2026-12-06'],
      ['v0-3-0-alpha-1', 'sprint-06', '0.3.0-alpha.1', '2026-12-30'],
      ['v0-3-1-alpha-1', 'alpha-0-3-1', '0.3.1-alpha.1', '2026-12-30'],
      ['v0-3-2-alpha', 'alpha-0-3-2', '0.3.2-alpha', '2026-12-31'],
    ]);
    expect(notes[0]!.data.knownIssues.length).toBeGreaterThan(0);
  });

  it('keeps the eleven moved devlog posts here, each with its text, lead image, sources and no outside address', () => {
    const posts = publicEntries(set, 'devlog').filter((p) =>
      p.data.sources.includes('owner-devlog-migration'),
    );
    expect(posts).toHaveLength(11);
    expect(new Set(posts.map((p) => p.data.title)).size).toBe(11);
    for (const post of posts) {
      // The file name is the address and the slug the post had on the studio's site.
      expect(post.id, post.id).toMatch(/^riff-racers-[a-z0-9-]+$/);
      expect(post.data.body?.length ?? 0, post.id).toBeGreaterThan(1500);
      expect(post.data.description.length, post.id).toBeGreaterThanOrEqual(50);
      expect(post.data.description.length, post.id).toBeLessThanOrEqual(160);
      expect(post.data.body, post.id).not.toMatch(/https?:\/\//);
      expect(Object.keys(post.data), post.id).not.toContain('url');
    }
  });

  it('adds the first public Alpha post with its own sources, trailer and verified links', () => {
    const post = publicEntries(set, 'devlog').find(
      (p) => p.id === 'riff-racers-first-public-alpha',
    );
    expect(post).toBeDefined();
    expect(publicEntries(set, 'devlog')).toHaveLength(16);
    expect(post?.data.sources).toEqual(['owner-alpha-release', 'itch-alpha-download']);
    expect(post?.data.body?.length ?? 0).toBeGreaterThan(1500);
    expect(post?.data.videos).toHaveLength(1);
    // Links in the text are Markdown links; no address appears as bare text.
    expect(post?.data.body).not.toMatch(/(?<!\]\()https?:\/\//);
  });

  it('shows every figure and poster of the posts as an approved image with alt text', () => {
    const media = new Map(publicEntries(set, 'media').map((m) => [m.id, m.data] as const));
    const used = new Set<string>();
    for (const post of publicEntries(set, 'devlog')) {
      const { blocks } = parsePostText(post.data.body ?? '');
      for (const id of [
        post.data.hero,
        ...post.data.videos.map((v) => v.poster),
        ...blocks.flatMap((b) => (b.type === 'figure' ? [b.media] : [])),
      ]) {
        const m = media.get(id);
        expect(m, `${post.id}: ${id}`).toBeDefined();
        expect(m?.alt.length, id).toBeGreaterThanOrEqual(10);
        expect(m?.approval?.scope, id).toBe('website');
        used.add(id);
      }
    }
    // Every image of the devlog category belongs to a post, and none is offered as a press download.
    for (const [id, m] of media)
      if (m.category === 'devlog') {
        expect(used.has(id), `${id} is not used by any post`).toBe(true);
        expect(m.press, id).toBeUndefined();
      }
  });

  it('lists the eleven videos once each, with a poster and the video title as published', () => {
    const videos = publicEntries(set, 'devlog').flatMap((p) => p.data.videos);
    expect(videos).toHaveLength(11);
    expect(new Set(videos.map((v) => v.id)).size).toBe(11);
    for (const v of videos) expect(v.id).toMatch(/^[A-Za-z0-9_-]{11}$/);
  });

  it('lists exactly the expected public pages', () => {
    expect(
      listPublicPages(set)
        .map((p) => p.path)
        .sort(),
    ).toEqual(
      [
        '/',
        '/changelog/',
        '/devlog/',
        ...[
          'meet-the-drivers',
          'reforging-metal-world',
          'riff-racers-beyond-the-finish-line-championship-career',
          'riff-racers-first-public-alpha',
          'riff-racers-frostfire-run',
          'riff-racers-into-the-cathedral',
          'riff-racers-iron-chorus-reworked',
          'riff-racers-is-becoming-riffcharged-racing',
          'riff-racers-making-every-lap-count',
          'riff-racers-razorline-riot',
          'riff-racers-road-to-first-demo',
          'riff-racers-the-grid-fights-back',
          'riff-racers-the-interface-joins-the-race',
          'riff-racers-thunderforge',
          'riff-racers-under-the-hood',
          'riff-racers-when-the-weather-changes-the-race',
        ].map((id) => `/devlog/${id}/`),
        '/download/',
        '/drivers/',
        ...[
          'mika-blaze',
          'daniel-stormforge',
          'tex-rivers',
          'nia-solara',
          'rhythm-kaur',
          'zoe-volt',
          'jax-monroe',
          'luca-moretti',
          'leo-cruz',
          'sage-chen',
          'valen-koa',
          'imani-reed',
        ].map((id) => `/drivers/${id}/`),
        '/faq/',
        '/game/',
        '/media/',
        '/press-kit/',
        '/roadmap/',
        '/worlds/',
        '/worlds/metal-world/',
        '/worlds/metal-world/tracks/cathedral-circuit/',
        '/worlds/metal-world/tracks/frostfire-run/',
        '/worlds/metal-world/tracks/iron-chorus/',
        '/worlds/metal-world/tracks/razorline-riot/',
        '/worlds/metal-world/tracks/thunderforge/',
      ].sort(),
    );
  });
});

describe('references and identity (criterion 1)', () => {
  const RELEASED = {
    ...AVAILABLE,
    state: 'available',
    order: 1,
    phase: 'alpha',
    title: 'Alpha',
    summary: 'The first milestone.',
    sources: ['ok-source'],
  };
  const NOTES = {
    publish: 'published',
    release: 'alpha',
    version: '0.1.0',
    date: '2026-12-01',
    added: ['A new track.'],
    sources: ['ok-source'],
  };

  it('accepts release notes only for a release that can be obtained, with its version and date', () => {
    expect(codes(check({ releases: { alpha: RELEASED }, changelog: { 'v0-1-0': NOTES } }))).toEqual(
      [],
    );
    // The release is only announced: no notes.
    expect(codes(check({ changelog: { 'v0-1-0': NOTES } }))).toContain('changelog-unreleased');
    expect(
      codes(
        check({
          releases: { alpha: RELEASED },
          changelog: { 'v0-1-0': { ...NOTES, version: '0.2.0' } },
        }),
      ),
    ).toContain('changelog-version');
    expect(
      codes(
        check({
          releases: { alpha: RELEASED },
          changelog: { 'v0-1-0': { ...NOTES, date: '2026-12-02' } },
        }),
      ),
    ).toContain('changelog-date');
    expect(
      codes(
        check({ releases: { alpha: RELEASED }, changelog: { 'v0-1-0': { ...NOTES, added: [] } } }),
      ),
    ).toContain('changelog-empty');
    expect(
      codes(
        check({
          releases: { alpha: RELEASED },
          changelog: { 'v0-1-0': NOTES, 'v0-1-0-again': NOTES },
        }),
      ),
    ).toContain('changelog-duplicate');
  });

  it('refuses internal planning as release notes', () => {
    for (const note of [
      'Finished UI/UX sprint 2 package 19.',
      'Work package A05 done.',
      'The roadmap milestone is reached.',
      'Sprint 4 content.',
    ])
      expect(
        codes(
          check({
            releases: { alpha: RELEASED },
            changelog: { 'v0-1-0': { ...NOTES, added: [note] } },
          }),
        ),
        note,
      ).toContain('changelog-internal');
  });

  it('lets a draft changelog entry wait for its release, and keeps a draft out of the page', () => {
    const draft = { ...NOTES, publish: 'draft' };
    expect(codes(check({ changelog: { 'v0-1-0': draft } }))).toEqual([]);
    expect(publicEntries(build({ changelog: { 'v0-1-0': draft } }), 'changelog')).toEqual([]);
  });

  const POST = {
    publish: 'published',
    date: '2026-10-14',
    title: 'A post',
    description: 'A post about building a track, told in the first person, for the rules test.',
    tags: ['riff-racers'],
    hero: 'shot',
    videos: [],
    body: 'The first paragraph is long enough to pass the minimum length of a post body, and it says nothing about builds.\n\n## A heading\n\nA second paragraph with **bold** and a [link](/game/). It still says nothing about builds.',
    sources: ['ok-source'],
  };
  const post = (extra: Record<string, unknown> = {}) => ({
    devlog: { 'a-post': { ...POST, ...extra } },
  });

  it('accepts a post with a lead image and refuses a body that leaves the subset', () => {
    expect(codes(check(post()))).toEqual([]);
    expect(codes(check(post({ body: undefined })))).toContain('post-body');
    for (const body of [
      `${POST.body}\n\n<script>alert(1)</script>`,
      `${POST.body}\n\nA raw https://example.com address.`,
      `${POST.body}\n\n[bad](javascript:alert(1))`,
      `${POST.body}\n\n### Too deep`,
      `${POST.body}\n\n1. numbered`,
      `${POST.body}\n\n![image](/x.png)`,
    ])
      expect(codes(check(post({ body }))), body).toEqual(
        expect.arrayContaining([expect.stringMatching(/post-syntax|raw-url/)]),
      );
  });

  it('checks the images, videos and links of a post', () => {
    expect(codes(check(post({ hero: 'nope' })))).toContain('devlog-media');
    const withCard = {
      media: {
        shot: baseRaw().media.shot,
        card: { ...baseRaw().media.shot, order: 2, category: 'social-card' },
      },
    };
    expect(codes(check({ ...withCard, ...post({ hero: 'card' }) }))).toContain('devlog-media');
    // A figure must be a published devlog-usable image, once.
    expect(codes(check(post({ body: `${POST.body}\n\n{{figure:nope|A caption}}` })))).toContain(
      'devlog-media',
    );
    expect(
      codes(check(post({ body: `${POST.body}\n\n{{figure:shot|One}}\n\n{{figure:shot|Two}}` }))),
    ).toContain('post-figure');
    // A video must be listed and appear in the text exactly once, with a published poster.
    const video = { id: 'abcdefghijk', title: 'A trailer', poster: 'shot' };
    expect(
      codes(check(post({ videos: [video], body: `${POST.body}\n\n{{video:abcdefghijk}}` }))),
    ).toEqual([]);
    expect(codes(check(post({ body: `${POST.body}\n\n{{video:abcdefghijk}}` })))).toContain(
      'post-video',
    );
    expect(codes(check(post({ videos: [video] })))).toContain('post-video');
    expect(
      codes(
        check(
          post({
            videos: [{ ...video, poster: 'nope' }],
            body: `${POST.body}\n\n{{video:abcdefghijk}}`,
          }),
        ),
      ),
    ).toContain('devlog-media');
    expect(() => check(post({ videos: [{ ...video, id: 'short' }] }))).toThrow();
    // A world may lead with a video only when a published post lists it: title and poster come from there.
    const world = { worlds: { 'world-one': { video: 'abcdefghijk' } } };
    expect(codes(check(world))).toContain('world-video');
    const listed = post({ videos: [video], body: `${POST.body}\n\n{{video:abcdefghijk}}` });
    expect(codes(check({ ...listed, ...world }))).toEqual([]);
    // Links: a ready page of this site, another published post, or a verified external link; nothing else.
    expect(codes(check(post({ body: `${POST.body}\n\nSee [it](/tracks/).` })))).toContain(
      'post-link',
    );
    expect(
      codes(check(post({ body: `${POST.body}\n\nSee [it](/devlog/other-post/).` }))),
    ).toContain('post-link');
    expect(
      codes(check(post({ body: `${POST.body}\n\nSee [it](https://example.test/itch).` }))),
    ).toEqual([]);
    expect(
      codes(check(post({ body: `${POST.body}\n\nSee [it](https://example.com/).` }))),
    ).toContain('post-link');
    expect(
      codes(
        check({
          devlog: {
            'a-post': { ...POST, body: `${POST.body}\n\nSee [it](/devlog/b-post/).` },
            'b-post': {
              ...POST,
              title: 'B post',
              description: 'Another post about building a track, written for the rules test only.',
            },
          },
        }),
      ),
    ).toEqual([]);
  });

  it('refuses a post that offers a build, but lets a story say "not yet" and name steam vents', () => {
    expect(codes(check(post({ body: `${POST.body}\n\nYou can play it now.` })))).toContain(
      'availability-claim',
    );
    expect(codes(check(post({ body: `${POST.body}\n\nThe game is out now.` })))).toContain(
      'availability-claim',
    );
    expect(
      codes(
        check(
          post({ description: 'Play it now, a post about building a track for the rules test.' }),
        ),
      ),
    ).toContain('availability-claim');
    expect(
      codes(
        check(
          post({
            body: `${POST.body}\n\nThat is not yet in the build. Steam vents hiss. In October I tried it; it is not available now.`,
          }),
        ),
      ),
    ).toEqual([]);
    // A description is site-written metadata: no date, no hand-written state.
    expect(
      codes(
        check(
          post({
            description: 'A post about building a track in October, for the rules test only.',
          }),
        ),
      ),
    ).toContain('date-in-copy');
  });

  it('keeps a draft post out of every public list', () => {
    expect(codes(check(post({ publish: 'draft', body: undefined, hero: 'nope' })))).toEqual([]);
  });

  it('rejects a screenshot without a build context, and a press download that is not allowed', () => {
    const shot = (extra: Record<string, unknown>) => ({ ...baseRaw().media.shot, ...extra });
    expect(() => check({ media: { shot: shot({ context: undefined }) } })).not.toThrow();
    expect(codes(check({ media: { shot: shot({ context: undefined }) } }))).toContain(
      'media-context',
    );
    expect(
      codes(check({ media: { shot: shot({ press: { by: 'owner', on: '2026-11-29' } }) } })),
    ).not.toContain('press-category');
    // A character render or the social card cannot be offered as a download.
    expect(
      codes(
        check({
          media: {
            shot: shot({ category: 'character', press: { by: 'owner', on: '2026-11-29' } }),
          },
        }),
      ),
    ).toContain('press-category');
    expect(
      codes(
        check({
          media: {
            shot: shot({ category: 'social-card', press: { by: 'owner', on: '2026-11-29' } }),
          },
        }),
      ),
    ).toContain('press-category');
    // A download needs the site approval as well.
    expect(
      codes(
        check({
          media: { shot: shot({ approval: undefined, press: { by: 'owner', on: '2026-11-29' } }) },
        }),
      ),
    ).toContain('press-approval');
  });

  it('refuses an image path that could leave the asset folder', () => {
    for (const file of [
      '../secret.png',
      'media/../../x.png',
      '/etc/passwd.png',
      'media//x.png',
      'media\\x.png',
    ])
      expect(() => check({ media: { shot: { ...baseRaw().media.shot, file } } }), file).toThrow();
  });

  const PORTRAIT = (extra: Record<string, unknown> = {}) => ({
    ...baseRaw().media.shot,
    order: 2,
    ...extra,
  });

  it('rejects karts that break the one-driver-one-kart rule', () => {
    const kart = (extra: Record<string, unknown>) => ({
      publish: 'published',
      order: 1,
      name: 'Kart',
      driver: 'driver-one',
      sources: ['ok-source'],
      ...extra,
    });
    const driver = (extra: Record<string, unknown> = {}) => ({
      publish: 'published',
      order: 1,
      name: 'Driver One',
      sources: ['ok-source'],
      ...extra,
    });
    expect(
      codes(
        check({
          drivers: { 'driver-one': driver() },
          karts: { 'kart-one': kart({ driver: 'nobody' }) },
        }),
      ),
    ).toContain('ref-missing');
    expect(
      codes(
        check({
          drivers: { 'driver-one': driver() },
          karts: { 'kart-one': kart({}), 'kart-two': kart({ order: 2, name: 'Kart Two' }) },
        }),
      ),
    ).toContain('pair-duplicate');
    expect(
      codes(
        check({
          drivers: { 'driver-one': driver({ publish: 'draft' }) },
          karts: { 'kart-one': kart({}) },
        }),
      ),
    ).toContain('depends-on-unpublished');
  });

  it('only lets a driver or kart use an image that shows it, and each image once', () => {
    const driver = (id: string, order: number, media: string) => ({
      publish: 'published',
      order,
      name: `Driver ${id}`,
      media,
      sources: ['ok-source'],
    });
    // The image shows someone else, shows nobody, or shows a kart where a driver is expected.
    expect(
      codes(
        check({
          media: { 'portrait-a': PORTRAIT({ shows: { driver: 'other' } }) },
          drivers: { a: driver('a', 1, 'portrait-a') },
        }),
      ),
    ).toContain('media-subject');
    expect(
      codes(
        check({
          media: { 'portrait-a': PORTRAIT() },
          drivers: { a: driver('a', 1, 'portrait-a') },
        }),
      ),
    ).toContain('media-subject');
    expect(
      codes(
        check({
          media: { 'portrait-a': PORTRAIT({ shows: { kart: 'a' } }) },
          drivers: { a: driver('a', 1, 'portrait-a') },
        }),
      ),
    ).toContain('media-subject');
    // One image for two drivers.
    expect(
      codes(
        check({
          media: { 'portrait-a': PORTRAIT({ shows: { driver: 'a' } }) },
          drivers: { a: driver('a', 1, 'portrait-a'), b: driver('b', 2, 'portrait-a') },
        }),
      ),
    ).toContain('media-reused');
    // A kart picture must show the kart, not its driver.
    expect(
      codes(
        check({
          media: { 'kart-shot': PORTRAIT({ shows: { driver: 'a' } }) },
          drivers: { a: { publish: 'published', order: 1, name: 'A', sources: ['ok-source'] } },
          karts: {
            'kart-a': {
              publish: 'published',
              order: 1,
              name: 'Kart A',
              driver: 'a',
              media: 'kart-shot',
              sources: ['ok-source'],
            },
          },
        }),
      ),
    ).toContain('media-subject');
  });

  it('rejects track captures that do not exist or are not public', () => {
    expect(codes(check({ tracks: { 'track-one': { gallery: ['no-such-media'] } } }))).toContain(
      'ref-missing',
    );
    expect(codes(check({ tracks: { 'track-one': { media: 'no-such-media' } } }))).toContain(
      'ref-missing',
    );
    expect(
      codes(
        check({
          media: { shot: { publish: 'draft' } },
          tracks: { 'track-one': { gallery: ['shot'] } },
        }),
      ),
    ).toContain('depends-on-unpublished');
  });

  it('rejects an invalid track profile: short summary, difficulty out of range, empty part name', () => {
    expect(() => check({ tracks: { 'track-one': { summary: 'Too short.' } } })).toThrow();
    expect(() => check({ tracks: { 'track-one': { difficulty: 6 } } })).toThrow();
    expect(() => check({ tracks: { 'track-one': { difficulty: 0 } } })).toThrow();
    expect(() => check({ tracks: { 'track-one': { jumps: [{ name: '' }] } } })).toThrow();
    expect(() => check({ tracks: { 'track-one': { speed: 'fast' } } })).toThrow();
  });

  it('reads the parts of a track like any other public text: no availability claim, no date', () => {
    expect(
      codes(
        check({
          tracks: { 'track-one': { shortcuts: [{ name: 'Cut', note: 'Play now on itch.io.' }] } },
        }),
      ),
    ).toContain('availability-claim');
    expect(
      codes(
        check({
          tracks: { 'track-one': { jumps: [{ name: 'Leap', note: 'Added in October 2026.' }] } },
        }),
      ),
    ).toContain('date-in-copy');
  });

  it('rejects a reference to something that does not exist', () => {
    expect(codes(check({ tracks: { 'track-one': { world: 'no-such-world' } } }))).toContain(
      'ref-missing',
    );
    expect(codes(check({ worlds: { 'world-one': { media: ['no-such-media'] } } }))).toContain(
      'ref-missing',
    );
    expect(codes(check({ faqs: { what: { sources: ['no-such-source'] } } }))).toContain(
      'ref-missing',
    );
    expect(codes(check({ roadmap: { 'step-alpha': { phase: 'no-such-phase' } } }))).toContain(
      'ref-missing',
    );
    expect(codes(check({ releases: { alpha: { roadmap: 'no-such-item' } } }))).toContain(
      'ref-missing',
    );
    expect(codes(check({ roadmap: { 'step-alpha': { devlog: ['no-such-post'] } } }))).toContain(
      'ref-missing',
    );
    expect(codes(check({ copy: { lead: { blockedBy: ['no-such-source'] } } }))).toContain(
      'ref-missing',
    );
  });

  it('rejects ids that are not kebab-case', () => {
    expect(
      codes(
        check({
          copy: {
            Bad_Id: { publish: 'published', text: 'Some copy text here.', sources: ['ok-source'] },
          },
        }),
      ),
    ).toContain('id-format');
  });

  it('rejects duplicate order numbers, within a collection and within one world', () => {
    expect(
      codes(
        check({
          faqs: {
            second: {
              publish: 'published',
              order: 1,
              question: 'Why?',
              answer: 'Because.',
              sources: ['ok-source'],
            },
          },
        }),
      ),
    ).toContain('order-duplicate');
    expect(codes(check({ tracks: { 'track-two': { order: 1 } } }))).toContain('order-duplicate');
  });

  it('allows the same order in two different worlds', () => {
    const issues = check({
      worlds: {
        'world-two': {
          publish: 'published',
          order: 2,
          name: 'World Two',
          genre: 'Funk',
          summary: 'The second world.',
          description:
            'World Two is the second world, with tracks that each have their own genre flavour.',
          sources: ['ok-source'],
        },
      },
      tracks: {
        'other-track': {
          publish: 'published',
          order: 1,
          world: 'world-two',
          name: 'Other Track',
          genre: 'Funk',
          summary:
            'A track of the second world, written long enough to be a real meta description.',
          sources: ['ok-source'],
        },
      },
    });
    expect(codes(issues)).not.toContain('order-duplicate');
  });

  it('rejects two entries with the same display name', () => {
    expect(codes(check({ tracks: { 'track-two': { name: 'track one' } } }))).toContain(
      'name-duplicate',
    );
  });

  it('rejects unknown or misspelled fields (strict schemas)', () => {
    expect(
      SCHEMAS.faqs.safeParse({
        publish: 'published',
        order: 1,
        question: 'Q?',
        answer: 'A.',
        sorces: [],
      }).success,
    ).toBe(false);
  });

  it('rejects fixtures inside production content', () => {
    expect(
      codes(
        check({
          copy: {
            'fixture-copy': {
              publish: 'published',
              text: 'Some copy text here.',
              sources: ['ok-source'],
            },
          },
        }),
      ),
    ).toContain('fixture-in-content');
  });

  it('keeps source register entries well formed', () => {
    expect(
      codes(check({ sources: { 'ok-source': { kind: 'public-page', location: 'not-a-url' } } })),
    ).toContain('source-location');
    expect(codes(check({ sources: { 'ok-source': { repo: undefined } } }))).toContain(
      'source-location',
    );
    expect(codes(check({ sources: { 'ok-source': { location: '../escape.md' } } }))).toContain(
      'source-location',
    );
    expect(codes(check({ sources: { 'ok-source': { sourceDate: '2026-12-31' } } }))).toContain(
      'source-date',
    );
  });
});

describe('publish states (criterion 1 and 2)', () => {
  it('rejects a publish state that does not exist', () => {
    expect(
      SCHEMAS.faqs.safeParse({ publish: 'live', order: 1, question: 'Q?', answer: 'A.' }).success,
    ).toBe(false);
    expect(
      releaseSchema.safeParse({
        state: 'live',
        order: 1,
        phase: 'alpha',
        title: 'Alpha',
        summary: 'x',
      }).success,
    ).toBe(false);
  });

  it('refuses published content without a source', () => {
    expect(codes(check({ faqs: { what: { sources: [] } } }))).toContain('source-required');
  });

  it('refuses published content that relies on a planned or blocked source', () => {
    expect(codes(check({ faqs: { what: { sources: ['planned-source'] } } }))).toContain(
      'source-not-verified',
    );
    expect(codes(check({ faqs: { what: { sources: ['steam-availability'] } } }))).toContain(
      'source-not-verified',
    );
  });

  it('lets a draft cite a planned source (it is not public)', () => {
    expect(
      codes(check({ faqs: { what: { publish: 'draft', sources: ['planned-source'] } } })),
    ).not.toContain('source-not-verified');
  });

  it('refuses published content that depends on unpublished content', () => {
    expect(codes(check({ worlds: { 'world-one': { publish: 'draft' } } }))).toContain(
      'depends-on-unpublished',
    );
    expect(codes(check({ media: { shot: { publish: 'draft' } } }))).toContain(
      'depends-on-unpublished',
    );
  });

  it('refuses published media without the owner approval or without its file', () => {
    expect(codes(check({ media: { shot: { approval: undefined } } }))).toContain('media-approval');
    expect(codes(check({ media: { shot: { file: 'media/missing.png' } } }))).toContain(
      'media-file-missing',
    );
  });

  it('keeps drafts out of every public listing', () => {
    const set = build({
      faqs: {
        hidden: {
          publish: 'draft',
          order: 9,
          question: 'Secret?',
          answer: 'Not public.',
          sources: [],
        },
      },
      worlds: {
        'draft-world': {
          publish: 'draft',
          order: 5,
          name: 'Draft World',
          genre: 'Pop',
          summary: 'Draft.',
          description:
            'A draft world that must never appear on any public page or route list at all.',
          sources: [],
        },
      },
      releases: {
        secret: {
          state: 'draft',
          order: 9,
          phase: 'demo',
          title: 'Secret',
          summary: 'Draft release.',
        },
      },
    });
    expect(publicEntries(set, 'faqs').map((f) => f.id)).toEqual(['what']);
    expect(publicEntries(set, 'worlds').map((w) => w.id)).toEqual(['world-one']);
    expect(publicEntries(set, 'releases').map((r) => r.id)).toEqual(['alpha', 'beta']);
    const paths = listPublicPages(set, ROUTES).map((p) => p.path);
    expect(paths).toContain('/worlds/world-one/');
    expect(paths.join()).not.toContain('draft-world');
    expect(isPublic('releases', set.releases.find((r) => r.id === 'secret')!.data)).toBe(false);
    expect(isPublic('sources', set.sources[0]!.data)).toBe(false);
  });

  it('is deterministic: entries are ordered by their explicit order, not by file name', () => {
    const set = build({
      faqs: {
        aaa: {
          publish: 'published',
          order: 5,
          question: 'Q five?',
          answer: 'Five.',
          sources: ['ok-source'],
        },
      },
    });
    expect(publicEntries(set, 'faqs').map((f) => f.id)).toEqual(['what', 'aaa']);
  });
});

describe('release state and evidence (criterion 1)', () => {
  it('accepts a complete available release', () => {
    expect(formatIssues(check({ releases: { alpha: AVAILABLE } }))).toBe('');
  });

  it('requires version, date, date source, evidence and an available platform', () => {
    for (const missing of ['version', 'releaseDate', 'evidence', 'platforms'] as const) {
      const patch = {
        ...AVAILABLE,
        [missing]: missing === 'evidence' || missing === 'platforms' ? [] : null,
      };
      expect(codes(check({ releases: { alpha: patch } })).length, missing).toBeGreaterThan(0);
    }
    expect(
      codes(check({ releases: { alpha: { ...AVAILABLE, dateSource: undefined } } })),
    ).toContain('date-needs-source');
    expect(codes(check({ releases: { alpha: { ...AVAILABLE, evidence: [] } } }))).toContain(
      'release-evidence',
    );
    expect(codes(check({ releases: { alpha: { ...AVAILABLE, version: null } } }))).toContain(
      'release-field',
    );
  });

  it('refuses an unverified evidence source', () => {
    expect(
      codes(check({ releases: { alpha: { ...AVAILABLE, evidence: ['planned-source'] } } })),
    ).toContain('source-not-verified');
  });

  it('refuses an upcoming or draft release that claims a build or an available platform', () => {
    expect(
      codes(
        check({
          releases: {
            alpha: {
              platforms: [
                {
                  platform: 'windows',
                  distribution: 'itch-io',
                  availability: 'available',
                  link: 'itch-io',
                },
              ],
            },
          },
        }),
      ),
    ).toContain('release-claim');
    expect(codes(check({ releases: { alpha: { buildId: 'abc123' } } }))).toContain('release-claim');
  });

  it('never accepts a made-up date: every date needs a source', () => {
    expect(codes(check({ releases: { alpha: { releaseDate: '2026-12-01' } } }))).toContain(
      'date-needs-source',
    );
    expect(codes(check({ roadmap: { 'step-alpha': { targetDate: '2026-12-01' } } }))).toContain(
      'date-needs-source',
    );
    expect(
      codes(check({ releases: { alpha: { releaseDate: '2026-12-01', dateSource: 'ok-source' } } })),
    ).not.toContain('date-needs-source');
    expect(
      releaseSchema.safeParse({
        state: 'upcoming',
        order: 1,
        phase: 'alpha',
        title: 'A',
        summary: 's',
        releaseDate: '2026-13-45',
      }).success,
    ).toBe(false);
  });

  it('accepts only verified links for available platforms, and none for planned ones', () => {
    const platform = (p: Record<string, unknown>) =>
      check({
        releases: {
          alpha: {
            ...AVAILABLE,
            platforms: [
              { platform: 'windows', distribution: 'steam', availability: 'available', ...p },
            ],
          },
        },
      });
    expect(codes(platform({ link: undefined }))).toContain('platform-link');
    expect(codes(platform({ link: 'steam' }))).toContain('platform-link');
    expect(codes(platform({ link: 'no-such-link' }))).toContain('platform-link');
    expect(
      codes(
        check({
          releases: {
            alpha: {
              platforms: [
                {
                  platform: 'windows',
                  distribution: 'steam',
                  availability: 'planned',
                  link: 'itch-io',
                },
              ],
            },
          },
        }),
      ),
    ).toContain('platform-link');
  });

  it('refuses duplicate platforms and two live releases of the same phase', () => {
    const dup = { platform: 'windows', distribution: 'itch-io', availability: 'planned' };
    expect(codes(check({ releases: { alpha: { platforms: [dup, dup] } } }))).toContain(
      'platform-duplicate',
    );
    expect(
      codes(
        check({
          releases: {
            'alpha-two': {
              state: 'upcoming',
              order: 3,
              phase: 'alpha',
              title: 'Alpha 2',
              summary: 'Another.',
              sources: ['ok-source'],
            },
          },
        }),
      ),
    ).toContain('release-phase-duplicate');
  });

  it('validates versions and rejects malformed ones', () => {
    expect(
      releaseSchema.safeParse({
        state: 'upcoming',
        order: 1,
        phase: 'alpha',
        title: 'A',
        summary: 's',
        version: 'one',
      }).success,
    ).toBe(false);
    expect(
      releaseSchema.safeParse({
        state: 'upcoming',
        order: 1,
        phase: 'alpha',
        title: 'A',
        summary: 's',
        version: '0.1.0',
      }).success,
    ).toBe(true);
  });

  it('ties the roadmap status to the release record', () => {
    // "Released" needs a build that names the item; a shipped build needs its item to say "released".
    expect(codes(check({ roadmap: { 'step-alpha': { status: 'released' } } }))).toContain(
      'roadmap-released',
    );
    expect(
      codes(
        check({
          roadmap: { 'step-alpha': { status: 'released' } },
          releases: { alpha: { ...AVAILABLE, roadmap: 'step-alpha' } },
        }),
      ),
    ).not.toContain('roadmap-released');
    expect(
      codes(check({ releases: { alpha: { ...AVAILABLE, roadmap: 'step-alpha' } } })),
    ).toContain('release-roadmap');
    // An upcoming release may name a planned item: nothing shipped yet.
    expect(codes(check({ releases: { alpha: { roadmap: 'step-alpha' } } }))).not.toContain(
      'release-roadmap',
    );
    // A released item takes its date from the release, never from a hand-written target date.
    expect(
      codes(
        check({
          roadmap: {
            'step-alpha': { status: 'released', targetDate: '2026-12-01', dateSource: 'ok-source' },
          },
          releases: { alpha: { ...AVAILABLE, roadmap: 'step-alpha' } },
        }),
      ),
    ).toContain('roadmap-released');
    // A maintenance or hotfix release must say which item it fixes, and versions are never reused.
    expect(codes(check({ releases: { alpha: { kind: 'hotfix' } } }))).toContain('release-roadmap');
    expect(codes(check({ releases: { alpha: AVAILABLE, beta: { version: '0.1.0' } } }))).toContain(
      'release-version-duplicate',
    );
  });

  it('keeps the sprints numbered without gaps or overlaps, in phase order, with rising target versions', () => {
    const second = {
      publish: 'published',
      phase: 'phase-one',
      sprint: 2,
      title: 'Second sprint',
      summary: 'The second sprint, with its own planned release for players.',
      status: 'planned',
      targetVersion: '0.2.0',
      sources: ['ok-source'],
    };
    expect(formatIssues(check({ roadmap: { 'step-two': second } }))).toBe('');
    expect(codes(check({ roadmap: { 'step-two': { ...second, sprint: 3 } } }))).toContain(
      'roadmap-sprint',
    );
    expect(codes(check({ roadmap: { 'step-two': { ...second, sprint: 1 } } }))).toContain(
      'roadmap-sprint',
    );
    expect(
      codes(check({ roadmap: { 'step-alpha': { lastSprint: 2 }, 'step-two': second } })),
    ).toContain('roadmap-sprint');
    expect(codes(check({ roadmap: { 'step-alpha': { lastSprint: 1 } } }))).toContain(
      'roadmap-sprint',
    );
    // Versions compare as versions: 0.10.0 comes after 0.9.0, and a pre-release before its release.
    expect(
      codes(
        check({
          roadmap: {
            'step-alpha': { targetVersion: '0.9.0' },
            'step-two': { ...second, targetVersion: '0.10.0' },
          },
        }),
      ),
    ).not.toContain('roadmap-version-order');
    expect(
      codes(check({ roadmap: { 'step-alpha': { targetVersion: '0.2.0' }, 'step-two': second } })),
    ).toContain('roadmap-version-order');
    expect(
      codes(
        check({
          roadmap: {
            'step-alpha': { targetVersion: '1.0.0' },
            'step-two': { ...second, targetVersion: '1.0.0-beta.1' },
          },
        }),
      ),
    ).toContain('roadmap-version-order');
    // A later phase never comes before an earlier one.
    const phaseTwo = {
      publish: 'published',
      order: 2,
      title: 'Beta',
      summary: 'The second phase of the game, towards the Beta.',
      milestone: 'Public Beta',
      sources: ['ok-source'],
    };
    expect(
      codes(
        check({
          phases: { 'phase-two': phaseTwo },
          roadmap: {
            'step-alpha': { phase: 'phase-two' },
            'step-two': { ...second, phase: 'phase-one', milestone: true },
          },
        }),
      ),
    ).toContain('roadmap-phase-order');
    expect(codes(check({ phases: { 'phase-two': { ...phaseTwo, order: 3 } } }))).toEqual(
      expect.arrayContaining(['phase-order', 'phase-empty']),
    );
  });

  it('gives every phase exactly one milestone, and numbers the DLC expansions without gaps', () => {
    expect(codes(check({ roadmap: { 'step-alpha': { milestone: false } } }))).toContain(
      'roadmap-milestone',
    );
    expect(codes(check({ roadmap: { 'step-alpha': { dlc: 1 } } }))).toContain('roadmap-dlc');
    expect(codes(check({ roadmap: { 'step-alpha': { dlc: 2, musicWorld: 6 } } }))).toContain(
      'roadmap-dlc',
    );
    expect(formatIssues(check({ roadmap: { 'step-alpha': { dlc: 1, musicWorld: 6 } } }))).toBe('');
  });

  it('keeps world texts on world items and a documented plan tied to its design brief', () => {
    expect(
      codes(check({ roadmap: { 'step-alpha': { worldOverview: 'A world of loud guitars.' } } })),
    ).toContain('roadmap-world');
    expect(
      codes(
        check({
          roadmap: { 'step-alpha': { plannedTracks: [{ name: 'Iron Road', genre: 'Metal' }] } },
        }),
      ),
    ).toContain('roadmap-world');
    expect(
      formatIssues(
        check({
          roadmap: {
            'step-alpha': { musicWorld: 2, worldOverview: 'A world of electronic music.' },
          },
        }),
      ),
    ).toBe('');
    // ok-source is a game doc; an owner statement alone does not make a plan "documented".
    expect(
      formatIssues(check({ roadmap: { 'step-alpha': { contentStatus: 'documented' } } })),
    ).toBe('');
    expect(
      codes(
        check({
          sources: { 'ok-two': { kind: 'owner-statement', repo: undefined } },
          roadmap: { 'step-alpha': { contentStatus: 'documented', sources: ['ok-two'] } },
        }),
      ),
    ).toContain('roadmap-basis');
    // The new text fields go through the same public-text checks.
    expect(
      codes(check({ roadmap: { 'step-alpha': { playerExperience: 'Out now on itch.io.' } } })),
    ).toContain('availability-claim');
    expect(
      codes(check({ roadmap: { 'step-alpha': { milestoneContext: 'Planned for March 2027.' } } })),
    ).toContain('date-in-copy');
    expect(() => build({ roadmap: { 'step-alpha': { contentStatus: 'approved' } } })).toThrow();
  });

  it('never lets a plan offer a build or a date, and validates its version format', () => {
    expect(
      codes(
        check({ roadmap: { 'step-alpha': { summary: 'Play it now on every platform you own.' } } }),
      ),
    ).toContain('availability-claim');
    expect(
      codes(check({ roadmap: { 'step-alpha': { features: ['Ships in March 2027'] } } })),
    ).toContain('date-in-copy');
    expect(() => build({ roadmap: { 'step-alpha': { targetVersion: '1.0' } } })).toThrow();
    expect(() => build({ roadmap: { 'step-alpha': { status: 'done' } } })).toThrow();
  });

  it('derives availability for the interface only from an available release', () => {
    expect(isPhaseAvailable(build(), 'alpha')).toBe(false);
    expect(isPhaseAvailable(build({ releases: { alpha: AVAILABLE } }), 'alpha')).toBe(true);
    expect(
      isPhaseAvailable(
        build({ releases: { alpha: { ...AVAILABLE, state: 'archived' } } }),
        'alpha',
      ),
    ).toBe(false);
  });
});

describe('features: stage and availability are separate (planned is never shipped)', () => {
  const feature = (patch: Record<string, unknown>) => ({
    features: {
      drift: {
        publish: 'published',
        order: 1,
        title: 'Drifting',
        summary: 'Charged drift boosts.',
        stage: 'built',
        availability: 'not-in-public-build',
        sources: ['ok-source'],
        ...patch,
      },
    },
  });

  it('accepts a built feature that is not in any public build', () => {
    expect(formatIssues(check(feature({})))).toBe('');
  });

  it('refuses a feature in a public build without an available release', () => {
    expect(codes(check(feature({ availability: 'in-public-build' })))).toContain('feature-claim');
    expect(codes(check(feature({ availability: 'in-public-build', release: 'alpha' })))).toContain(
      'feature-claim',
    );
  });

  it('refuses a planned or in-development feature in a public build', () => {
    const issues = check({
      ...feature({ stage: 'planned', availability: 'in-public-build', release: 'alpha' }),
      releases: { alpha: AVAILABLE },
    });
    expect(codes(issues)).toContain('feature-claim');
  });

  it('accepts a built feature that a public release contains', () => {
    expect(
      formatIssues(
        check({
          ...feature({ availability: 'in-public-build', release: 'alpha' }),
          releases: { alpha: AVAILABLE },
        }),
      ),
    ).toBe('');
  });

  it('refuses a release reference on a feature that is not in a public build', () => {
    expect(codes(check(feature({ release: 'alpha' })))).toContain('feature-claim');
  });
});

describe('public claims (criterion 2)', () => {
  const faq = (answer: string, extra: Record<string, unknown> = {}) =>
    check({ faqs: { what: { answer, ...extra } } });

  it('forbids availability claims while no release is available', () => {
    for (const text of [
      'Play now on itch.io.',
      'Download now.',
      'It is out now.',
      'It is now available.',
      'Available today.',
      'The game has been released.',
      'Coming soon!',
      'Wishlist it.',
    ]) {
      expect(codes(faq(text)), text).toContain('availability-claim');
    }
  });

  it('allows the same words once a release is actually available', () => {
    expect(
      codes(
        check({
          releases: { alpha: AVAILABLE },
          faqs: { what: { answer: 'Play now on itch.io.' } },
        }),
      ),
    ).not.toContain('availability-claim');
  });

  it('forbids hand-written availability states: they must come from the release record', () => {
    for (const text of [
      'There is no downloadable build yet.',
      'Not yet.',
      'It is unreleased.',
      'The alpha is not available.',
    ]) {
      expect(codes(faq(text)), text).toContain('state-claim');
    }
    expect(codes(faq('{{release:alpha}}'))).not.toContain('state-claim');
  });

  it('forbids dates in copy (dates live in release and roadmap records)', () => {
    expect(codes(faq('It arrives in 2027.'))).toContain('date-in-copy');
    expect(codes(faq('Expect it in December.'))).toContain('date-in-copy');
    expect(codes(faq('We may add more.'))).not.toContain('date-in-copy');
  });

  it('allows a factual capture date in a media caption only', () => {
    expect(
      codes(check({ media: { shot: { caption: 'Captured 18 November 2026.' } } })),
    ).not.toContain('date-in-copy');
    expect(
      codes(check({ media: { shot: { alt: 'A kart on a road in November 2026.' } } })),
    ).toContain('date-in-copy');
  });

  it('forbids placeholder text', () => {
    expect(codes(faq('Lorem ipsum dolor sit amet.'))).toContain('placeholder-text');
    expect(codes(faq('To be written, TBD.'))).toContain('placeholder-text');
  });

  it('forbids raw URLs and accepts only verified link and ready route tokens', () => {
    expect(codes(faq('See https://example.test/page.'))).toContain('raw-url');
    expect(codes(faq('See {{link:itch-io}}.'))).toEqual([]);
    expect(codes(faq('See {{link:steam}}.'))).toContain('token-link');
    expect(codes(faq('See {{link:unknown}}.'))).toContain('token-link');
    expect(codes(faq('See {{route:download|the page}}.'))).toEqual([]);
    expect(codes(faq('See {{route:tracks}}.'))).toContain('token-route');
    expect(codes(faq('Broken {{link:itch-io'))).toContain('token-malformed');
  });

  it('requires {{copy}} and {{release}} tokens to resolve, without nesting', () => {
    expect(codes(faq('{{copy:nothing}}'))).toContain('token-copy');
    expect(codes(faq('{{release:demo}}'))).toContain('token-release');
    expect(
      codes(check({ copy: { lead: { text: 'See {{copy:lead}} again for details.' } } })),
    ).toContain('token-copy');
  });

  it('forbids repeating a sentence instead of reusing it', () => {
    const text = 'The same sentence appears in two places.';
    const issues = check({
      copy: {
        one: { publish: 'published', text, sources: ['ok-source'] },
        two: { publish: 'published', text, sources: ['ok-source'] },
      },
    });
    expect(codes(issues)).toContain('duplicate-copy');
  });

  it('binds "not confirmed" statements to blocked sources: Steam, browser and dates', () => {
    expect(codes(faq('Steam is not confirmed.'))).toContain('unconfirmed-needs-source');
    expect(codes(faq('Steam is not confirmed.', { blockedBy: ['steam-availability'] }))).toEqual(
      [],
    );
    expect(codes(faq('A browser version is not confirmed.'))).toContain('unconfirmed-needs-source');
    expect(codes(faq('There is no release date.'))).toContain('unconfirmed-needs-source');
    expect(codes(faq('There is no release date.', { blockedBy: ['release-dates'] }))).toEqual([]);
  });

  it('flags text whose "unconfirmed" source is no longer blocked, so it gets revisited', () => {
    const issues = check({
      faqs: { what: { answer: 'Steam is not confirmed.', blockedBy: ['steam-availability'] } },
      sources: { 'steam-availability': { status: 'verified' } },
    });
    expect(codes(issues)).toContain('blockedby-not-blocked');
  });

  it('lets a text name the steam vents of Thunderforge, but not the store beside them', () => {
    expect(codes(faq('Mind the Steam Vents on the climb.'))).toEqual([]);
    expect(codes(faq('Mind the Steam Vents, and look on Steam.'))).toContain(
      'unconfirmed-needs-source',
    );
  });

  it('allows a Steam mention once a release carries a Steam platform record', () => {
    const issues = check({
      faqs: { what: { answer: 'It is also planned for Steam.' } },
      releases: {
        alpha: {
          platforms: [{ platform: 'windows', distribution: 'steam', availability: 'planned' }],
        },
      },
    });
    expect(codes(issues)).not.toContain('unconfirmed-needs-source');
  });
});

describe('rich text and release sentences', () => {
  it('parses tokens and keeps surrounding text exactly', () => {
    expect(parseRichText('See {{link:itch-io|the page}} and {{route:download}}.')).toEqual([
      { type: 'text', value: 'See ' },
      { type: 'link', id: 'itch-io', label: 'the page' },
      { type: 'text', value: ' and ' },
      { type: 'route', id: 'download' },
      { type: 'text', value: '.' },
    ]);
    expect(plainText('A {{link:itch-io|b}} c')).toBe('A b c');
    expect(hasStrayBraces('x {{link:itch-io}} y')).toBe(false);
    expect(hasStrayBraces('x {{link:itch-io y')).toBe(true);
  });

  it('expands copy and release tokens, and leaves unresolvable ones visible', () => {
    const resolvers = {
      copy: (id: string) => (id === 'a' ? 'Copy A.' : undefined),
      release: (p: string) => (p === 'alpha' ? 'Sentence.' : undefined),
    };
    expect(expandRichText('{{copy:a}} {{release:alpha}}', resolvers)).toBe('Copy A. Sentence.');
    expect(expandRichText('{{copy:zzz}}', resolvers)).toBe('{{copy:zzz}}');
  });

  it('describes each release state from the record alone', () => {
    const data = (patch: Record<string, unknown>) =>
      build({ releases: { alpha: patch } }).releases.find((r) => r.id === 'alpha')!.data;
    expect(describeRelease(data({}))).toBe(
      'The Alpha is not available yet. No release date is confirmed.',
    );
    expect(describeRelease(data({ releaseDate: '2026-12-01', dateSource: 'ok-source' }))).toBe(
      'The Alpha is not available yet. It is planned for 1 December 2026.',
    );
    expect(describeRelease(data(AVAILABLE))).toBe('The Alpha is available on itch.io.');
    expect(describeRelease(data({ ...AVAILABLE, free: true }))).toBe(
      'The free Alpha is available on itch.io.',
    );
    expect(describeRelease(data({ ...AVAILABLE, state: 'archived' }))).toBe(
      'The Alpha is archived and no longer the current build.',
    );
    expect(describeRelease(data({ state: 'draft' }))).toBeUndefined();
    expect(formatDate('2026-11-29')).toBe('29 November 2026');
  });
});

describe('the two content loaders agree', () => {
  it('normalises the Date objects Astro creates for unquoted YAML dates', () => {
    const parsed = SCHEMAS.sources.parse({
      kind: 'game-doc',
      title: 'T',
      location: 'a.md',
      repo: 'riff-racers',
      checkedOn: new Date('2026-11-29T00:00:00.000Z'),
      status: 'verified',
      summary: 'S',
    });
    expect(parsed.checkedOn).toBe('2026-11-29');
  });

  it('loads the same entries the real directory contains', () => {
    const { set, schemaIssues } = loadContentFromDisk();
    expect(schemaIssues).toEqual([]);
    expect(set.tracks.length).toBe(5);
    expect(defaultContext().routes).toBe(ROUTES);
  });
});
