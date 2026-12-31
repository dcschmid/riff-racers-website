/**
 * Content schemas: the shape of every entry in src/content/<collection>/*.yaml.
 *
 * Pure (no Astro runtime imports) so that the build, the unit tests, Playwright and scripts all use the
 * same definition. Every object is strict: an unknown or misspelled field fails validation.
 *
 * Ids are the file names (kebab-case, permanent). References are plain ids, checked by `rules.ts`.
 * See docs/content.md for the editing workflow.
 */
import { z } from 'astro/zod';

export const COLLECTIONS = [
  'sources',
  'copy',
  'worlds',
  'tracks',
  'drivers',
  'karts',
  'features',
  'releases',
  'phases',
  'roadmap',
  'scope',
  'media',
  'faqs',
  'devlog',
  'changelog',
] as const;
export type CollectionName = (typeof COLLECTIONS)[number];

/** Permanent, URL-safe identifier. Used as the file name and in references. */
export const idSchema = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'use lowercase letters, digits and single hyphens');

/**
 * A calendar date as `YYYY-MM-DD`. Astro's YAML loader turns an unquoted `2026-11-29` into a Date, while the
 * `yaml` package used by tests and scripts keeps a string; both are accepted and normalised to the string.
 */
const isoDate = z.preprocess(
  (value) =>
    value instanceof Date && !Number.isNaN(value.valueOf())
      ? value.toISOString().slice(0, 10)
      : value,
  z.iso.date(),
);
const text = (max: number) => z.string().trim().min(1).max(max);
const order = z.number().int().positive();
/** Editorial state. Only `published` entries can reach a public page. */
const publish = z.enum(['draft', 'published']);
/** Source ids backing the entry. A published entry needs at least one, all verified (rules.ts). */
const sources = z.array(idSchema).default([]);
/**
 * Blocked sources this text still relies on ("Steam is not confirmed"). Each must be `blocked` in the register;
 * when its status changes the text fails validation and must be revisited.
 */
const blockedBy = z.array(idSchema).default([]);

/** Where a fact comes from. The register is documentation; sources are never rendered publicly. */
export const sourceSchema = z.strictObject({
  kind: z.enum([
    'game-config',
    'game-doc',
    'public-page',
    'owner-statement',
    'project-brief',
    'asset-record',
    'website-check',
  ]),
  title: text(120),
  /** A path inside `repo`, or a URL for public pages. */
  location: text(240),
  repo: z.enum(['riff-racers', 'brimframe', 'riff-racers-website']).optional(),
  /** When this register entry was last checked against the source. */
  checkedOn: isoDate,
  /** The source's own date (last commit, publication), when known. */
  sourceDate: isoDate.optional(),
  /** verified: checked and usable. planned: intended, not yet true. blocked: must not be used publicly. */
  status: z.enum(['verified', 'planned', 'blocked']),
  summary: text(400),
  license: text(160).optional(),
});

/** Reusable site copy, so that one sentence is written once. */
export const copySchema = z.strictObject({
  publish,
  text: text(400),
  sources,
  blockedBy,
});

/** A YouTube video id: eleven characters. */
const youtubeId = z.string().regex(/^[A-Za-z0-9_-]{11}$/);

export const worldSchema = z.strictObject({
  publish,
  order,
  name: text(80),
  genre: text(60),
  /** Lead paragraph on the world page. */
  summary: text(240),
  /** Meta description of the world page. */
  description: z.string().trim().min(50).max(160),
  /** Name of the accent block in src/styles/worlds.css (for example `metal`). Optional: no accent means the core look. */
  accent: idSchema.optional(),
  /** The look of the world, from the game's art direction. Optional. */
  visualDirection: text(300).optional(),
  /**
   * YouTube id of the video at the top of the world page. A published devlog post must list the same video: its title
   * and poster come from there, so they are written down once. Without a video the first `media` leads the page.
   */
  video: youtubeId.optional(),
  /** Media shown on the world page (ids of published media). */
  media: z.array(idSchema).default([]),
  sources,
});

/** A named part of a track (a section, hazard, jump, shortcut or the pit lane) with an optional note of one to four sentences. */
const trackPart = z.strictObject({ name: text(60), note: text(260).optional() });

