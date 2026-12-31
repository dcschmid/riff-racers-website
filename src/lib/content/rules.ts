/**
 * Cross-entry content rules: what a schema cannot express. Pure functions over the whole content set, run
 * by the unit tests, by `pnpm run content:check`, and on every build (see src/lib/content/index.ts).
 *
 * The rules exist to stop one thing: the site claiming more than is true. Nothing is published without a
 * verified source, a release is "available" only with evidence, dates need a source, and copy cannot say
 * "play now" while no build exists.
 */
import { MARKDOWN_COLLECTIONS, MARKDOWN_SYNTAX } from './markdown';
import { hasStrayBraces, parseRichText } from './rich-text';
import { parsePostText, postLinks, postPlainText } from './post-text';
import { idSchema } from './schemas';
import { compareVersions } from './semver';
import type { CollectionName, ContentSet, Entry, EntryData } from './schemas';

export interface ContentContext {
  /** Verified external links come from src/config/site.ts. */
  readonly externalLinks: readonly {
    readonly id: string;
    readonly url: string | null;
    readonly formerUrl?: string;
    readonly status: 'verified' | 'planned' | 'blocked';
  }[];
  /** Internal routes come from src/config/routes.ts. */
  readonly routes: readonly {
    readonly id: string;
    readonly path: string;
    readonly status: 'ready' | 'planned' | 'blocked';
  }[];
  readonly assetExists: (relativePath: string) => boolean;
}

export interface Issue {
  readonly code: string;
  /** `collection/id` of the offending entry. */
  readonly where: string;
  readonly message: string;
}

/** Is this entry allowed to reach a public page? Sources are documentation and never public. */
export function isPublic<K extends CollectionName>(collection: K, data: EntryData<K>): boolean {
  if (collection === 'sources') return false;
  if (collection === 'releases') return (data as EntryData<'releases'>).state !== 'draft';
  return (data as { publish?: string }).publish === 'published';
}

/** Phrases that claim a build can be obtained. Forbidden in public text unless a release is available. */
const AVAILABILITY_CLAIMS: readonly RegExp[] = [
  /\b(play|download|get) (it |the \w+ |this )?(now|today)\b/i,
  /\bout now\b/i,
  /\b(now|already|currently) (available|playable|downloadable)\b/i,
  /\bavailable (now|today)\b/i,
  /\b(has|have) (been )?(released|launched)\b/i,
  /\bis (out|live|released|playable)\b/i,
  /\bcoming soon\b/i,
  /\bwish ?list\b/i,
  /\bpre-?order\b/i,
];
const YEAR = /\b(19|20)\d{2}\b/;
const MONTH =
  /\b(January|February|March|April|June|July|August|September|October|November|December)\b/;
const PLACEHOLDER = /\b(lorem|ipsum|tbd|todo|fixme|placeholder|xxx)\b/i;
const RAW_URL = /https?:\/\/|www\./i;
const FIXTURE = /\bfixture\b/i;
/** Hand-written availability states are forbidden: use {{release:phase}}, which is generated from the record. */
const STATE_CLAIM =
  /\b(no downloadable build|not (yet )?(available|released|playable)|unreleased)\b|\bnot yet\b/i;
/** Text that says dates are unconfirmed must be bound to the blocked "release-dates" source. */
const DATE_UNCONFIRMED =
  /\b(no|without|not|nor)\b[^.]{0,25}\bdates?\b|\bdates? (is|are) not confirmed\b/i;
/** The store, not the hazard: Thunderforge has steam vents. */
const STEAM = /\bsteam\b(?! vents?\b)/i;
const BROWSER = /\b(browser|html5|web version)\b/i;
export const SOURCE_STEAM = 'steam-availability';
export const SOURCE_BROWSER = 'browser-build-availability';
export const SOURCE_DATES = 'release-dates';

/**
 * Claims about getting a build, for the story text of a devlog post. A post is dated, first-person writing: it may
 * say "not yet" or "not available now" about a feature, and it may mention steam vents. Only wording that offers a
 * build is refused, so a post can never tell a reader to play or download something that cannot be obtained.
 */
const STORY_CLAIMS: readonly RegExp[] = [
  /\b(play|download|get) (it |the \w+ |this )?(now|today)\b/i,
  /\bout now\b/i,
  /\b(has|have) (been )?(released|launched)\b/i,
  /\bcoming soon\b/i,
  /\bwish ?list\b/i,
  /\bpre-?order\b/i,
];

interface TextField {
  readonly field: string;
  readonly text: string;
  /** The story text of a devlog post: only STORY_CLAIMS apply (see above). */
  readonly story?: boolean;
  /** Media captions may state a factual capture date; nothing else may carry a date. */
  readonly allowDates?: boolean;
}

const PART_LISTS = ['sections', 'hazards', 'jumps', 'shortcuts'] as const;
type Part = { name?: string; note?: string };

/** The text of every named part of a track, so the claim rules read them like any other public text. */
function trackPartFields(d: Record<string, unknown>): TextField[] {
  const parts: [string, Part][] = [
    ...PART_LISTS.flatMap((list) =>
      ((d[list] as Part[] | undefined) ?? []).map((p, i): [string, Part] => [`${list}[${i}]`, p]),
    ),
    ...(d.pitLane ? ([['pitLane', d.pitLane as Part]] as [string, Part][]) : []),
  ];
  return parts.flatMap(([where, p]) => [
    ...(p.name ? [{ field: `${where}.name`, text: p.name }] : []),
    ...(p.note ? [{ field: `${where}.note`, text: p.note }] : []),
  ]);
}

