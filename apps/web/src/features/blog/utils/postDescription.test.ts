import { describe, expect, it } from 'vitest';
import { createPostDescription } from './postDescription';

describe('createPostDescription', () => {
  it('strips Markdown syntax and separates blocks with a space', () => {
    expect(
      createPostDescription(
        '## Heading\n\nThis is **strong**, ~~struck~~ and [linked](https://example.com).\n\n- First\n- Second\n\n> Quote',
      ),
    ).toBe('Heading This is strong, struck and linked. First Second Quote');
  });

  it('keeps inline elements joined in Japanese text', () => {
    expect(
      createPostDescription(
        'これは[リンク](https://example.com)を含む**本文**です。\n改行後の文。',
      ),
    ).toBe('これはリンクを含む本文です。 改行後の文。');
  });

  it('keeps standalone URLs that render as embeds', () => {
    expect(
      createPostDescription(
        '前の段落\n\nhttps://example.com/watch?v=1&t=2\n\n後の段落',
      ),
    ).toBe('前の段落 https://example.com/watch?v=1&t=2 後の段落');
  });

  it('omits images and raw HTML', () => {
    expect(
      createPostDescription(
        'Before ![alt text](/media/image.png) after\n\n<script>ignored()</script>\n\nEnd',
      ),
    ).toBe('Before after End');
  });

  it('truncates to the max length with an ellipsis', () => {
    const description = createPostDescription('a'.repeat(120));

    expect(description).toHaveLength(100);
    expect(description).toBe(`${'a'.repeat(99)}…`);
  });

  it('returns short text as is', () => {
    expect(createPostDescription('First Second Third', { maxLength: 18 })).toBe(
      'First Second Third',
    );
    expect(createPostDescription('First Second Third', { maxLength: 13 })).toBe(
      'First Second…',
    );
  });

  it('truncates without splitting emoji or combined characters', () => {
    expect(createPostDescription('😀'.repeat(5), { maxLength: 3 })).toBe(
      '😀😀…',
    );
    expect(createPostDescription('👨‍👩‍👧'.repeat(5), { maxLength: 3 })).toBe(
      '👨‍👩‍👧👨‍👩‍👧…',
    );
    expect(createPostDescription('か\u3099'.repeat(5), { maxLength: 3 })).toBe(
      'か\u3099か\u3099…',
    );
    expect(createPostDescription('😀'.repeat(3), { maxLength: 3 })).toBe(
      '😀😀😀',
    );
  });

  it('omits code blocks but keeps inline code', () => {
    expect(
      createPostDescription(
        '前の段落 `inline`\n\n```js\nconst a = 1;\n```\n\n    indented()\n\n後の段落',
      ),
    ).toBe('前の段落 inline 後の段落');
  });

  it('omits footnote references and definitions', () => {
    expect(
      createPostDescription(
        '本文[^1]です。\n\n次の段落[^note]。\n\n[^1]: 注釈の内容\n\n[^note]: もうひとつの注釈',
      ),
    ).toBe('本文です。 次の段落。');
  });

  it('falls back to image alt text for a post without text', () => {
    expect(
      createPostDescription(
        '![最初の  写真](/media/a.png)\n\n![](/media/b.png)\n\n![次の写真](/media/c.png)',
      ),
    ).toBe('最初の 写真 次の写真');
  });

  it('returns an empty string for a post without text or image alt text', () => {
    expect(createPostDescription('![](/media/image.png)')).toBe('');
    expect(createPostDescription('')).toBe('');
  });

  it('omits ESM and expressions and keeps JSX children in MDX', () => {
    expect(
      createPostDescription(
        "import Foo from './foo'\n\nexport const meta = {}\n\n<Foo bar={1}>\n  中の**本文**\n</Foo>\n\n外の<b>本文</b> {1 + 1}",
        { mdx: true },
      ),
    ).toBe('中の本文 外の本文');
  });

  it('keeps the URL of explicit embeds in MDX', () => {
    expect(
      createPostDescription(
        '前の段落\n\n<LinkCard url="https://example.com/a?x=1&y=2" />\n\n<OEmbed url="https://video.example/watch/1" />\n\n後の段落',
        { mdx: true },
      ),
    ).toBe(
      '前の段落 https://example.com/a?x=1&y=2 https://video.example/watch/1 後の段落',
    );
  });
});
