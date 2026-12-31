/**
 * Public content API for pages and components (Astro runtime). Every accessor returns only what may be
 * shown publicly: drafts and unverified entries never leave this module.
 *
 * The first call loads every entry in every state and runs the cross-entry rules; if any rule fails the
 * build stops with the list of problems. Pages therefore cannot render invalid or unsourced content.
 */
import { getCollection } from 'astro:content';
import type { ImageMetadata } from 'astro';
import { ROUTES } from '../../config/routes';
import { EXTERNAL_LINKS } from '../../config/site';
import { MARKDOWN_COLLECTIONS, mergeBody } from './markdown';
import { describeRelease } from './release-text';
import { expandRichText } from './rich-text';
import {
  currentRelease,
  isPhaseAvailable,
  listPublicPages,
  publicEntries,
  showsVersion,
} from './public';
import { parsePostText } from './post-text';
import { buildRoadmap } from './roadmap';
import { compareVersions } from './semver';
import { formatIssues, validateContent } from './rules';
import { COLLECTIONS, SCHEMAS } from './schemas';
import type { CollectionName, ContentSet, Entry } from './schemas';

// Image files that can be shown, keyed by their path inside src/assets (eager: only metadata is loaded).
const IMAGES = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/**/*.{png,jpg,jpeg,webp}',
  {
    eager: true,
  },
);
const imageFor = (relativePath: string): ImageMetadata | undefined =>
  IMAGES[`/src/assets/${relativePath}`]?.default;

let cached: Promise<ContentSet> | undefined;

/** Everything, in every state, validated. For the register and tests; pages use the accessors below. */
export function loadContent(): Promise<ContentSet> {
  cached ??= (async () => {
    const entries = await Promise.all(
      COLLECTIONS.map(
        async (name) =>
          [
            name,
            (await getCollection(name)).map((e) => {
              if (!MARKDOWN_COLLECTIONS.has(name)) return { id: e.id, data: e.data };
              const { data, conflict } = mergeBody(
                e.data as Record<string, unknown>,
                e.body ?? '',
                name,
              );
              if (conflict)
                throw new Error(
                  `${name}/${e.id}: the body is this text already; remove the same field from the front matter`,
                );
              const parsed = SCHEMAS[name].safeParse(data);
              if (!parsed.success)
                throw new Error(
                  `${name}/${e.id}: ${parsed.error.issues.map((i) => `${i.path.join('.') || '(entry)'}: ${i.message}`).join('; ')}`,
                );
              return { id: e.id, data: parsed.data };
            }),
          ] as const,
      ),
    );
    const set = Object.fromEntries(entries) as unknown as ContentSet;
    const issues = validateContent(set, {
      externalLinks: EXTERNAL_LINKS,
      routes: ROUTES,
      assetExists: (relativePath) => imageFor(relativePath) !== undefined,
    });
    if (issues.length > 0)
      throw new Error(`Content validation failed (${issues.length}):\n${formatIssues(issues)}`);
    return set;
  })();
  return cached;
}

export const getWorlds = async () => publicEntries(await loadContent(), 'worlds');

/** The published tracks of a world, each with its capture when it has one. */
export async function getTracksWithMedia(worldId: string) {
  const tracks = await getTracks(worldId);
  return Promise.all(
    tracks.map(async (track) => ({
      track,
      media: track.data.media ? await getMedia(track.data.media) : undefined,
    })),
  );
}

/** Every published track whose world is published, in world and track order. */
export async function getAllTracks(): Promise<Entry<'tracks'>[]> {
  const set = await loadContent();
  const worlds = publicEntries(set, 'worlds');
  return worlds.flatMap((world) =>
    publicEntries(set, 'tracks').filter((t) => t.data.world === world.id),
  );
}

/** One published track with its world and its neighbours inside the world (for previous and next links). */
export async function getTrackContext(worldId: string, trackId: string) {
  const world = await getWorld(worldId);
  const tracks = await getTracks(worldId);
  const index = tracks.findIndex((t) => t.id === trackId);
  const track = tracks[index];
  if (!track) throw new Error(`No published track "${trackId}" in world "${worldId}"`);
  return {
    world,
    track,
    previous: tracks[index - 1],
    next: tracks[index + 1],
    count: tracks.length,
  };
}

export const getKarts = async () => publicEntries(await loadContent(), 'karts');

/** One published driver with their fixed kart, portrait and the neighbours in roster order. */
export async function getDriverContext(driverId: string) {
  const set = await loadContent();
  const drivers = publicEntries(set, 'drivers');
  const index = drivers.findIndex((d) => d.id === driverId);
  const driver = drivers[index];
  if (!driver) throw new Error(`No published driver "${driverId}"`);
  const kart = publicEntries(set, 'karts').find((k) => k.data.driver === driver.id);
  return {
    driver,
    kart,
    portrait: driver.data.media ? await getMedia(driver.data.media) : undefined,
    kartImage: kart?.data.media ? await getMedia(kart.data.media) : undefined,
    gallery: await Promise.all(driver.data.gallery.map((id) => getMedia(id))),
    /** Friends and rivals: the driver the game pairs them with comes first. */
    grid: driver.data.grid
      .flatMap((g) => {
        const other = drivers.find((d) => d.id === g.driver);
        return other ? [{ other, text: g.text, pair: g.driver === driver.data.pair }] : [];
      })
      .sort((a, b) => Number(b.pair) - Number(a.pair)),
    previous: drivers[index - 1],
    next: drivers[index + 1],
    count: drivers.length,
  };
}

/** Published images the owner approved as press downloads, in media order. */
export const getPressMedia = async () =>
  publicEntries(await loadContent(), 'media').filter((m) => m.data.press);