export const trackSchema = z.strictObject({
  publish,
  /** Position inside its world. */
  order,
  world: idSchema,
  name: text(80),
  genre: text(60),
  /** The id this track has inside the game (snake_case), for traceability. */
  gameId: z
    .string()
    .regex(/^[a-z0-9]+(?:_[a-z0-9]+)*$/)
    .optional(),
  /** What the track is, in one sentence. The game's own one-line description, and the lead of the track page. */
  summary: z.string().trim().min(50).max(160),
  /** The meta description (search results, link previews). Names the game; without it the summary is used. */
  description: z.string().trim().min(50).max(160).optional(),
  /** One or two short sentences for the track lists on the worlds pages: what you see there first. */
  hook: text(120).optional(),
  /** Where and when the track is set, for example the time of day and the landmark. */
  setting: text(100).optional(),
  /** What the track looks like and how the lap runs, one text per paragraph. */
  story: z.array(text(400)).max(4).default([]),
  /** The weather the track can have, as the game's weather profile states it. */
  weather: text(260).optional(),
  /** Advice for the first laps, each one following from the game's track docs. */
  tips: z.array(text(220)).max(5).default([]),
  /** The game's difficulty rating for the track, 1 (easiest) to 5. */
  difficulty: z.number().int().min(1).max(5).optional(),
  /** Named parts, each stated by the game's track docs. Leave a list empty when nothing is documented. */
  sections: z.array(trackPart).default([]),
  hazards: z.array(trackPart).default([]),
  jumps: z.array(trackPart).default([]),
  shortcuts: z.array(trackPart).default([]),
  pitLane: trackPart.optional(),
  /** Id of a published capture of this track (the lead image). */
  media: idSchema.optional(),
  /** Id of a published capture for link previews, when the lead image does not suit (it shows the game's former name). */
  preview: idSchema.optional(),
  /** Id of a published `track-map` image: the whole lap seen from above. Shown on the track page and on the world page. */
  map: idSchema.optional(),
  /** More captures, each showing one part of the track (ids of published media). */
  gallery: z.array(idSchema).default([]),
  sources,
});

const characterBase = {
  publish,
  order,
  name: text(80),
  /** The permanent id the game uses (snake_case), for traceability. */
  gameId: z
    .string()
    .regex(/^[a-z0-9]+(?:_[a-z0-9]+)*$/)
    .optional(),
  /** One or two sentences, only what a verified source states. For a driver: the lead of the page, the card in the directory and the meta description. */
  summary: text(300).optional(),
  media: idSchema.optional(),
  sources,
};
export const driverSchema = z.strictObject({
  ...characterBase,
  /** Nickname, as the owner wrote it. */
  epithet: text(60).optional(),
  /** The music style the driver stands for. */
  genre: text(80).optional(),
  /** Three to five words for the character of the driver. */
  traits: z.array(text(30)).min(3).max(5).optional(),
  /** One line the driver says. Written without quotation marks; the page adds them. */
  quote: text(120).optional(),
  /** The long biography: the body of the `.md` file, plain paragraphs. */
  story: text(1600).optional(),
  /** How the driver races, as the owner's profile tells it. A character trait, not a statistic of the game. */
  style: text(200).optional(),
  strength: text(200).optional(),
  weakness: text(200).optional(),
  goal: text(200).optional(),
  /** How the game drives this driver when the computer is at the wheel. Every statement needs a value in the game's own data. */
  computer: text(320).optional(),
  /** The driver the game itself pairs them with (six pairs). Must be listed in `grid`, and the pair must be mutual. */
  pair: idSchema.optional(),
  /** Friends and rivals, one sentence each. Mutual: whoever is named here names this driver too. */
  grid: z.array(z.strictObject({ driver: idSchema, text: text(200) })).default([]),
  /** More pictures (ids of published media). Each must name the driver in its alt text. */
  gallery: z.array(idSchema).default([]),
});
export const kartSchema = z.strictObject({
  ...characterBase,
  /** The driver this kart is paired with. The game fixes the pair: nobody can drive another kart. */
  driver: idSchema,
  /** What the kart looks like, as its picture shows it. */
  look: text(300).optional(),
});

/**
 * A gameplay feature. `stage` is how far development is; `availability` is whether any public build
 * contains it. They are separate on purpose: a built feature is not available until a public release
 * with evidence contains it, and a planned feature can never be presented as available.
 */
