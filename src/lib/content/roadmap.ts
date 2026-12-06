/**
 * The roadmap as the pages show it, derived from content: phases, their sprints, the releases behind each sprint and
 * the planned scope. Pure (no Astro runtime), so the roadmap page, the start page and the unit tests read the same
 * view. Everything that can be counted from the data is counted here, never written by hand: the sprint ranges, the
 * status and target version of a phase, the latest release, the current sprint, and the numbers of the planned scope.
 *
 * The status vocabulary (labels, icon shapes, colour tones) is defined once, here, for every page.
 */
import { publicEntries } from './public';
import { ROADMAP_STATUSES } from './schemas';
import type { ContentSet, Entry, RoadmapStatus } from './schemas';
import { compareVersions } from './semver';

export { ROADMAP_STATUSES };
export type { RoadmapStatus };

/**
 * Public label, icon shape and colour tone of each status. The label is always shown: colour and shape only repeat it.
 * Tones map to `--color-roadmap-<tone>` in tokens.css.
 */
export const STATUS_META: Readonly<
  Record<RoadmapStatus, { readonly label: string; readonly icon: StatusIcon }>
> = {
  planned: { label: 'Planned', icon: 'diamond' },
  todo: { label: 'TODO – Up Next', icon: 'arrow' },
  'in-development': { label: 'In Development', icon: 'half' },
  testing: { label: 'Testing & QA', icon: 'triangle' },
  'release-ready': { label: 'Release Ready', icon: 'flag' },
  released: { label: 'Released', icon: 'check' },
  'on-hold': { label: 'On Hold', icon: 'pause' },
  postponed: { label: 'Postponed', icon: 'clock' },
  cancelled: { label: 'Cancelled', icon: 'cross' },
};
export type StatusIcon =
  'diamond' | 'arrow' | 'half' | 'triangle' | 'flag' | 'check' | 'pause' | 'clock' | 'cross';

/** Work has started on these: the current sprint is the first of them. */
export const ACTIVE_STATUSES: readonly RoadmapStatus[] = [
  'todo',
  'in-development',
  'testing',
  'release-ready',
];

/** A release that ships, or shipped, a build: what "released" rests on. */
const isBuilt = (r: Entry<'releases'>) =>
  r.data.state === 'available' || r.data.state === 'archived';

const pad = (n: number) => String(n).padStart(2, '0');

/** `Sprint 05`, or `Sprints 01–04` for a range. */
export function sprintLabel(first: number, last = first): string {
  return first === last ? `Sprint ${pad(first)}` : `Sprints ${pad(first)}–${pad(last)}`;
}

/** 1 -> I, 4 -> IV, 9 -> IX: DLC numbers. */
export function toRoman(n: number): string {
  const table = [
    [1000, 'M'],
    [900, 'CM'],
    [500, 'D'],
    [400, 'CD'],
    [100, 'C'],
    [90, 'XC'],
    [50, 'L'],
    [40, 'XL'],
    [10, 'X'],
    [9, 'IX'],
    [5, 'V'],
    [4, 'IV'],
    [1, 'I'],
  ] as const;
  let rest = n;
  let out = '';
  for (const [value, numeral] of table) {
    while (rest >= value) {
      out += numeral;
      rest -= value;
    }
  }
  return out;
}

export interface RoadmapItemView {
  readonly entry: Entry<'roadmap'>;
  readonly id: string;
  readonly label: string;
  readonly firstSprint: number;
  readonly lastSprint: number;
  /** Public release records of this item, oldest version first. */
  readonly releases: readonly Entry<'releases'>[];
  /** The first release of this item that shipped a build (its sprint release), if any. */
  readonly shipped?: Entry<'releases'>;
  /** The confirmed date: the shipped release's date, else a confirmed target date, else null ("not announced"). */
  readonly releaseDate: string | null;
  readonly changelog: readonly Entry<'changelog'>[];
  readonly devlog: readonly Entry<'devlog'>[];
  /** The published world page of this item's music world, when one exists. */
  readonly world?: Entry<'worlds'>;
  /** The published tracks of that world, in track order (empty while a world is only planned). */
  readonly tracks: readonly Entry<'tracks'>[];
}

export interface PhaseView {
  readonly entry: Entry<'phases'>;
  readonly id: string;
  readonly number: string;
  readonly label: string;
  readonly items: readonly RoadmapItemView[];
  readonly status: RoadmapStatus;
  readonly milestoneItem?: RoadmapItemView;
  /** The version that reaches the milestone: the actual version once shipped, else the target. */
  readonly milestoneVersion?: string;
  /** Open by default: the phase of the current sprint. */
  readonly expanded: boolean;
}

export interface ScopeView {
  readonly sprints: number;
  readonly worlds: { readonly base: number; readonly dlc: number; readonly total: number };
  readonly tracks: { readonly base: number; readonly dlc: number; readonly total: number };
  readonly layouts: { readonly base: number; readonly dlc: number; readonly total: number };
  readonly layoutNames: readonly string[];
  readonly tracksPerWorld: number;
  readonly drivers: number;
  readonly dlcCount: number;
  readonly platforms: readonly { readonly platform: string; readonly name: string }[];
}

export interface RoadmapView {
  readonly phases: readonly PhaseView[];
  readonly items: readonly RoadmapItemView[];
  /** The newest available release (by version), with the item it shipped. */
  readonly latest?: { readonly release: Entry<'releases'>; readonly item?: RoadmapItemView };
  /** The current development focus: the first active item, else the first planned one. */
  readonly current?: RoadmapItemView;
  readonly scope?: ScopeView;
}