/** Every published image of one category, in media order. */
export const getMediaByCategory = async (category: Entry<'media'>['data']['category']) =>
  publicEntries(await loadContent(), 'media').filter((m) => m.data.category === category);

/** The devlog posts about the game, newest first. */
export const getDevlog = async () =>
  [...publicEntries(await loadContent(), 'devlog')].sort(
    (a, b) => b.data.date.localeCompare(a.data.date) || a.id.localeCompare(b.id),
  );

/**
 * One published post with what its page needs: the text read into blocks, the lead image, every figure image,
 * the posters of its videos, and the neighbours in time (previous = older, next = newer).
 */
export async function getPostContext(postId: string) {
  const posts = await getDevlog();
  const index = posts.findIndex((p) => p.id === postId);
  const post = posts[index];
  if (!post) throw new Error(`No published post "${postId}"`);
  const { blocks } = parsePostText(post.data.body ?? '');
  const ids = new Set([
    post.data.hero,
    ...post.data.videos.map((v) => v.poster),
    ...blocks.flatMap((b) => (b.type === 'figure' ? [b.media] : [])),
  ]);
  const images = new Map(
    await Promise.all([...ids].map(async (id) => [id, await getMedia(id)] as const)),
  );
  return {
    post,
    blocks,
    images,
    older: posts[index + 1],
    newer: posts[index - 1],
    count: posts.length,
  };
}

/** Release notes of official releases, newest first. */
export const getChangelog = async () =>
  [...publicEntries(await loadContent(), 'changelog')].sort(
    (a, b) =>
      b.data.date.localeCompare(a.data.date) || compareVersions(b.data.version, a.data.version),
  );

export const getDrivers = async () => publicEntries(await loadContent(), 'drivers');

export const getFeatures = async () => publicEntries(await loadContent(), 'features');

export async function getWorld(id: string): Promise<Entry<'worlds'>> {
  const world = (await getWorlds()).find((w) => w.id === id);
  if (!world) throw new Error(`No published world "${id}"`);
  return world;
}

export async function getTracks(worldId: string): Promise<Entry<'tracks'>[]> {
  return publicEntries(await loadContent(), 'tracks').filter((t) => t.data.world === worldId);
}

export const getFaqs = async () => publicEntries(await loadContent(), 'faqs');
export const getReleases = async () => publicEntries(await loadContent(), 'releases');

/** The roadmap as pages show it: phases, sprints, the latest release, the current sprint and the planned scope. */
export const getRoadmapView = async () => buildRoadmap(await loadContent());

/** The release record behind a phase (alpha, beta, demo). */
export async function getRelease(phase: 'alpha' | 'beta' | 'demo'): Promise<Entry<'releases'>> {
  const release = currentRelease(await loadContent(), phase);
  if (!release) throw new Error(`No public release for phase "${phase}"`);
  return release;
}

/** A published copy entry's text with `copy` and `release` tokens expanded. Throws if it is not public. */
export async function getCopy(id: string): Promise<string> {
  const set = await loadContent();
  const entry = publicEntries(set, 'copy').find((c) => c.id === id);
  if (!entry) throw new Error(`No published copy "${id}"`);
  return expand(set, entry.data.text);
}

/** Like getCopy, for a text that only some entries have (for example the texts of one world). */
export async function findCopy(id: string): Promise<string | undefined> {
  const entry = publicEntries(await loadContent(), 'copy').find((c) => c.id === id);
  return entry && getCopy(id);
}

/** Splits captures into those of the version that is available now and those of earlier builds, order kept. */
export async function splitCaptures<T>(items: readonly T[], entryOf: (item: T) => Entry<'media'>) {
  const version = currentRelease(await loadContent(), 'alpha')?.data.version;
  const isCurrent = (item: T) => showsVersion(entryOf(item), version);
  return {
    version,
    current: items.filter(isCurrent),
    earlier: items.filter((item) => !isCurrent(item)),
  };
}

/** Expand `copy` and `release` tokens in any content string; links and routes stay for RichText. */
export async function expandText(text: string): Promise<string> {
  return expand(await loadContent(), text);
}

function expand(set: ContentSet, text: string): string {
  return expandRichText(text, {
    copy: (id) => publicEntries(set, 'copy').find((c) => c.id === id)?.data.text,
    release: (phase) => {
      const release = currentRelease(set, phase);
      return release ? describeRelease(release.data) : undefined;
    },
  });
}

/** A published media entry with its image, ready for <Image>. */
export async function getMedia(
  id: string,
): Promise<{ entry: Entry<'media'>; image: ImageMetadata }> {
  const entry = publicEntries(await loadContent(), 'media').find((m) => m.id === id);
  if (!entry) throw new Error(`No published media "${id}"`);
  const image = imageFor(entry.data.file);
  if (!image)
    throw new Error(`Image file missing for media "${id}": src/assets/${entry.data.file}`);
  return { entry, image };
}

/** The link-preview card that shows a driver (drawn by scripts/driver-cards.mjs). */
export async function getDriverCard(driverId: string) {
  const card = (await getMediaByCategory('social-card')).find(
    (m) => m.data.shows?.driver === driverId,
  );
  return card && getMedia(card.id);
}

/** True only when a real Alpha build is available: the single input to "Play Alpha". */
export async function isAlphaAvailable(): Promise<boolean> {
  return isPhaseAvailable(await loadContent(), 'alpha');
}

/** Every public page (static and content-driven), the input for sitemaps and feeds. */
export async function getPublicPages() {
  return listPublicPages(await loadContent());
}

export type { CollectionName };
