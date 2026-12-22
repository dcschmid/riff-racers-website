/**
 * Title and meta description of a driver page, from the driver's own record. Shared by the page and by the
 * public page list (sitemaps, tests), so they always agree. Pure.
 */
import type { EntryData } from './schemas';

type Driver = EntryData<'drivers'>;

/** `Mika Blaze: The Headliner`, or just the name when there is no nickname. */
export const driverTitle = (d: Pick<Driver, 'name' | 'epithet'>): string =>
  d.epithet ? `${d.name}: ${d.epithet}` : d.name;

/** The meta description: name, nickname and the short biography, or a plain line when there is none. */
export function driverDescription(
  d: Pick<Driver, 'name' | 'epithet' | 'summary' | 'genre'>,
): string {
  const head = d.epithet ? `${d.name}, ${d.epithet}` : d.name;
  if (d.summary) return `${head}: ${d.summary}`;
  return `${head} is a Riffcharged Racing driver${d.genre ? `, racing to ${d.genre}` : ''}.`;
}