/** Combine the status of a phase's items into one: what a reader of the phase header needs to know. */
export function phaseStatus(statuses: readonly RoadmapStatus[]): RoadmapStatus {
  const has = (s: RoadmapStatus) => statuses.includes(s);
  const open = statuses.filter((s) => s !== 'released' && s !== 'cancelled');
  if (statuses.length > 0 && statuses.every((s) => s === 'cancelled')) return 'cancelled';
  if (open.length === 0) return 'released';
  if (has('in-development') || has('testing') || has('release-ready') || has('released'))
    return 'in-development';
  if (has('todo')) return 'todo';
  if (open.every((s) => s === 'on-hold')) return 'on-hold';
  if (open.every((s) => s === 'postponed')) return 'postponed';
  return 'planned';
}

export function buildRoadmap(set: ContentSet): RoadmapView {
  const releases = publicEntries(set, 'releases');
  const changelog = publicEntries(set, 'changelog');
  const posts = publicEntries(set, 'devlog');
  const worlds = publicEntries(set, 'worlds');
  const tracks = publicEntries(set, 'tracks');

  const items: RoadmapItemView[] = publicEntries(set, 'roadmap')
    .sort((a, b) => a.data.sprint - b.data.sprint)
    .map((entry) => {
      const own = releases
        .filter((r) => r.data.roadmap === entry.id && r.data.version)
        .sort((a, b) => compareVersions(a.data.version!, b.data.version!));
      const shipped = own.find(isBuilt);
      const last = entry.data.lastSprint ?? entry.data.sprint;
      const world =
        entry.data.musicWorld === undefined
          ? undefined
          : worlds.find((w) => w.data.order === entry.data.musicWorld);
      return {
        entry,
        id: entry.id,
        label: sprintLabel(entry.data.sprint, last),
        firstSprint: entry.data.sprint,
        lastSprint: last,
        releases: own,
        shipped,
        releaseDate: shipped?.data.releaseDate ?? entry.data.targetDate,
        changelog: changelog.filter((c) => own.some((r) => r.id === c.data.release)),
        devlog: entry.data.devlog.flatMap((id) => posts.filter((p) => p.id === id)),
        world,
        tracks: world
          ? tracks
              .filter((t) => t.data.world === world.id)
              .sort((a, b) => a.data.order - b.data.order)
          : [],
      };
    });

  const current =
    items.find((i) => ACTIVE_STATUSES.includes(i.entry.data.status)) ??
    items.find((i) => i.entry.data.status === 'planned');

  const phases: PhaseView[] = publicEntries(set, 'phases').map((entry) => {
    const own = items.filter((i) => i.entry.data.phase === entry.id);
    const milestoneItem = own.find((i) => i.entry.data.milestone);
    const first = own[0]?.firstSprint;
    const last = own.at(-1)?.lastSprint;
    return {
      entry,
      id: entry.id,
      number: `Phase ${pad(entry.data.order)}`,
      label: first === undefined || last === undefined ? '' : sprintLabel(first, last),
      items: own,
      status: phaseStatus(own.map((i) => i.entry.data.status)),
      milestoneItem,
      milestoneVersion: milestoneItem
        ? (milestoneItem.shipped?.data.version ?? milestoneItem.entry.data.targetVersion)
        : undefined,
      expanded: current !== undefined && own.includes(current),
    };
  });

  const available = releases
    .filter((r) => r.data.state === 'available' && r.data.version)
    .sort((a, b) => compareVersions(b.data.version!, a.data.version!));
  const latestRelease = available[0];

  const scopeEntry = publicEntries(set, 'scope')[0];
  let scope: ScopeView | undefined;
  if (scopeEntry) {
    const worldNumbers = (dlc: boolean) =>
      new Set(
        items
          .filter((i) => i.entry.data.musicWorld !== undefined)
          .filter((i) => (i.entry.data.dlc !== undefined) === dlc)
          .map((i) => i.entry.data.musicWorld),
      ).size;
    const base = worldNumbers(false);
    const dlc = worldNumbers(true);
    const perWorld = scopeEntry.data.tracksPerWorld;
    const layoutsPerTrack = scopeEntry.data.layouts.length;
    scope = {
      sprints: Math.max(0, ...items.map((i) => i.lastSprint)),
      worlds: { base, dlc, total: base + dlc },
      tracks: { base: base * perWorld, dlc: dlc * perWorld, total: (base + dlc) * perWorld },
      layouts: {
        base: base * perWorld * layoutsPerTrack,
        dlc: dlc * perWorld * layoutsPerTrack,
        total: (base + dlc) * perWorld * layoutsPerTrack,
      },
      layoutNames: scopeEntry.data.layouts,
      tracksPerWorld: perWorld,
      drivers: scopeEntry.data.drivers,
      dlcCount: new Set(items.flatMap((i) => (i.entry.data.dlc ? [i.entry.data.dlc] : []))).size,
      platforms: scopeEntry.data.platforms,
    };
  }

  return {
    phases,
    items,
    latest: latestRelease
      ? {
          release: latestRelease,
          item: items.find((i) => i.id === latestRelease.data.roadmap),
        }
      : undefined,
    current,
    scope,
  };
}
