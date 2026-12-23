import { describe, expect, it } from 'vitest';
import { createMarkdownDescription } from './index';

describe('createMarkdownDescription', () => {
  it('truncates to the maximum length with an ellipsis', () => {
    const description = createMarkdownDescription(
      `## Heading\n\nThis is **strong** and [linked](https://example.com). ${'a'.repeat(100)}`,
      { maxLength: 100 },
    );

    expect(description).toHaveLength(100);
    expect(description).toBe(
      `Heading This is strong and linked. ${'a'.repeat(64)}…`,
    );
  });

  it('returns the whole text without a valid maximum length', () => {
    const text = 'a'.repeat(300);

    expect(createMarkdownDescription(text)).toBe(text);

    for (const maxLength of [
      0,
      -1,
      1.5,
      Number.NaN,
      Number.POSITIVE_INFINITY,
    ]) {
      expect(createMarkdownDescription(text, { maxLength })).toBe(text);
    }
  });

  it('truncates to the given maximum length', () => {
    expect(
      createMarkdownDescription('あいうえおかきくけこ', { maxLength: 5 }),
    ).toBe('あいうえ…');
    expect(createMarkdownDescription('あいうえお', { maxLength: 5 })).toBe(
      'あいうえお',
    );
  });

  it('counts and cuts by user-perceived characters', () => {
    expect(createMarkdownDescription('あ😀い', { maxLength: 3 })).toBe(
      'あ😀い',
    );
    expect(createMarkdownDescription('あい😀う', { maxLength: 3 })).toBe(
      'あい…',
    );
    expect(createMarkdownDescription('あ👨‍👩‍👧う', { maxLength: 3 })).toBe(
      'あ👨‍👩‍👧う',
    );
    expect(createMarkdownDescription('あ👨‍👩‍👧うえ', { maxLength: 3 })).toBe(
      'あ👨‍👩‍👧…',
    );
  });

  it('leaves no space before the ellipsis', () => {
    expect(
      createMarkdownDescription('あいう\n\nえおか', { maxLength: 5 }),
    ).toBe('あいう…');
  });

  it('keeps a short text as is', () => {
    expect(createMarkdownDescription('短い本文。')).toBe('短い本文。');
  });

  it('joins blocks and lines with a space', () => {
    expect(
      createMarkdownDescription('## 見出し\n\n一行目\n二行目\n\n> 引用'),
    ).toBe('見出し 一行目 二行目 引用');
  });

  it('adds no space around inline markup', () => {
    expect(
      createMarkdownDescription('これは**強調**と*斜体*と`code`です'),
    ).toBe('これは強調と斜体とcodeです');
  });

  it('marks bullet list items with a dot', () => {
    expect(
      createMarkdownDescription('前\n\n- 一つ目\n- 二つ目\n  - 入れ子'),
    ).toBe('前 ・一つ目 ・二つ目 ・入れ子');
  });

  it('numbers ordered list items as rendered', () => {
    expect(createMarkdownDescription('1. 手順\n1. 次')).toBe('1. 手順 2. 次');
    expect(createMarkdownDescription('3. 三\n4. 四')).toBe('3. 三 4. 四');
  });

  it('keeps a standalone URL and uses the text of a link', () => {
    expect(
      createMarkdownDescription(
        'https://example.com/video\n\n[リンク](https://example.com)',
      ),
    ).toBe('https://example.com/video リンク');
  });

  it('uses the alt text of an image', () => {
    expect(createMarkdownDescription('![猫の写真](/cat.jpg)\n\n本文')).toBe(
      '猫の写真 本文',
    );
  });

  it('skips code blocks and HTML', () => {
    expect(
      createMarkdownDescription(
        ['前', '```js\nconst a = 1;\n```', '<div>html</div>', '後'].join(
          '\n\n',
        ),
      ),
    ).toBe('前 後');
  });

  it('reads the syntax of the given features', () => {
    const content = [
      '~~取消~~の前',
      '| a | b |\n| - | - |\n| 1 | 2 |',
      '後[^1]',
      '[^1]: 脚注',
    ].join('\n\n');

    expect(
      createMarkdownDescription(content, { features: { gfm: true } }),
    ).toBe('取消の前 後');
    expect(createMarkdownDescription(content)).toContain('~~取消~~');
  });

  it('reads a leading thematic break as such, never as frontmatter', () => {
    const content = '---\n\n前半\n\n---\n\n後半';

    for (const mdx of [false, true]) {
      expect(
        createMarkdownDescription(content, {
          features: { frontmatter: true },
          mdx,
        }),
      ).toBe('前半 後半');
    }
  });

  it('labels an image without alt text when a label is given', () => {
    expect(
      createMarkdownDescription('![](/media/cat.jpg)\n\n本文', {
        imageLabel: '（画像）',
      }),
    ).toBe('（画像） 本文');
    expect(
      createMarkdownDescription('- ![](/a.jpg)\n- ![](/b.jpg)', {
        imageLabel: '（画像）',
      }),
    ).toBe('・（画像） ・（画像）');
  });

  it('drops an image without alt text when no label is given', () => {
    expect(createMarkdownDescription('![](/media/cat.jpg)\n\n本文')).toBe(
      '本文',
    );
    expect(createMarkdownDescription('![](/media/cat.jpg)')).toBe('');
  });

  it('uses the alt text of a reference-style image', () => {
    expect(
      createMarkdownDescription('![猫の写真][cat]\n\n[cat]: /cat.jpg'),
    ).toBe('猫の写真');
  });

  it('treats a br tag as a line break and drops other inline HTML', () => {
    expect(createMarkdownDescription('一行目<br>二行目<BR />三行目')).toBe(
      '一行目 二行目 三行目',
    );
    expect(createMarkdownDescription('文字<span>強調</span>文字')).toBe(
      '文字強調文字',
    );
  });

  it('skips MDX code and keeps the text inside JSX', () => {
    const content = [
      "import Chart from './Chart'",
      'export const year = 2026',
      '前{year}後',
      '<Note>注意書き</Note>',
      '一行目<br />二行目と<b>太字</b>です',
      '{/* コメント */}',
    ].join('\n\n');

    expect(createMarkdownDescription(content, { mdx: true })).toBe(
      '前後 注意書き 一行目 二行目と太字です',
    );
  });

  it('returns an empty string when there is no text', () => {
    expect(createMarkdownDescription('<br>')).toBe('');
  });
});