function textFields<K extends CollectionName>(collection: K, data: EntryData<K>): TextField[] {
  const d = data as Record<string, unknown>;
  const pick = (...fields: string[]): TextField[] =>
    fields.flatMap((field) =>
      typeof d[field] === 'string' ? [{ field, text: d[field] as string }] : [],
    );
  switch (collection) {
    case 'copy':
      return pick('text');
    case 'worlds':
      return pick('summary', 'description', 'visualDirection');
    case 'tracks':
      return [
        ...pick('name', 'genre', 'summary', 'description', 'hook', 'setting', 'weather'),
        ...(['story', 'tips'] as const).flatMap((list) =>
          ((d[list] as string[] | undefined) ?? []).map((text, i) => ({
            field: `${list}[${i}]`,
            text,
          })),
        ),
        ...trackPartFields(d),
      ];
    case 'drivers':
      return [
        ...pick('name', 'epithet', 'genre', 'summary', 'quote', 'story'),
        ...pick('style', 'strength', 'weakness', 'goal', 'computer'),
        ...((d.grid as { text: string }[] | undefined) ?? []).map((g, i) => ({
          field: `grid[${i}].text`,
          text: g.text,
        })),
      ];
    case 'karts':
      return pick('name', 'summary', 'look');
    case 'features':
      return pick('title', 'summary');
    case 'releases':
      return pick('title', 'summary');
    case 'phases':
      return pick('title', 'summary', 'milestone');
    case 'roadmap':
      return [
        ...pick(
          'title',
          'summary',
          'playerExperience',
          'milestoneContext',
          'note',
          'worldOverview',
        ),
        ...((d.features as string[] | undefined) ?? []).map((text, i) => ({
          field: `features[${i}]`,
          text,
        })),
        ...((d.plannedTracks as { name: string; genre: string }[] | undefined) ?? []).flatMap(
          (t, i) => [
            { field: `plannedTracks[${i}].name`, text: t.name },
            { field: `plannedTracks[${i}].genre`, text: t.genre },
          ],
        ),
      ];
    case 'media':
      return [
        ...pick('alt', 'credit'),
        ...(typeof d.caption === 'string'
          ? [{ field: 'caption', text: d.caption, allowDates: true }]
          : []),
        ...(typeof d.context === 'string'
          ? [{ field: 'context', text: d.context, allowDates: true }]
          : []),
      ];
    case 'faqs':
      return pick('question', 'answer');
    case 'devlog':
      return [
        ...pick('title', 'seoTitle', 'description', 'teaser', 'kicker'),
        {
          field: 'body',
          text: postPlainText(parsePostText(String(d.body ?? '')).blocks),
          allowDates: true,
          story: true,
        },
        ...((d.videos as { title: string }[] | undefined) ?? []).map((v, i) => ({
          field: `videos[${i}].title`,
          text: v.title,
          allowDates: true,
        })),
      ];
    case 'changelog':
      return [
        ...pick('summary'),
        ...(['added', 'changed', 'fixed', 'knownIssues'] as const).flatMap((list) =>
          ((d[list] as string[] | undefined) ?? []).map((text, i) => ({
            field: `${list}[${i}]`,
            text,
          })),
        ),
      ];
    default:
      return [];
  }
}

