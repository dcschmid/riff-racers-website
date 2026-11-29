/**
 * The text of a devlog post: a small, strict subset of Markdown, read into blocks. Nothing outside the subset is
 * accepted, so a post can never show raw characters, run markup or point at something that is not checked.
 *
 *   ## Heading                       level 2 only (the post title is the page's level 1)
 *   A paragraph.                     lines are joined; a `\` at the end of a line is a line break
 *   - A list item                    one line per item
 *   > A quote                        consecutive lines are one paragraph; a bare `>` starts the next one
 *   {{figure:media-id|Caption}}      an approved image of the devlog category; the caption is optional
 *   {{video:youtube-id}}             a trailer; its poster and title are listed in the front matter
 *   **bold**  _italic_  `code`  [text](/internal/path/)  [text](https://example.org/)
 *
 * Pure functions, shared by the build, the content rules and the tests.
 */

export type Inline =
  | { readonly type: 'text'; readonly value: string }
  | { readonly type: 'strong' | 'em'; readonly children: readonly Inline[] }
  | { readonly type: 'code'; readonly value: string }
  | { readonly type: 'link'; readonly href: string; readonly children: readonly Inline[] }
  | { readonly type: 'break' };

export type Block =
  | { readonly type: 'heading'; readonly children: readonly Inline[] }
  | { readonly type: 'paragraph'; readonly children: readonly Inline[] }
  | { readonly type: 'list'; readonly items: readonly (readonly Inline[])[] }
  | { readonly type: 'quote'; readonly paragraphs: readonly (readonly Inline[])[] }
  | { readonly type: 'figure'; readonly media: string; readonly caption: string }
  | { readonly type: 'video'; readonly id: string };

export interface ParsedPost {
  readonly blocks: readonly Block[];
  readonly errors: readonly string[];
}

const FIGURE = /^\{\{figure:([a-z0-9]+(?:-[a-z0-9]+)*)(?:\|([^{}|]{1,200}))?\}\}$/;
const VIDEO = /^\{\{video:([A-Za-z0-9_-]{11})\}\}$/;
/** Where a link may go: a page of this site, or an https address. */
const HREF = /^(?:\/[a-z0-9/#-]*|https:\/\/[^\s)]+)$/;

/** Parse the inline syntax of one paragraph. Anything that is not part of the subset is reported. */
export function parseInline(source: string, errors: string[] = []): Inline[] {
  const out: Inline[] = [];
  let text = '';
  const flush = () => {
    if (text) out.push({ type: 'text', value: text });
    text = '';
  };
  let i = 0;
  while (i < source.length) {
    const rest = source.slice(i);
    if (rest.startsWith('\\\n')) {
      flush();
      out.push({ type: 'break' });
      i += 2;
      continue;
    }
    const strong = /^\*\*(?=\S)([^*]+?)(?<=\S)\*\*/.exec(rest);
    if (strong) {
      flush();
      out.push({ type: 'strong', children: parseInline(strong[1]!, errors) });
      i += strong[0].length;
      continue;
    }
    const prev = source[i - 1] ?? ' ';
    const em = /^_(?=\S)([^_]+?)(?<=\S)_(?![A-Za-z0-9])/.exec(rest);
    if (em && !/[A-Za-z0-9]/.test(prev)) {
      flush();
      out.push({ type: 'em', children: parseInline(em[1]!, errors) });
      i += em[0].length;
      continue;
    }
    const code = /^`([^`]+)`/.exec(rest);
    if (code) {
      flush();
      out.push({ type: 'code', value: code[1]! });
      i += code[0].length;
      continue;
    }
    const link = /^\[([^\]]+)\]\(([^)\s]+)\)/.exec(rest);
    if (link) {
      flush();
      if (!HREF.test(link[2]!))
        errors.push(`link target "${link[2]}" is not a page here or an https address`);
      out.push({ type: 'link', href: link[2]!, children: parseInline(link[1]!, errors) });
      i += link[0].length;
      continue;
    }
    const ch = source[i]!;
    if ('*`[]<>{}\\'.includes(ch))
      errors.push(
        `"${ch}" is not allowed here (near "${source.slice(Math.max(0, i - 15), i + 15).replace(/\n/g, ' ')}")`,
      );
    text += ch;
    i += 1;
  }
  flush();
  return out;
}

