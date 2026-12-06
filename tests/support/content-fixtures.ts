/**
 * Content fixtures for tests ONLY. They build small, valid content sets that tests then break on purpose.
 * Nothing here may ever be placed in src/content (the rules reject fixtures there).
 */
import { SCHEMAS } from '../../src/lib/content/schemas';
import type { CollectionName, ContentSet, Entry } from '../../src/lib/content/schemas';
import type { ContentContext } from '../../src/lib/content/rules';

export const ctx: ContentContext = {
  externalLinks: [
    { id: 'itch-io', url: 'https://example.test/itch', status: 'verified' },
    { id: 'steam', url: null, status: 'blocked' },
  ],
  routes: [
    { id: 'download', path: '/download/', status: 'ready' },
    { id: 'game', path: '/game/', status: 'ready' },
    { id: 'tracks', path: '/tracks/', status: 'planned' },
  ],
  assetExists: (relativePath) => relativePath !== 'media/missing.png',
};

type Raw = Record<string, unknown>;
type RawSet = Record<CollectionName, Record<string, Raw>>;

const src = (extra: Raw = {}): Raw => ({
  kind: 'game-doc',
  title: 'A source',
  location: 'docs/x.md',
  repo: 'riff-racers',
  checkedOn: '2026-11-29',
  status: 'verified',
  summary: 'A verified source.',
  ...extra,
});

/** The smallest valid, fully sourced content set. */
export function baseRaw(): RawSet {
  return {
    sources: {
      'ok-source': src(),
      'ok-two': src({ title: 'Another source' }),
      'planned-source': src({ status: 'planned' }),
      'release-dates': src({
        kind: 'project-brief',
        repo: undefined,
        location: 'Brief',
        status: 'blocked',
      }),
      'steam-availability': src({
        kind: 'project-brief',
        repo: undefined,
        location: 'Brief',
        status: 'blocked',
      }),
      'browser-build-availability': src({
        kind: 'project-brief',
        repo: undefined,
        location: 'Brief',
        status: 'blocked',
      }),
    },
    copy: {
      lead: {
        publish: 'published',
        text: 'A fast arcade racing game about speed and heavy music.',
        sources: ['ok-source'],
      },
    },
    worlds: {
      'world-one': {
        publish: 'published',
        order: 1,
        name: 'World One',
        genre: 'Metal',
        summary: 'The first world.',
        description:
          'World One is the first world, with tracks that each have their own genre flavour.',
        media: ['shot'],
        sources: ['ok-source'],
      },
    },
    tracks: {
      'track-one': {
        publish: 'published',
        order: 1,
        world: 'world-one',
        name: 'Track One',
        genre: 'Metal',
        summary:
          'The first track of the first world, written long enough to be a real meta description.',
        sources: ['ok-source'],
      },
      'track-two': {
        publish: 'published',
        order: 2,
        world: 'world-one',
        name: 'Track Two',
        genre: 'Thrash',
        summary:
          'The second track of the first world, written long enough to be a real meta description.',
        sources: ['ok-source'],
      },
    },
    drivers: {},
    karts: {},
    features: {},
    releases: {
      alpha: {
        state: 'upcoming',
        order: 1,
        phase: 'alpha',
        title: 'Alpha',
        summary: 'The first milestone.',
        sources: ['ok-source'],
      },
      beta: {
        state: 'upcoming',
        order: 2,
        phase: 'beta',
        title: 'Beta',
        summary: 'The second milestone.',
        sources: ['ok-source'],
      },
    },
    phases: {
      'phase-one': {
        publish: 'published',
        order: 1,
        title: 'Alpha',
        summary: 'The first playable phase of the game.',
        milestone: 'Public Alpha',
        sources: ['ok-source'],
      },
    },
    roadmap: {
      'step-alpha': {
        publish: 'published',
        phase: 'phase-one',
        sprint: 1,
        title: 'First sprint',
        summary: 'The first sprint and its planned release, written for players.',
        status: 'planned',
        targetVersion: '0.1.0',
        milestone: true,
        sources: ['ok-source'],
      },
    },
    scope: {},
    media: {
      shot: {
        publish: 'published',
        order: 1,
        kind: 'image',
        category: 'screenshot',
        file: 'media/shot.webp',
        context: 'From a development build; the build is not recorded.',
        alt: 'A red kart on a curving night road.',
        credit: 'Studio',
        provenance: 'Captured from a development build.',
        license: 'owner-supplied',
        approval: { by: 'owner', on: '2026-11-29', scope: 'website' },
        sources: ['ok-source'],
      },
    },
    devlog: {},
    changelog: {},
    faqs: {
      what: {
        publish: 'published',
        order: 1,
        question: 'What is it?',
        answer: '{{copy:lead}}',
        sources: ['ok-source'],
      },
    },
  };
}

export type Overrides = Partial<Record<CollectionName, Record<string, Raw | null>>>;

/** Apply overrides to the base: an object merges into an entry (or adds one), `null` removes it. */
export function build(overrides: Overrides = {}, base: RawSet = baseRaw()): ContentSet {
  const merged: RawSet = structuredClone(base);
  for (const [collection, entries] of Object.entries(overrides) as [
    CollectionName,
    Record<string, Raw | null>,
  ][]) {
    for (const [id, patch] of Object.entries(entries)) {
      if (patch === null) delete merged[collection][id];
      else merged[collection][id] = { ...(merged[collection][id] ?? {}), ...patch };
    }
  }
  const set: Record<string, Entry<CollectionName>[]> = {};
  for (const collection of Object.keys(merged) as CollectionName[]) {
    set[collection] = Object.entries(merged[collection]).map(
      ([id, raw]) => ({ id, data: SCHEMAS[collection].parse(raw) }) as Entry<CollectionName>,
    );
  }
  return set as unknown as ContentSet;
}
