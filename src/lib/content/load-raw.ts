/**
 * Reads src/content from disk with Node, outside Astro. Used by the unit tests, Playwright, and the
 * scripts (`pnpm run content:check`, `content:register`). The site build reads the same files through
 * Astro's content layer (src/content.config.ts); both use the schemas in schemas.ts and the rules in rules.ts.
 */
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';
import { ROUTES } from '../../config/routes';
import { EXTERNAL_LINKS } from '../../config/site';
import { imageSize } from './image-size';
import { extensionOf, formatOf, mergeBody, splitFrontmatter } from './markdown';
import type { FileInfo } from './manifest';
import { formatIssues, validateContent } from './rules';
import type { ContentContext, Issue } from './rules';
import { COLLECTIONS, SCHEMAS } from './schemas';
import type { CollectionName, ContentSet, Entry } from './schemas';

export const REPO_ROOT = fileURLToPath(new URL('../../../', import.meta.url));

export interface LoadedContent {
  readonly set: ContentSet;
  /** Files that could not be parsed or failed their schema. */
  readonly schemaIssues: readonly Issue[];
}

/** Read and schema-check every entry. Entries that fail their schema are reported and left out. */
export function loadContentFromDisk(root: string = REPO_ROOT): LoadedContent {
  const schemaIssues: Issue[] = [];
  const set: Record<string, Entry<CollectionName>[]> = {};
  for (const collection of COLLECTIONS) {
    set[collection] = [];
    const dir = join(root, 'src/content', collection);
    if (!existsSync(dir)) continue;
    for (const file of readdirSync(dir).sort()) {
      if (extname(file) !== `.${extensionOf(collection)}`) continue;
      const id = basename(file, extname(file));
      const where = `${collection}/${id}`;
      let raw: unknown;
      try {
        const source = readFileSync(join(dir, file), 'utf8');
        if (formatOf(collection) === 'md') {
          const { frontmatter, body } = splitFrontmatter(source);
          const merged = mergeBody(
            (parse(frontmatter) ?? {}) as Record<string, unknown>,
            body,
            collection,
          );
          if (merged.conflict) {
            schemaIssues.push({
              code: 'body-conflict',
              where,
              message: 'put the text in the body or in "summary", not both',
            });
            continue;
          }
          raw = merged.data;
        } else {
          raw = parse(source);
        }
      } catch (error) {
        schemaIssues.push({
          code: 'yaml',
          where,
          message: `cannot parse ${file}: ${(error as Error).message}`,
        });
        continue;
      }
      const parsed = SCHEMAS[collection].safeParse(raw);
      if (!parsed.success) {
        for (const issue of parsed.error.issues) {
          schemaIssues.push({
            code: 'schema',
            where,
            message: `${issue.path.join('.') || '(entry)'}: ${issue.message}`,
          });
        }
        continue;
      }
      set[collection].push({ id, data: parsed.data } as Entry<CollectionName>);
    }
  }
  return { set: set as unknown as ContentSet, schemaIssues };
}

/** Context from the real site configuration and the real files on disk. */
export function defaultContext(root: string = REPO_ROOT): ContentContext {
  return {
    externalLinks: EXTERNAL_LINKS,
    routes: ROUTES,
    assetExists: (relativePath) => existsSync(join(root, 'src/assets', relativePath)),
  };
}

/** Schema issues plus cross-entry rule issues for the content on disk. An empty list means valid. */
export function validateContentOnDisk(root: string = REPO_ROOT): {
  set: ContentSet;
  issues: Issue[];
} {
  const { set, schemaIssues } = loadContentFromDisk(root);
  return { set, issues: [...schemaIssues, ...validateContent(set, defaultContext(root))] };
}

export { formatIssues };

/** Size, pixel size and content hash of every image the media entries point at (a missing file is left out). */
export function loadFileInfo(set: ContentSet, root: string = REPO_ROOT): Map<string, FileInfo> {
  const files = new Map<string, FileInfo>();
  for (const media of set.media) {
    const path = join(root, 'src/assets', media.data.file);
    if (!existsSync(path)) continue;
    const bytes = readFileSync(path);
    const size = imageSize(bytes);
    files.set(media.data.file, {
      bytes: bytes.length,
      width: size?.width ?? 0,
      height: size?.height ?? 0,
      sha256: createHash('sha256').update(bytes).digest('hex'),
    });
  }
  return files;
}
