/**
 * Sentences derived from a release record. Availability is never hand-written in content: the site says
 * what the record says, so it cannot go stale or claim more than the evidence supports.
 */
import type { EntryData } from './schemas';

type Release = EntryData<'releases'>;

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

/** `2026-11-29` -> `29 November 2026` (calendar arithmetic only, no time zones). */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number) as [number, number, number];
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

const DISTRIBUTION_NAME = {
  'itch-io': 'itch.io',
  steam: 'Steam',
  direct: 'a direct download',
} as const;

/** The one availability sentence for a release, by state. `draft` is never public and has no sentence. */
export function describeRelease(release: Release): string | undefined {
  switch (release.state) {
    case 'draft':
      return undefined;
    case 'upcoming':
      return release.releaseDate
        ? `The ${release.title} is not available yet. It is planned for ${formatDate(release.releaseDate)}.`
        : `The ${release.title} is not available yet. No release date is confirmed.`;
    case 'available': {
      const where = [
        ...new Set(
          release.platforms
            .filter((p) => p.availability === 'available')
            .map((p) => DISTRIBUTION_NAME[p.distribution]),
        ),
      ];
      return `The ${release.free ? 'free ' : ''}${release.title} is available${where.length ? ` on ${where.join(' and ')}` : ''}.`;
    }
    case 'archived':
      return `The ${release.title} is archived and no longer the current build.`;
  }
}