export function validateContent(set: ContentSet, ctx: ContentContext): Issue[] {
  const issues: Issue[] = [];
  const add = (code: string, where: string, message: string) =>
    issues.push({ code, where, message });
  const ids = (c: CollectionName) => new Set(set[c].map((e) => e.id));
  const byId = <K extends CollectionName>(c: K) =>
    new Map((set[c] as readonly Entry<K>[]).map((e) => [e.id, e] as const));

  const sources = byId('sources');
  const releases = byId('releases');
  const worlds = byId('worlds');
  const linkById = new Map(ctx.externalLinks.map((l) => [l.id, l]));
  const routeById = new Map(ctx.routes.map((r) => [r.id, r]));
  const anyAvailableRelease = set.releases.some((r) => r.data.state === 'available');

  // --- ids, duplicates, order ------------------------------------------------------------------
  for (const collection of Object.keys(set) as CollectionName[]) {
    const seen = new Set<string>();
    for (const entry of set[collection]) {
      const where = `${collection}/${entry.id}`;
      if (!idSchema.safeParse(entry.id).success)
        add('id-format', where, 'the file name must be kebab-case');
      if (seen.has(entry.id))
        add('id-duplicate', where, 'duplicate id (a .yaml and a .yml file with the same name?)');
      seen.add(entry.id);
      if (/fixture|^test-/.test(entry.id))
        add('fixture-in-content', where, 'fixtures belong in tests/, not in src/content');
    }
  }
  const checkOrder = (label: string, group: readonly { id: string; order: number }[]) => {
    const seen = new Map<number, string>();
    for (const e of group) {
      const clash = seen.get(e.order);
      if (clash)
        add('order-duplicate', `${label}/${e.id}`, `order ${e.order} is also used by ${clash}`);
      seen.set(e.order, e.id);
    }
  };
  for (const c of [
    'worlds',
    'drivers',
    'karts',
    'features',
    'releases',
    'phases',
    'media',
    'faqs',
  ] as const) {
    checkOrder(
      c,
      set[c].map((e) => ({ id: e.id, order: e.data.order })),
    );
  }
  for (const world of ids('worlds')) {
    checkOrder(
      `tracks in ${world}`,
      set.tracks
        .filter((t) => t.data.world === world)
        .map((t) => ({ id: t.id, order: t.data.order })),
    );
  }
  const checkNames = (
    c: 'worlds' | 'tracks' | 'drivers' | 'karts',
    group: readonly Entry<typeof c>[],
  ) => {
    const seen = new Map<string, string>();
    for (const e of group) {
      const key = e.data.name.toLowerCase();
      const clash = seen.get(key);
      if (clash)
        add('name-duplicate', `${c}/${e.id}`, `the name "${e.data.name}" is also used by ${clash}`);
      seen.set(key, e.id);
    }
  };
  checkNames('worlds', set.worlds);
  checkNames('drivers', set.drivers);
  checkNames('karts', set.karts);
  for (const world of ids('worlds'))
    checkNames(
      'tracks',
      set.tracks.filter((t) => t.data.world === world),
    );

  // --- the source register -----------------------------------------------------------------------
  for (const s of set.sources) {
    const where = `sources/${s.id}`;
    const d = s.data;
    if (d.kind === 'public-page' || d.kind === 'website-check') {
      if (!/^https:\/\//.test(d.location))
        add('source-location', where, 'a public source must be an https URL');
    } else if (d.kind !== 'owner-statement' && d.kind !== 'project-brief') {
      if (!d.repo) add('source-location', where, 'a repository source needs `repo`');
      if (d.location.startsWith('/') || d.location.includes('..'))
        add('source-location', where, 'use a path relative to the repository root');
    }
    if (d.sourceDate && d.sourceDate > d.checkedOn)
      add('source-date', where, 'sourceDate is after checkedOn');
  }

  // --- reference integrity -----------------------------------------------------------------------
  const requireRef = (
    where: string,
    field: string,
    target: CollectionName,
    id: string | undefined,
  ) => {
    if (id !== undefined && !ids(target).has(id))
      add('ref-missing', where, `${field} "${id}" does not exist in ${target}`);
  };
  for (const c of Object.keys(set) as CollectionName[]) {
    for (const e of set[c]) {
      const d = e.data as {
        sources?: readonly string[];
        blockedBy?: readonly string[];
        media?: string | readonly string[];
        map?: string;
        preview?: string;
        gallery?: readonly string[];
        world?: string;
        driver?: string;
        release?: string;
        dateSource?: string;
        derivedFrom?: string;
      };
      const where = `${c}/${e.id}`;
      for (const s of d.sources ?? []) requireRef(where, 'source', 'sources', s);
      for (const s of d.blockedBy ?? []) requireRef(where, 'blockedBy', 'sources', s);
      for (const m of [
        ...(typeof d.media === 'string' ? [d.media] : (d.media ?? [])),
        ...(d.map ? [d.map] : []),
        ...(d.preview ? [d.preview] : []),
        ...(d.gallery ?? []),
      ])
        requireRef(where, 'media', 'media', m);
      requireRef(where, 'world', 'worlds', d.world);
      requireRef(where, 'driver', 'drivers', d.driver);
      requireRef(where, 'release', 'releases', d.release);
      requireRef(where, 'dateSource', 'sources', d.dateSource);
      requireRef(where, 'derivedFrom', 'media', d.derivedFrom);
    }
  }
  for (const r of set.releases)
    for (const s of r.data.evidence) requireRef(`releases/${r.id}`, 'evidence', 'sources', s);

  // --- publishing: sources, dependencies ---------------------------------------------------------
  const publicEntries = (Object.keys(set) as CollectionName[]).flatMap((c) =>
    (set[c] as readonly Entry<CollectionName>[])
      .filter((e) => isPublic(c, e.data as never))
      .map((e) => [c, e] as const),
  );
  for (const [c, e] of publicEntries) {
    const where = `${c}/${e.id}`;
    const d = e.data as {
      sources?: readonly string[];
      media?: string | readonly string[];
      map?: string;
      preview?: string;
      gallery?: readonly string[];
      world?: string;
      driver?: string;
      release?: string;
    };
    if (!d.sources || d.sources.length === 0)
      add('source-required', where, 'published content needs at least one verified source');
    for (const s of d.sources ?? []) {
      const src = sources.get(s);
      if (src && src.data.status !== 'verified')
        add('source-not-verified', where, `source "${s}" is ${src.data.status}, not verified`);
    }
    const dependsOn = (
      target: 'media' | 'worlds' | 'releases' | 'drivers',
      id: string | undefined,
    ) => {
      const entry = (byId(target) as Map<string, Entry<CollectionName>>).get(id ?? '');
      if (entry && !isPublic(target, entry.data as never))
        add('depends-on-unpublished', where, `${target}/${id} is not public`);
    };
    for (const m of [
      ...(typeof d.media === 'string' ? [d.media] : (d.media ?? [])),
      ...(d.map ? [d.map] : []),
      ...(d.preview ? [d.preview] : []),
      ...(d.gallery ?? []),
    ])
      dependsOn('media', m);
    dependsOn('worlds', d.world);
    dependsOn('drivers', d.driver);
    if (c === 'features') dependsOn('releases', d.release);
  }

  // --- media -------------------------------------------------------------------------------------
  for (const m of set.media.filter((x) => isPublic('media', x.data))) {
    const where = `media/${m.id}`;
    if (!m.data.approval)
      add('media-approval', where, 'published media needs the owner approval record');
    if (!ctx.assetExists(m.data.file))
      add('media-file-missing', where, `src/assets/${m.data.file} does not exist`);
    if (m.data.derivedFrom && m.data.derivedFrom === m.id)
      add('media-derived', where, 'derivedFrom points at itself');
    // A screenshot must say which build and situation it shows; a download must be approved separately.
    if (m.data.category === 'screenshot' && !m.data.context)
      add(
        'media-context',
        where,
        'a screenshot needs a context (the build and situation it shows, or that the build is not recorded)',
      );
    if (m.data.press && !['logo', 'key-art', 'screenshot'].includes(m.data.category))
      add('press-category', where, `a ${m.data.category} cannot be offered as a press download`);
    if (m.data.press && !m.data.approval)
      add('press-approval', where, 'a press download needs the site approval as well');
  }

  // --- drivers and karts: pairs and pictures -----------------------------------------------------
  // The game fixes one kart per driver. A driver has at most one kart, and a picture can only be used
  // by the driver or the kart it shows, and by one of them only: no mislabelled and no duplicated image.
  const kartOf = new Map<string, string>();
  for (const k of set.karts) {
    const clash = kartOf.get(k.data.driver);
    if (clash)
      add(
        'pair-duplicate',
        `karts/${k.id}`,
        `driver ${k.data.driver} is already paired with ${clash}`,
      );
    kartOf.set(k.data.driver, k.id);
  }
  const pictureUsedBy = new Map<string, string>();
  const checkPicture = (collection: 'drivers' | 'karts', e: Entry<typeof collection>) => {
    const mediaId = e.data.media;
    if (!mediaId) return;
    const where = `${collection}/${e.id}`;
    const media = byId('media').get(mediaId) as Entry<'media'> | undefined;
    if (!media) return;
    const shown = collection === 'drivers' ? media.data.shows?.driver : media.data.shows?.kart;
    if (shown !== e.id)
      add(
        'media-subject',
        where,
        `media "${mediaId}" shows ${shown ? `"${shown}"` : 'nobody named'}, not "${e.id}"`,
      );
    const clash = pictureUsedBy.get(mediaId);
    if (clash) add('media-reused', where, `media "${mediaId}" is also used by ${clash}`);
    pictureUsedBy.set(mediaId, where);
  };
  for (const d of set.drivers) checkPicture('drivers', d);
  for (const k of set.karts) checkPicture('karts', k);

  // --- drivers: friends, rivals and more pictures --------------------------------------------------
  // Whoever a driver names must name them back, the game's own pairs are mutual, and a picture in the gallery of a
  // driver must say in its alt text that the driver is in it.
  const driverById = new Map(set.drivers.map((d) => [d.id, d]));
  for (const d of set.drivers) {
    const where = `drivers/${d.id}`;
    const named = d.data.grid.map((g) => g.driver);
    for (const id of new Set(named)) {
      const other = driverById.get(id);
      if (id === d.id) add('driver-grid', where, 'a driver cannot be their own friend or rival');
      else if (!other) add('ref-missing', where, `grid "${id}" does not exist in drivers`);
      else if (!other.data.grid.some((g) => g.driver === d.id))
        add('driver-grid', where, `names "${id}", but "${id}" does not name "${d.id}"`);
      else if (d.data.publish === 'published' && other.data.publish !== 'published')
        add('depends-on-unpublished', where, `drivers/${id} is not public`);
    }
    if (new Set(named).size !== named.length)
      add('driver-grid', where, 'names the same driver twice');
    if (d.data.pair) {
      if (!named.includes(d.data.pair))
        add('driver-grid', where, `the pair "${d.data.pair}" is missing in grid`);
      if (driverById.get(d.data.pair)?.data.pair !== d.id)
        add('driver-grid', where, `the pair with "${d.data.pair}" is not mutual`);
    }
    for (const id of d.data.gallery) {
      const media = byId('media').get(id) as Entry<'media'> | undefined;
      if (media && !media.data.alt.includes(d.data.name))
        add('media-subject', where, `the alt text of "${id}" does not name ${d.data.name}`);
    }
  }

  // --- tracks ------------------------------------------------------------------------------------
  for (const t of set.tracks) {
    const world = worlds.get(t.data.world);
    if (world && t.data.publish === 'published' && world.data.publish !== 'published') {
      add('depends-on-unpublished', `tracks/${t.id}`, `world ${t.data.world} is not published`);
    }
  }
  // A track map is the overview of one track: it is used as `map` of exactly that track, and `map` takes nothing else.
  const mapUsedBy = new Map<string, string>();
  for (const t of set.tracks) {
    const id = t.data.map;
    const entry = id ? set.media.find((m) => m.id === id) : undefined;
    if (!id || !entry) continue;
    const where = `tracks/${t.id}`;
    if (entry.data.category !== 'track-map')
      add('track-map', where, `map "${id}" is a ${entry.data.category}, not a track-map`);
    const clash = mapUsedBy.get(id);
    if (clash) add('media-reused', where, `media "${id}" is also the map of ${clash}`);
    mapUsedBy.set(id, where);
  }
  for (const m of set.media.filter((x) => x.data.category === 'track-map')) {
    if (!set.tracks.some((t) => t.data.map === m.id))
      add('track-map', `media/${m.id}`, 'a track-map image must be the map of a track');
  }

  // --- releases ----------------------------------------------------------------------------------
  const livePhases = new Map<string, string>();
  for (const r of set.releases) {
    const where = `releases/${r.id}`;
    const d = r.data;
    const built = d.state === 'available' || d.state === 'archived';
    if (d.releaseDate !== null && !d.dateSource)
      add('date-needs-source', where, 'a release date needs a dateSource');
    if (built) {
      if (!d.version) add('release-field', where, `${d.state} releases need a version`);
      if (d.releaseDate === null)
        add('release-field', where, `${d.state} releases need a release date`);
      if (d.evidence.length === 0)
        add('release-evidence', where, `${d.state} releases need evidence`);
      for (const s of d.evidence) {
        const src = sources.get(s);
        if (src && src.data.status !== 'verified')
          add('source-not-verified', where, `evidence "${s}" is not verified`);
      }
      if (!d.platforms.some((p) => p.availability === 'available'))
        add('release-field', where, `${d.state} releases need at least one available platform`);
    } else {
      if (d.platforms.some((p) => p.availability === 'available'))
        add('release-claim', where, `a ${d.state} release cannot list an available platform`);
      if (d.buildId !== null)
        add('release-claim', where, `a ${d.state} release cannot have a build id`);
    }
    const seenPlatforms = new Set<string>();
    for (const p of d.platforms) {
      const key = `${p.platform}/${p.distribution}`;
      if (seenPlatforms.has(key)) add('platform-duplicate', where, `${key} is listed twice`);
      seenPlatforms.add(key);
      if (p.availability === 'available') {
        const link = p.link ? linkById.get(p.link) : undefined;
        if (!p.link) add('platform-link', where, `${key} is available but has no link`);
        else if (!link || link.status !== 'verified' || !link.url)
          add('platform-link', where, `link "${p.link}" is not a verified link`);
      } else if (p.link) {
        add('platform-link', where, `${key} is only planned, so it must not carry a link`);
      }
    }
    if (d.state === 'upcoming' || d.state === 'available') {
      const clash = livePhases.get(d.phase);
      if (clash)
        add(
          'release-phase-duplicate',
          where,
          `phase ${d.phase} already has a live release (${clash})`,
        );
      livePhases.set(d.phase, r.id);
    }
  }

  // --- releases and the roadmap: one plan, one record of what shipped ---------------------------
  const roadmap = byId('roadmap');
  const releaseVersions = new Map<string, string>();
  for (const r of set.releases) {
    const where = `releases/${r.id}`;
    requireRef(where, 'roadmap', 'roadmap', r.data.roadmap);
    if (r.data.kind !== 'sprint' && !r.data.roadmap)
      add('release-roadmap', where, `a ${r.data.kind} release must name the roadmap item it fixes`);
    const item = r.data.roadmap ? roadmap.get(r.data.roadmap) : undefined;
    if (item && (r.data.state === 'available' || r.data.state === 'archived')) {
      if (item.data.status !== 'released')
        add(
          'release-roadmap',
          where,
          `the build shipped, so roadmap/${item.id} must be "released" (it is "${item.data.status}")`,
        );
    }
    if (r.data.version) {
      const clash = releaseVersions.get(r.data.version);
      if (clash)
        add('release-version-duplicate', where, `version ${r.data.version} is also ${clash}`);
      releaseVersions.set(r.data.version, r.id);
    }
  }

  const phases = byId('phases');
  const publicPhases = set.phases
    .filter((p) => isPublic('phases', p.data))
    .sort((a, b) => a.data.order - b.data.order);
  publicPhases.forEach((p, i) => {
    if (p.data.order !== i + 1)
      add(
        'phase-order',
        `phases/${p.id}`,
        `phases are numbered 1, 2, 3 without gaps; expected ${i + 1}`,
      );
  });

  const items = [...set.roadmap].sort((a, b) => a.data.sprint - b.data.sprint);
  const lastOf = (item: Entry<'roadmap'>) => item.data.lastSprint ?? item.data.sprint;
  const sprintOwner = new Map<number, string>();
  const worldOwner = new Map<number, string>();
  for (const item of items) {
    const where = `roadmap/${item.id}`;
    const d = item.data;
    const phase = phases.get(d.phase);
    if (!phase) add('ref-missing', where, `phase "${d.phase}" does not exist in phases`);
    else if (isPublic('roadmap', d) && !isPublic('phases', phase.data))
      add('depends-on-unpublished', where, `phases/${d.phase} is not public`);
    if (d.lastSprint !== undefined && d.lastSprint <= d.sprint)
      add('roadmap-sprint', where, 'lastSprint must be after sprint');
    for (let n = d.sprint; n <= lastOf(item); n++) {
      const clash = sprintOwner.get(n);
      if (clash) add('roadmap-sprint', where, `sprint ${n} is also planned in ${clash}`);
      sprintOwner.set(n, item.id);
    }
    if (d.musicWorld !== undefined) {
      const clash = worldOwner.get(d.musicWorld);
      if (clash)
        add('roadmap-world', where, `music world ${d.musicWorld} is also added by ${clash}`);
      worldOwner.set(d.musicWorld, item.id);
    }
    if (d.dlc !== undefined && d.musicWorld === undefined)
      add('roadmap-dlc', where, 'a DLC item names the music world it adds');
    if (d.musicWorld === undefined && (d.worldOverview || d.plannedTracks.length > 0))
      add(
        'roadmap-world',
        where,
        'worldOverview and plannedTracks belong to an item with a musicWorld',
      );
    // "documented" says the wording comes from the sprint's own design brief: one must be cited.
    if (
      d.contentStatus === 'documented' &&
      !d.sources.some((id) => {
        const kind = set.sources.find((s) => s.id === id)?.data.kind;
        return kind === 'project-brief' || kind === 'game-doc';
      })
    )
      add(
        'roadmap-basis',
        where,
        'contentStatus "documented" needs a project-brief or game-doc source for the sprint',
      );
    if (d.targetDate !== null && !d.dateSource)
      add('date-needs-source', where, 'a target date needs a dateSource');
    const built = set.releases.filter(
      (r) =>
        r.data.roadmap === item.id && (r.data.state === 'available' || r.data.state === 'archived'),
    );
    if (d.status === 'released' && built.length === 0)
      add(
        'roadmap-released',
        where,
        'a released item needs an available or archived release record that names it (releases/<id>.yaml, roadmap: ' +
          item.id +
          ')',
      );
    if (d.status === 'released' && d.targetDate !== null)
      add(
        'roadmap-released',
        where,
        'a released item takes its date from the release record; remove targetDate',
      );
    for (const post of d.devlog) {
      const entry = set.devlog.find((p) => p.id === post);
      if (!entry) add('ref-missing', where, `devlog "${post}" does not exist in devlog`);
      else if (isPublic('roadmap', d) && !isPublic('devlog', entry.data))
        add('depends-on-unpublished', where, `devlog/${post} is not public`);
    }
    // A plan never offers a build: whatever the rest of the site may say once a release exists.
    if (d.status !== 'released')
      for (const { field, text } of textFields('roadmap', d))
        for (const re of AVAILABILITY_CLAIMS)
          if (re.test(text))
            add(
              'availability-claim',
              where,
              `${field} offers a build ("${re.exec(text)![0]}") for a plan`,
            );
  }

  const published = items.filter((i) => isPublic('roadmap', i.data));
  let expectedSprint = 1;
  let previous: Entry<'roadmap'> | undefined;
  for (const item of published) {
    const where = `roadmap/${item.id}`;
    if (item.data.sprint !== expectedSprint)
      add(
        'roadmap-sprint',
        where,
        `sprints are numbered without gaps: expected sprint ${expectedSprint}, found ${item.data.sprint}`,
      );
    expectedSprint = lastOf(item) + 1;
    if (previous) {
      if (compareVersions(item.data.targetVersion, previous.data.targetVersion) <= 0)
        add(
          'roadmap-version-order',
          where,
          `target version ${item.data.targetVersion} must come after ${previous.data.targetVersion} (roadmap/${previous.id})`,
        );
      const before = phases.get(previous.data.phase)?.data.order ?? 0;
      const now = phases.get(item.data.phase)?.data.order ?? 0;
      if (now < before)
        add(
          'roadmap-phase-order',
          where,
          `phase ${item.data.phase} comes before phase ${previous.data.phase}`,
        );
    }
    previous = item;
  }
  const dlcs = [...new Set(published.flatMap((i) => (i.data.dlc ? [i.data.dlc] : [])))].sort(
    (a, b) => a - b,
  );
  dlcs.forEach((n, i) => {
    if (n !== i + 1)
      add('roadmap-dlc', 'roadmap', `DLC numbers run 1, 2, 3 without gaps; found ${n}`);
  });
  for (const p of publicPhases) {
    const own = published.filter((i) => i.data.phase === p.id);
    if (own.length === 0)
      add(
        'phase-empty',
        `phases/${p.id}`,
        'a published phase needs at least one published roadmap item',
      );
    const milestones = own.filter((i) => i.data.milestone);
    if (own.length > 0 && milestones.length !== 1)
      add(
        'roadmap-milestone',
        `phases/${p.id}`,
        `exactly one item of the phase reaches its milestone; found ${milestones.length}`,
      );
  }
  if (set.scope.length > 1)
    add('scope-single', 'scope', 'the planned scope is one entry; merge the files');

  // --- the devlog: posts written here, with their images, videos and links ----------------------
  const mediaById = byId('media');
  const postIds = new Set(set.devlog.filter((p) => isPublic('devlog', p.data)).map((p) => p.id));
  const routePaths = new Set(ctx.routes.filter((r) => r.status === 'ready').map((r) => r.path));
  const verifiedLinks = new Set(
    ctx.externalLinks
      .filter((l) => l.status === 'verified' && l.url)
      .flatMap((l) => (l.formerUrl ? [l.url as string, l.formerUrl] : [l.url as string])),
  );
  const devlogImage = (id: string, where: string, what: string) => {
    const m = mediaById.get(id);
    if (!m || !isPublic('media', m.data))
      add('devlog-media', where, `${what} "${id}" is not a published image`);
    else if (!['devlog', 'screenshot', 'key-art', 'track-map'].includes(m.data.category))
      add(
        'devlog-media',
        where,
        `${what} "${id}" is a ${m.data.category}; a post shows screenshots, key art, track maps or devlog images`,
      );
  };
  for (const w of set.worlds.filter((x) => x.data.video && isPublic('worlds', x.data)))
    if (
      !set.devlog.some(
        (p) => isPublic('devlog', p.data) && p.data.videos.some((v) => v.id === w.data.video),
      )
    )
      add(
        'world-video',
        `worlds/${w.id}`,
        `no published devlog post lists the video ${w.data.video}`,
      );
  for (const post of set.devlog.filter((p) => isPublic('devlog', p.data))) {
    const where = `devlog/${post.id}`;
    if (!post.data.body)
      add('post-body', where, 'a published post needs a body (the text below the front matter)');
    const { blocks, errors } = parsePostText(post.data.body ?? '');
    for (const error of errors) add('post-syntax', where, error);
    devlogImage(post.data.hero, where, 'the lead image');
    const bodyVideos = blocks.flatMap((b) => (b.type === 'video' ? [b.id] : []));
    const listed = post.data.videos.map((v) => v.id);
    for (const v of post.data.videos) devlogImage(v.poster, where, `the poster of video ${v.id}`);
    for (const id of new Set(listed))
      if (listed.filter((x) => x === id).length > 1)
        add('post-video', where, `the video ${id} is listed twice`);
    for (const id of bodyVideos)
      if (!listed.includes(id)) add('post-video', where, `{{video:${id}}} is not listed in videos`);
    for (const id of listed)
      if (bodyVideos.filter((x) => x === id).length !== 1)
        add('post-video', where, `the video ${id} must appear in the text exactly once`);
    const figures = blocks.flatMap((b) => (b.type === 'figure' ? [b.media] : []));
    for (const id of figures) devlogImage(id, where, 'the figure');
    for (const id of new Set(figures))
      if (figures.filter((x) => x === id).length > 1)
        add('post-figure', where, `the image ${id} appears twice in the text`);
    for (const href of postLinks(blocks)) {
      const [path] = href.split('#');
      if (href.startsWith('https://')) {
        if (!verifiedLinks.has(href))
          add('post-link', where, `${href} is not a verified external link (src/config/site.ts)`);
      } else if (path?.startsWith('/devlog/') && path !== '/devlog/') {
        if (!postIds.has(path.slice('/devlog/'.length, -1)))
          add('post-link', where, `${href} is not a published post`);
      } else if (!path || !routePaths.has(path))
        add('post-link', where, `${href} is not a ready page of this site`);
    }
    if (post.data.tags.length !== new Set(post.data.tags).size)
      add('post-tags', where, 'a tag is listed twice');
  }

  // --- the changelog: only real releases, never plans -------------------------------------------
  const INTERNAL = /\b(sprint|work package|package \d+|ui\/ux|handover|milestone|roadmap)\b/i;
  const versions = new Map<string, string>();
  for (const entry of set.changelog) {
    const where = `changelog/${entry.id}`;
    const clash = versions.get(entry.data.version);
    if (clash)
      add('changelog-duplicate', where, `version ${entry.data.version} is also used by ${clash}`);
    versions.set(entry.data.version, entry.id);
    if (entry.data.publish !== 'published') continue;
    const release = releases.get(entry.data.release);
    if (release && release.data.state !== 'available' && release.data.state !== 'archived')
      add(
        'changelog-unreleased',
        where,
        `release ${entry.data.release} is ${release.data.state}: release notes exist only for a release that can be obtained`,
      );
    if (release && release.data.version !== entry.data.version)
      add(
        'changelog-version',
        where,
        `version ${entry.data.version} does not match release ${entry.data.release} (${release.data.version ?? 'none'})`,
      );
    if (release && release.data.releaseDate !== entry.data.date)
      add(
        'changelog-date',
        where,
        `date ${entry.data.date} does not match the release date of ${entry.data.release}`,
      );
    if (entry.data.added.length + entry.data.changed.length + entry.data.fixed.length === 0)
      add('changelog-empty', where, 'release notes need at least one added, changed or fixed note');
    for (const list of ['summary', 'added', 'changed', 'fixed', 'knownIssues'] as const) {
      const notes =
        list === 'summary' ? (entry.data.summary ? [entry.data.summary] : []) : entry.data[list];
      for (const note of notes)
        if (INTERNAL.test(note))
          add(
            'changelog-internal',
            where,
            `${list} mentions internal planning ("${INTERNAL.exec(note)![0]}"); release notes describe the build, not the plan`,
          );
    }
  }

  // --- features: stage and availability are separate ---------------------------------------------
  for (const f of set.features) {
    const where = `features/${f.id}`;
    const release = f.data.release ? releases.get(f.data.release) : undefined;
    if (f.data.availability === 'in-public-build') {
      if (!f.data.release)
        add('feature-claim', where, 'a feature in a public build must name its release');
      else if (release && release.data.state !== 'available' && release.data.state !== 'archived')
        add(
          'feature-claim',
          where,
          `release ${f.data.release} is ${release.data.state}, so no feature is in a public build yet`,
        );
      if (f.data.stage !== 'built')
        add('feature-claim', where, `a ${f.data.stage} feature cannot be in a public build`);
    } else if (f.data.release) {
      add(
        'feature-claim',
        where,
        'a feature that is not in a public build must not name a release',
      );
    }
  }

  // --- public text: tokens, links, claims --------------------------------------------------------
  const hasSteamRecord = set.releases.some((r) =>
    r.data.platforms.some((p) => p.distribution === 'steam'),
  );
  const hasWebRecord = set.releases.some((r) => r.data.platforms.some((p) => p.platform === 'web'));
  const seenText = new Map<string, string>();
  for (const [c, e] of publicEntries) {
    const blocked = new Set((e.data as { blockedBy?: readonly string[] }).blockedBy ?? []);
    for (const sourceId of blocked) {
      const src = sources.get(sourceId);
      if (src && src.data.status !== 'blocked') {
        add(
          'blockedby-not-blocked',
          `${c}/${e.id}`,
          `source "${sourceId}" is now ${src.data.status}; this text still says it is unconfirmed, so revisit it`,
        );
      }
    }
    for (const { field, text, allowDates, story } of textFields(c, e.data as never)) {
      const where = `${c}/${e.id}`;
      const at = `${field}`;
      if (hasStrayBraces(text)) add('token-malformed', where, `${at} has a malformed {{token}}`);
      if (
        MARKDOWN_COLLECTIONS.get(c)?.mode === 'paragraphs' &&
        field === MARKDOWN_COLLECTIONS.get(c)?.field &&
        MARKDOWN_SYNTAX.test(text)
      )
        add(
          'markdown-syntax',
          where,
          `${at} is shown as plain paragraphs; remove the Markdown syntax (emphasis, links, headings, lists, code)`,
        );
      if (RAW_URL.test(text))
        add('raw-url', where, `${at} contains a raw URL; use {{link:id}} or {{route:id}}`);
      for (const seg of parseRichText(text)) {
        if (seg.type === 'link') {
          const link = linkById.get(seg.id);
          if (!link || link.status !== 'verified' || !link.url)
            add('token-link', where, `${at}: {{link:${seg.id}}} is not a verified link`);
        } else if (seg.type === 'route') {
          const route = routeById.get(seg.id);
          if (!route || route.status !== 'ready')
            add('token-route', where, `${at}: {{route:${seg.id}}} is not a ready route`);
        } else if (seg.type === 'copy') {
          const target = set.copy.find((x) => x.id === seg.id);
          if (!target || target.data.publish !== 'published')
            add('token-copy', where, `${at}: {{copy:${seg.id}}} is not a published copy entry`);
          else if (/\{\{\s*(copy|release)\s*:/.test(target.data.text))
            add(
              'token-copy',
              where,
              `${at}: copy "${seg.id}" contains copy or release tokens (no nesting)`,
            );
        } else if (seg.type === 'release') {
          const release = set.releases.find(
            (r) => r.data.phase === seg.id && isPublic('releases', r.data),
          );
          if (!release)
            add(
              'token-release',
              where,
              `${at}: {{release:${seg.id}}} has no public release of that phase`,
            );
        }
      }
      if (story) {
        for (const re of STORY_CLAIMS)
          if (re.test(text))
            add('availability-claim', where, `${at} offers a build ("${re.exec(text)![0]}")`);
        if (PLACEHOLDER.test(text))
          add('placeholder-text', where, `${at} contains placeholder text`);
        if (FIXTURE.test(text)) add('fixture-in-content', where, `${at} mentions a fixture`);
        continue;
      }
      if (!anyAvailableRelease) {
        for (const re of AVAILABILITY_CLAIMS) {
          if (re.test(text))
            add(
              'availability-claim',
              where,
              `${at} claims availability ("${re.exec(text)![0]}") but no release is available`,
            );
        }
      }
      if (STATE_CLAIM.test(text))
        add(
          'state-claim',
          where,
          `${at} states an availability ("${STATE_CLAIM.exec(text)![0]}") by hand; use {{release:phase}}, which comes from the release record`,
        );
      if (DATE_UNCONFIRMED.test(text) && !blocked.has(SOURCE_DATES))
        add(
          'unconfirmed-needs-source',
          where,
          `${at} says dates are unconfirmed; list "${SOURCE_DATES}" in blockedBy`,
        );
      if (STEAM.test(text) && !blocked.has(SOURCE_STEAM) && !hasSteamRecord)
        add(
          'unconfirmed-needs-source',
          where,
          `${at} mentions Steam without a platform record; list "${SOURCE_STEAM}" in blockedBy`,
        );
      if (BROWSER.test(text) && !blocked.has(SOURCE_BROWSER) && !hasWebRecord)
        add(
          'unconfirmed-needs-source',
          where,
          `${at} mentions a browser version without a platform record; list "${SOURCE_BROWSER}" in blockedBy`,
        );
      if (!allowDates && (YEAR.test(text) || MONTH.test(text)))
        add('date-in-copy', where, `${at} contains a date; dates need a release or roadmap record`);
      if (PLACEHOLDER.test(text)) add('placeholder-text', where, `${at} contains placeholder text`);
      if (FIXTURE.test(text)) add('fixture-in-content', where, `${at} mentions a fixture`);
      const key = text.toLowerCase().replace(/\s+/g, ' ').trim();
      // A credit and a build context are meant to repeat across images: the same build is the same sentence.
      if (key.length >= 25 && field !== 'credit' && field !== 'context') {
        const clash = seenText.get(key);
        if (clash && clash !== `${where}.${at}`)
          add(
            'duplicate-copy',
            where,
            `${at} repeats the text of ${clash}; use {{copy:id}} instead`,
          );
        else seenText.set(key, `${where}.${at}`);
      }
    }
  }
  return issues;
}

/** Format issues for a terminal or a thrown error. */
export function formatIssues(issues: readonly Issue[]): string {
  return issues.map((i) => `  [${i.code}] ${i.where}: ${i.message}`).join('\n');
}