export const featureSchema = z.strictObject({
  publish,
  order,
  title: text(80),
  summary: text(240),
  stage: z.enum(['planned', 'in-development', 'built']),
  availability: z.enum(['not-in-public-build', 'in-public-build']),
  /** The release that contains it. Required when `availability` is `in-public-build`, forbidden otherwise. */
  release: idSchema.optional(),
  sources,
});

const platformSchema = z.strictObject({
  platform: z.enum(['windows', 'linux', 'macos', 'web']),
  distribution: z.enum(['itch-io', 'steam', 'direct']),
  availability: z.enum(['planned', 'available']),
  /** Id of a verified link in src/config/site.ts. Required when available. */
  link: idSchema.optional(),
});

/** A semantic version (MAJOR.MINOR.PATCH with an optional pre-release such as `-alpha.1`). Compared in semver.ts. */
const version = z
  .string()
  .regex(/^\d+\.\d+\.\d+(?:-[0-9A-Za-z]+(?:\.[0-9A-Za-z]+)*)?$/, 'use MAJOR.MINOR.PATCH[-pre.N]');

/**
 * A release record: a build that exists or is announced, independent of marketing copy. `state` drives what the site
 * may claim: draft (internal), upcoming (announced, no build), available (a build can be obtained), archived.
 * The plan (target versions per sprint) lives in the roadmap; this is what really shipped, so the actual `version`
 * can differ from the roadmap's target. Several releases may belong to one roadmap item (a sprint release and later
 * maintenance or hotfix releases).
 */
export const releaseSchema = z.strictObject({
  state: z.enum(['draft', 'upcoming', 'available', 'archived']),
  order,
  /** The public channel this release belongs to: the {{release:alpha}} sentence and "Play Alpha" read it. */
  phase: z.enum(['alpha', 'beta', 'demo']),
  /** sprint: the planned release of a roadmap item. maintenance or hotfix: a later fix release of the same item. */
  kind: z.enum(['sprint', 'maintenance', 'hotfix']).default('sprint'),
  /** The roadmap item (sprint) this release ships. */
  roadmap: idSchema.optional(),
  title: text(80),
  summary: text(240),
  /** Build version, as in game/core/version.lua. Required when available or archived. */
  version: version.nullable().default(null),
  buildId: text(80).nullable().default(null),
  /** The build costs nothing: the sentence about an available release then says "The free Alpha". */
  free: z.boolean().optional(),
  releaseDate: isoDate.nullable().default(null),
  /** Source that confirms the date. Required whenever a date is set. */
  dateSource: idSchema.optional(),
  platforms: z.array(platformSchema).default([]),
  /** Proof that the build exists (required when available or archived). */
  evidence: z.array(idSchema).default([]),
  sources,
});

/** A development phase of the roadmap (Alpha, Road to Beta, ...). Its sprints, version and status come from the roadmap items. */
export const phaseSchema = z.strictObject({
  publish,
  /** The phase number, shown as "Phase 01". Phases are numbered 1, 2, 3, ... without gaps. */
  order,
  title: text(60),
  summary: text(300),
  /** The milestone the phase works towards ("Public Beta"). Exactly one roadmap item of the phase reaches it. */
  milestone: text(60),
  sources,
});

/**
 * The development status of a roadmap item. Public labels, icons and colours live in roadmap.ts.
 * `released` needs an available or archived release record that points at the item (rules.ts).
 */
export const ROADMAP_STATUSES = [
  'planned',
  'todo',
  'in-development',
  'testing',
  'release-ready',
  'released',
  'on-hold',
  'postponed',
  'cancelled',
] as const;
export type RoadmapStatus = (typeof ROADMAP_STATUSES)[number];

/**
 * One item of the public roadmap: a sprint and its planned release. The file name is the id and the page anchor
 * (`sprint-05`). Sprints are numbered without gaps; an item can cover a range (`sprint` to `lastSprint`).
 */
