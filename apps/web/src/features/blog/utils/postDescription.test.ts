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
    expect(createPostDescription('First Second Third', 18)).toBe(
      'First Second Third',
    );
    expect(createPostDescription('First Second Third', 13)).toBe(
      'First Second…',
    );
  });
});