/** Read a post body into blocks. `errors` lists every problem; a body with errors must not be rendered. */
export function parsePostText(body: string): ParsedPost {
  const errors: string[] = [];
  const blocks: Block[] = [];
  const groups = body
    .replace(/\r\n/g, '\n')
    .trim()
    .split(/\n[ \t]*\n/)
    .map((g) => g.trim())
    .filter(Boolean);
  for (const group of groups) {
    const lines = group.split('\n');
    const figure = FIGURE.exec(group);
    const video = VIDEO.exec(group);
    if (group.startsWith('{{')) {
      if (figure)
        blocks.push({ type: 'figure', media: figure[1]!, caption: (figure[2] ?? '').trim() });
      else if (video) blocks.push({ type: 'video', id: video[1]! });
      else errors.push(`malformed token: ${group.slice(0, 60)}`);
    } else if (/^#{1,6}\s/.test(group)) {
      if (!/^##\s+\S/.test(group) || lines.length > 1)
        errors.push(`a heading is "## text" on one line: ${group.slice(0, 50)}`);
      else blocks.push({ type: 'heading', children: parseInline(group.slice(3).trim(), errors) });
    } else if (lines.every((l) => /^- \S/.test(l))) {
      blocks.push({
        type: 'list',
        items: lines.map((l) => parseInline(l.slice(2).trim(), errors)),
      });
    } else if (lines.some((l) => /^\s*(?:[-+*]|\d+\.)\s/.test(l))) {
      errors.push(`a list must be all "- " lines, set apart by blank lines: ${group.slice(0, 50)}`);
    } else if (lines.every((l) => l.startsWith('>'))) {
      const paragraphs: string[][] = [[]];
      for (const l of lines) {
        const content = l.slice(1).trim();
        if (content === '') paragraphs.push([]);
        else paragraphs[paragraphs.length - 1]!.push(content);
      }
      blocks.push({
        type: 'quote',
        paragraphs: paragraphs.filter((p) => p.length).map((p) => parseInline(p.join(' '), errors)),
      });
    } else {
      blocks.push({
        type: 'paragraph',
        children: parseInline(
          group.replace(/\\\n\s*/g, '\\\n').replace(/(?<!\\)\n\s*/g, ' '),
          errors,
        ),
      });
    }
  }
  return { blocks, errors };
}

/** The plain text of inline nodes, for length checks, claim rules and the excerpt. */
export function inlineText(nodes: readonly Inline[]): string {
  return nodes
    .map((n) =>
      n.type === 'text' || n.type === 'code'
        ? n.value
        : n.type === 'break'
          ? ' '
          : inlineText(n.children),
    )
    .join('');
}

/** The plain text of a whole post, paragraph by paragraph, for the claim rules and the reading-time estimate. */
export function postPlainText(blocks: readonly Block[]): string {
  return blocks
    .flatMap((b) =>
      b.type === 'heading' || b.type === 'paragraph'
        ? [inlineText(b.children)]
        : b.type === 'list'
          ? b.items.map(inlineText)
          : b.type === 'quote'
            ? b.paragraphs.map(inlineText)
            : b.type === 'figure'
              ? [b.caption]
              : [],
    )
    .join('\n');
}

/** Internal and external link targets of a post, for the link rules. */
export function postLinks(blocks: readonly Block[]): string[] {
  const links: string[] = [];
  const walk = (nodes: readonly Inline[]) => {
    for (const n of nodes) {
      if (n.type === 'link') {
        links.push(n.href);
        walk(n.children);
      } else if (n.type === 'strong' || n.type === 'em') walk(n.children);
    }
  };
  for (const b of blocks) {
    if (b.type === 'heading' || b.type === 'paragraph') walk(b.children);
    else if (b.type === 'list') b.items.forEach(walk);
    else if (b.type === 'quote') b.paragraphs.forEach(walk);
  }
  return links;
}