export const roadmapSchema = z.strictObject({
  publish,
  /** Id of the phase this item belongs to. */
  phase: idSchema,
  sprint: z.number().int().positive(),
  /** For an item that covers several sprints (the Alpha: sprints 1 to 4). */
  lastSprint: z.number().int().positive().optional(),
  title: text(100),
  /**
   * The overview: what the release is planned to bring players and why it matters, in two to four plain sentences.
   * Always visible on the roadmap. No dates, no promises.
   */
  summary: text(480),
  /** Optional: how the update is meant to change a race for the player, in one or two sentences. */
  playerExperience: text(280).optional(),
  /** Optional: how this release leads to its phase's milestone. Only where it adds something; never boilerplate. */
  milestoneContext: text(280).optional(),
  status: z.enum(ROADMAP_STATUSES),
  /** The planned version of the release of this item. The actual version is on the release record. */
  targetVersion: version,
  /** True for the item that reaches its phase's milestone. */
  milestone: z.boolean().default(false),
  /** The number of the music world this item adds or belongs to (Metal World is 1). */
  musicWorld: z.number().int().positive().optional(),
  /** The DLC expansion this item supports (1 = DLC I). */
  dlc: z.number().int().positive().optional(),
  /**
   * The planned highlights, four to six for a planned sprint. Plans, not promises: a released item keeps them as its
   * original plan, and what actually shipped is in its release notes.
   */
  features: z.array(z.string().trim().min(3).max(90)).max(8).default([]),
  /**
   * How firm the wording is. `documented`: backed by the sprint's own design brief (a project-brief or game-doc
   * source). `provisional`: written from the long-term roadmap only; the details may change once the sprint is designed.
   */
  contentStatus: z.enum(['documented', 'provisional']).default('provisional'),
  /** Only with musicWorld: the identity of the world this item adds (music, look, how it races). */
  worldOverview: text(600).optional(),
  /** Only with musicWorld and only approved names: the world's tracks and their genres. Unnamed tracks stay out. */
  plannedTracks: z
    .array(z.strictObject({ name: text(60), genre: text(60) }))
    .max(5)
    .default([]),
  /** One extra sentence, for a condition the reader must know (the full release is a proposal). */
  note: text(240).optional(),
  /** Ids of published devlog posts about this item. */
  devlog: z.array(idSchema).default([]),
  /** Only a confirmed date, with a dateSource. Release dates of shipped items come from the release record. */
  targetDate: isoDate.nullable().default(null),
  dateSource: idSchema.optional(),
  sources,
});

/**
 * The planned scope of the whole game (one entry). The counts of sprints, worlds and DLC come from the roadmap; this
 * adds what the roadmap does not say: tracks per world, the layouts of a track, the size of the field and the planned
 * native platforms.
 */
export const scopeSchema = z.strictObject({
  publish,
  tracksPerWorld: z.number().int().positive(),
  /** The planned layouts of every track, in order (Original, Reverse, ...). */
  layouts: z.array(text(30)).min(1).max(8),
  drivers: z.number().int().positive(),
  /** Native platforms planned for future releases. Never a claim about a released build. */
  platforms: z
    .array(z.strictObject({ platform: z.enum(['windows', 'linux', 'macos']), name: text(40) }))
    .min(1),
  sources,
});

const assetFile = z
  .string()
  .regex(/^[a-z0-9][a-z0-9/._-]*\.(png|jpe?g|webp)$/i)
  .refine(
    (value) => !value.includes('..') && !value.includes('//'),
    'no .. and no empty path segment',
  );

/** An image that ships on the site, with provenance and the owner's approval. */
export const mediaSchema = z.strictObject({
  publish,
  order,
  kind: z.literal('image'),
  /**
   * What kind of image this is: it decides where it is shown (gallery, press kit) and what it may be used for.
   * `social-card` is a derived link-preview card (the site's, or one that `shows` a driver); it is not a promotional asset and is never offered for download.
   * `devlog` is an image that belongs to a devlog post: shown there and in the pictures of a driver it names, not on the media page, never offered for download.
   * `kart` is a picture of one kart: shown on the page of its driver, not in the gallery, never offered for download.
   * `track-map` is an overview of one whole track: shown on that track's page, on its world's page and in devlog posts, not in the gallery, never offered for download.
   */
  category: z.enum([
    'screenshot',
    'character',
    'logo',
    'key-art',
    'social-card',
    'devlog',
    'kart',
    'track-map',
  ]),
  /**
   * Path inside src/assets. No `..`, no leading slash and no backslash, so a record can never point at a file
   * outside the asset folder (the press kit serves files from this path).
   */
  file: assetFile,
  /** Other sizes or formats of the same artwork, supplied by the owner and used by page code. Never a press download. */
  exports: z.array(assetFile).optional(),
  alt: z.string().trim().min(10).max(300),
  caption: text(200).optional(),
  credit: text(80),
  /** How it was captured or produced. */
  provenance: text(300),
  /** The game build and situation the image shows, as recorded. A screenshot must say; a date is allowed here. */
  context: text(160).optional(),
  /** The day it was captured or rendered, when a source records it. */
  capturedOn: isoDate.optional(),
  license: z.enum(['owner-supplied', 'ofl-1.1', 'cc0-1.0']),
  approval: z
    .strictObject({ by: z.literal('owner'), on: isoDate, scope: z.literal('website') })
    .optional(),
  /**
   * Approval to offer the original as a press-kit download. It is a separate decision from showing the image on
   * the site, because a download allows reuse. Only logos, key art and screenshots can be offered.
   */
  press: z.strictObject({ by: z.literal('owner'), on: isoDate }).optional(),
  /** For derived files: the media entry this one was made from. */
  derivedFrom: idSchema.optional(),
  /** The driver or kart this image shows. A driver or kart can only use an image that shows it. */
  shows: z.strictObject({ driver: idSchema.optional(), kart: idSchema.optional() }).optional(),
  sources,
});

