/**
 * Renders docs/source-register.md from the content, so the register cannot drift from what the site
 * publishes. Pure: the same content always produces the same text (no timestamps).
 * Regenerate with `pnpm run content:register`; tests/source-register.test.ts fails if the file is stale.
 */
import { isPublic } from './rules';
import { COLLECTIONS } from './schemas';
import type { CollectionName, ContentSet, Entry } from './schemas';

const esc = (text: string) => text.replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim();
const code = (text: string) => `\`${text}\``;

/** A short label for a public entry, taken from whichever field names it. */
function label(collection: CollectionName, e: Entry<CollectionName>): string {
  const d = e.data as Record<string, unknown>;
  const text = (d.name ?? d.title ?? d.question ?? d.file ?? d.text ?? d.phase ?? e.id) as string;
  return collection === 'copy' ? esc(text).slice(0, 70) : esc(String(text));
}

export function renderSourceRegister(set: ContentSet): string {
  const out: string[] = [];
  const line = (text = '') => out.push(text);

  line('# Source register');
  line();
  line(
    '> Generated from `src/content` by `pnpm run content:register`. Do not edit by hand: change the content and regenerate.',
  );
  line();
  line(
    'Every public claim on the site comes from published content, and every published entry cites at least one **verified** source from the first table.',
  );
  line(
    'A source can be `verified` (checked and usable), `planned` (intended but not yet true) or `blocked` (must not be used publicly). Statements about what is **not** available yet, such as Steam or a date, are bound to blocked sources, so changing a source status flags every text that relied on it.',
  );
  line('How to add or change content: [docs/content.md](content.md).');
  line();

  line(`## Sources (${set.sources.length})`);
  line();
  line('| Id | Status | Kind | Location | Source date | Checked | What it supports |');
  line('| --- | --- | --- | --- | --- | --- | --- |');
  for (const s of [...set.sources].sort((a, b) => a.id.localeCompare(b.id))) {
    const d = s.data;
    const where = d.repo ? `${d.repo}: ${d.location}` : d.location;
    line(
      `| ${code(s.id)} | ${d.status} | ${d.kind} | ${esc(where)} | ${d.sourceDate ?? 'n/a'} | ${d.checkedOn} | ${esc(d.summary)} |`,
    );
  }
  line();

  const unusable = set.sources.filter((s) => s.data.status !== 'verified');
  line(`## Claims that must not be made (${unusable.length})`);
  line();
  line(
    'Blocked and planned sources. No published entry may cite them as evidence; only a `blockedBy` list may name a blocked source, to say a thing is still unconfirmed.',
  );
  line();
  for (const s of unusable.sort((a, b) => a.id.localeCompare(b.id)))
    line(`- ${code(s.id)} (${s.data.status}): ${esc(s.data.summary)}`);
  line();

  line('## Published content and its sources');
  line();
  line('| Entry | Text or name | Sources | Relies on unconfirmed |');
  line('| --- | --- | --- | --- |');
  let published = 0;
  for (const collection of COLLECTIONS) {
    if (collection === 'sources') continue;
    const entries = (set[collection] as readonly Entry<CollectionName>[])
      .filter((e) => isPublic(collection, e.data as never))
      .sort(
        (a, b) =>
          ((a.data as { order?: number }).order ?? 0) -
            ((b.data as { order?: number }).order ?? 0) || a.id.localeCompare(b.id),
      );
    for (const e of entries) {
      published++;
      const d = e.data as { sources?: readonly string[]; blockedBy?: readonly string[] };
      line(
        `| ${code(`${collection}/${e.id}`)} | ${label(collection, e)} | ${(d.sources ?? []).map(code).join(', ')} | ${(d.blockedBy ?? []).map(code).join(', ') || '-'} |`,
      );
    }
  }
  line();
  line(`${published} published entries.`);
  line();

  const media = set.media.filter((m) => isPublic('media', m.data));
  line(`## Assets that ship (${media.length})`);
  line();
  line('| Media | File | Licence | Approval | Derived from | Sources |');
  line('| --- | --- | --- | --- | --- | --- |');
  for (const m of media) {
    const d = m.data;
    line(
      `| ${code(m.id)} | ${code(`src/assets/${d.file}`)} | ${d.license} | ${d.approval ? `${d.approval.by}, ${d.approval.on}, ${d.approval.scope}` : 'MISSING'} | ${d.derivedFrom ? code(d.derivedFrom) : '-'} | ${d.sources.map(code).join(', ')} |`,
    );
  }
  line();

  const releases = [...set.releases].sort((a, b) => a.data.order - b.data.order);
  line(`## Release state (${releases.length})`);
  line();
  line('| Release | Phase | State | Version | Date | Platforms | Evidence |');
  line('| --- | --- | --- | --- | --- | --- | --- |');
  for (const r of releases) {
    const d = r.data;
    const platforms =
      d.platforms.map((p) => `${p.platform}/${p.distribution} (${p.availability})`).join(', ') ||
      'none';
    line(
      `| ${code(r.id)} | ${d.phase} | ${d.state} | ${d.version ?? '-'} | ${d.releaseDate ?? 'none'} | ${platforms} | ${d.evidence.map(code).join(', ') || '-'} |`,
    );
  }
  line();
  return `${out.join('\n')}\n`;
}

/**
 * Verified sources that were last checked more than `maxAgeDays` before `today` (both `YYYY-MM-DD`).
 * The release gate re-verifies these: the game repository moves fast, so a register entry is a snapshot.
 */
export function findStaleSources(set: ContentSet, today: string, maxAgeDays = 30): string[] {
  const dayMs = 24 * 60 * 60 * 1000;
  const now = Date.parse(`${today}T00:00:00Z`);
  return set.sources
    .filter(
      (s) =>
        s.data.status === 'verified' &&
        (now - Date.parse(`${s.data.checkedOn}T00:00:00Z`)) / dayMs > maxAgeDays,
    )
    .map((s) => s.id)
    .sort();
}
