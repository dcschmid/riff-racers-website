import { describe, expect, it } from 'vitest';
import {
  inlineText,
  parseInline,
  parsePostText,
  postLinks,
  postPlainText,
} from '../src/lib/content/post-text';

const ok = (source: string) => {
  const parsed = parsePostText(source);
  expect(parsed.errors).toEqual([]);
  return parsed.blocks;
};

describe('post text: blocks', () => {
  it('reads headings, paragraphs, lists, quotes, figures and videos', () => {
    const blocks = ok(
      [
        '## A heading',
        'First line\nsecond line of the same paragraph.',
        '- one\n- two',
        '> Quote line one\n> still one\n>\n> Second paragraph',
        '{{figure:track-shot|A caption, with commas.}}',
        '{{figure:track-shot}}',
        '{{video:_cMQi0Td_SU}}',
      ].join('\n\n'),
    );
    expect(blocks.map((b) => b.type)).toEqual([
      'heading',
      'paragraph',
      'list',
      'quote',
      'figure',
      'figure',
      'video',
    ]);
    expect(blocks[1]).toMatchObject({
      children: [{ type: 'text', value: 'First line second line of the same paragraph.' }],
    });
    expect(blocks[3]).toMatchObject({ paragraphs: [expect.anything(), expect.anything()] });
    expect(blocks[4]).toEqual({
      type: 'figure',
      media: 'track-shot',
      caption: 'A caption, with commas.',
    });
    expect(blocks[5]).toEqual({ type: 'figure', media: 'track-shot', caption: '' });
    expect(blocks[6]).toEqual({ type: 'video', id: '_cMQi0Td_SU' });
  });

  it('refuses everything outside the subset, and says where', () => {
    for (const bad of [
      '# Level one',
      '### Level three',
      '## Two\nlines',
      '1. numbered\n2. list',
      '* star list',
      '- item\ncontinued line',
      '<div>html</div>',
      'text with <b>tags</b>',
      '![alt](/a.png)',
      '{{figure:Bad Id|Caption}}',
      '{{video:short}}',
      '{{figure:ok|Caption with | pipe}}',
      'A stray * star',
      'An unclosed **bold',
      '[a link](javascript:alert(1))',
      '[a link](//example.com/)',
      '[a link](http://example.com/)',
      '[a link](/Upper/)',
    ]) {
      expect(parsePostText(bad).errors.length, bad).toBeGreaterThan(0);
    }
  });

  it('never lets an unsafe link target through', () => {
    const errors: string[] = [];
    parseInline('[x](javascript:alert(1))', errors);
    expect(errors.join()).toContain('is not a page here or an https address');
  });
});

describe('post text: inline', () => {
  it('reads bold, italic, code, links and a line break', () => {
    const nodes = parseInline(
      '**Bold** and _italic_ and `code` with [a page](/game/#x) and [outside](https://example.test/)\\\nnext line',
    );
    expect(nodes.map((n) => n.type)).toEqual([
      'strong',
      'text',
      'em',
      'text',
      'code',
      'text',
      'link',
      'text',
      'link',
      'break',
      'text',
    ]);
    expect(inlineText(nodes)).toBe('Bold and italic and code with a page and outside next line');
  });

  it('keeps underscores inside words and ids as text', () => {
    const errors: string[] = [];
    const nodes = parseInline('some_snake_case and a_b', errors);
    expect(errors).toEqual([]);
    expect(nodes).toEqual([{ type: 'text', value: 'some_snake_case and a_b' }]);
  });

  it('nests emphasis in a link and a link in bold', () => {
    const nodes = parseInline('**see [the _demo_ plan](/devlog/x/)**');
    expect(postLinks([{ type: 'paragraph', children: nodes }])).toEqual(['/devlog/x/']);
  });
});

describe('post text: derived values', () => {
  it('gives the plain text and the links of a post', () => {
    const blocks = ok(
      '## Title\n\nA [link](/game/) and **bold**.\n\n{{figure:a-b|Caption}}\n\n- item',
    );
    expect(postPlainText(blocks)).toBe('Title\nA link and bold.\nCaption\nitem');
    expect(postLinks(blocks)).toEqual(['/game/']);
  });
});