export const faqSchema = z.strictObject({
  publish,
  order,
  question: text(120),
  /** Supports {{link:id}}, {{route:id}}, {{copy:id}} and {{release:phase}} tokens, never raw URLs (rich-text.ts). */
  answer: text(500),
  sources,
  blockedBy,
});

/** A trailer of a post. It is shown as a poster and loads from youtube-nocookie.com only after a click. */
export const postVideoSchema = z.strictObject({
  id: youtubeId,
  /** The title of the video as published. */
  title: text(140),
  /** The poster shown before the click: a published `devlog` image. */
  poster: idSchema,
});

/**
 * A devlog post about this game, written by the studio and kept here. The front matter is this schema; the
 * running text is the Markdown body, read by the strict subset in post-text.ts. The file name is the post's
 * address: /devlog/<id>/ (the same slug the post had on the studio's site).
 */
export const devlogSchema = z.strictObject({
  publish,
  /** The day the post was published. */
  date: isoDate,
  title: text(140),
  /** The byline as the studio's site gave it. Optional: shown only when a post has one. */
  author: text(80).optional(),
  /** The title of the browser tab and link previews, when it differs from the headline. */
  seoTitle: text(70).optional(),
  /** Meta description of the post page. */
  description: z.string().trim().min(50).max(160),
  /** A longer teaser for the list; the description is used when there is none. */
  teaser: text(300).optional(),
  /** The line above the headline ("Riff Racers – Track 04: THUNDERFORGE."). */
  kicker: text(120).optional(),
  tags: z.array(idSchema).default([]),
  /** The lead image: a published `devlog` image. */
  hero: idSchema,
  videos: z.array(postVideoSchema).default([]),
  /** The text of the post, set from the Markdown body (markdown.ts). A published post needs one (rules.ts). */
  body: z.string().min(200).optional(),
  sources,
});

const noteList = z.array(text(200)).default([]);

/**
 * The release notes of one official release. It exists only for a release that can really be obtained
 * (state available or archived) and repeats that release's version and date. Notes are about the player-visible
 * build; internal sprint plans, work packages and engineering reports are not release notes (rules.ts).
 */
export const changelogSchema = z.strictObject({
  publish,
  release: idSchema,
  version,
  date: isoDate,
  summary: text(240).optional(),
  added: noteList,
  changed: noteList,
  fixed: noteList,
  /** Known problems of this release, stated plainly. */
  knownIssues: noteList,
  sources,
});

export const SCHEMAS = {
  sources: sourceSchema,
  copy: copySchema,
  worlds: worldSchema,
  tracks: trackSchema,
  drivers: driverSchema,
  karts: kartSchema,
  features: featureSchema,
  releases: releaseSchema,
  phases: phaseSchema,
  roadmap: roadmapSchema,
  scope: scopeSchema,
  media: mediaSchema,
  faqs: faqSchema,
  devlog: devlogSchema,
  changelog: changelogSchema,
} as const satisfies Record<CollectionName, z.ZodType>;

export type EntryData<K extends CollectionName> = z.infer<(typeof SCHEMAS)[K]>;
export interface Entry<K extends CollectionName> {
  readonly id: string;
  readonly data: EntryData<K>;
}
/** Every entry of every collection, in every state. */
export type ContentSet = { readonly [K in CollectionName]: readonly Entry<K>[] };
