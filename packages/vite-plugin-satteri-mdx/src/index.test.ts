import { satteriTableWhitespace } from '@kamatte-syndrome/satteri-hast-table-whitespace';
import { satteriNewlineToBreak } from '@kamatte-syndrome/satteri-mdast-newline-to-break';
import { satteriUrlEmbed } from '@kamatte-syndrome/satteri-mdast-url-embed';
import { describe, expect, it } from 'vitest';
import {
  compileSatteriMdx,
  type SatteriMdxOptions,
  satteriMdx,
} from './index.ts';

const options = {
  features: { gfm: true, frontmatter: true },
  mdastPlugins: [satteriNewlineToBreak, satteriUrlEmbed],
  hastPlugins: [satteriTableWhitespace],
  jsxImportSource: 'react',
} satisfies SatteriMdxOptions;

async function compile(source: string, id = '/project/content/post.md') {
  return compileSatteriMdx(source, id, options);
}

async function compileMdx(source: string) {
  return compile(source, '/project/content/post.mdx');
}

describe('compileSatteriMdx', () => {
  it('extracts frontmatter without rendering it as content', async () => {
    const code = await compile('---\ntitle: Hello\n---\n\n# Body');

    expect(code).toContain('"Body"');
    expect(code).not.toContain('title: Hello');
  });

  it('reads MDX syntax in .md files as text and drops HTML', async () => {
    const code = await compile(
      "import A from './A'\n\n{x} < y <span>inline</span>\n\n<Note>note</Note>",
    );

    expect(code).not.toContain('from "./A"');
    expect(code).toContain('"import A from \'./A\'"');
    expect(code).toContain('"{x} < y "');
    expect(code).not.toContain('Note');
    expect(code).not.toContain('span');
  });

  it('keeps markdown files as MDX components with soft breaks', async () => {
    const code = await compile('Alpha\nBravo');

    expect(code).toContain('function MDXContent');
    expect(code).toContain('br: "br"');
    expect(code).toContain('_jsx(_components.br');
  });

  it('renders standalone URLs as MDX embed components', async () => {
    const code = await compile('https://example.com/posts/1');

    expect(code).toContain('const { LinkCard } = props.components || {};');
    expect(code).toContain('url: "https://example.com/posts/1"');
  });

  it('renders a standalone URL that ends in punctuation as an embed', async () => {
    const code = await compile('https://example.com/_a_b_');

    expect(code).toContain('url: "https://example.com/_a_b_"');
    expect(code).not.toContain('href');
  });

  it('keeps explicit markdown URL links as links', async () => {
    const url = 'https://www.homepage-tukurikata.com/html/pre-code.html';
    const code = await compile(`[${url}](${url})`);

    expect(code).not.toContain('LinkCard');
    expect(code).not.toContain('OEmbed');
    expect(code).toContain(`href: "${url}"`);
  });

  it('preserves supported GFM table and strikethrough syntax', async () => {
    const code = await compile('| A | B |\n| - | - |\n| 1 | 2 |\n\n~~Gone~~');

    expect(code).toContain('table: "table"');
    // No whitespace text between table elements, which React rejects.
    expect(code).not.toMatch(
      /_components\.(?:table|thead|tbody|tr), \{ children: \[\s*"\\n"/,
    );
    expect(code).toContain('del: "del"');
    expect(code).toContain('"Gone"');
  });

  it('uses Sätteri GFM task list and single tilde behavior', async () => {
    const code = await compile('- [x] Done\n- [ ] Todo\n\nA ~literal~ word.');

    expect(code).toContain('input: "input"');
    expect(code).toContain('className: "contains-task-list"');
    expect(code).toContain('checked: true');
    expect(code).toContain('"Todo"');
    expect(code).toContain('del: "del"');
    expect(code).toContain('"literal"');
  });

  it('keeps MDX imports and exports as module code', async () => {
    const code = await compileMdx(
      "import { Chart } from './Chart.tsx'\nexport const year = 2026\n\n本文",
    );

    expect(code).toContain('import { Chart } from "./Chart.tsx";');
    expect(code).toContain('export const year = 2026;');
    expect(code).toContain('"本文"');
  });

  it('renders MDX expressions and JSX components', async () => {
    const code = await compileMdx(
      "import { Chart } from './Chart.tsx'\nexport const year = 2026\n\n# 今年は{year}年\n\n<Chart data={[1, 2]} />\n\n<Note>注意**書き**</Note>",
    );

    expect(code).toMatch(/"今年は",\s*year,\s*"年"/);
    expect(code).toContain('_jsx(Chart, { data: [1, 2] })');
    expect(code).toContain('const { Note } = _components;');
    expect(code).toContain('_jsx(_components.strong, { children: "書き" })');
  });

  it('drops MDX comments', async () => {
    const code = await compileMdx('前\n\n{/* 非表示のコメント */}\n\n後');

    expect(code).not.toContain('非表示のコメント');
    expect(code).toContain('"前"');
    expect(code).toContain('"後"');
  });

  it('applies frontmatter and the mdast plugins to MDX files', async () => {
    const code = await compileMdx(
      '---\ntitle: Hello\n---\n\nAlpha\nBravo\n\nhttps://example.com/posts/1',
    );

    expect(code).not.toContain('title: Hello');
    expect(code).toContain('_jsx(_components.br');
    expect(code).toContain('url: "https://example.com/posts/1"');
  });
});

describe('satteriMdx', () => {
  async function transform(id: string) {
    const { transform } = satteriMdx(options);

    if (typeof transform !== 'function') {
      throw new Error('satteriMdx has no transform hook');
    }

    // The hook reads neither the plugin context nor the extra options.
    return transform.call(undefined as never, '# Title', id, {} as never);
  }

  it('compiles .md and .mdx modules, with or without a query', async () => {
    for (const id of [
      '/project/content/post.md',
      '/project/content/post.mdx',
      '/project/content/post.md?v=1',
    ]) {
      const result = await transform(id);

      expect(result).toMatchObject({ map: { mappings: '' } });
      expect(JSON.stringify(result)).toContain('function MDXContent');
    }
  });

  it('leaves other files and special Vite queries alone', async () => {
    for (const id of [
      '/project/src/index.ts',
      '/project/content/post.md?raw',
      '/project/content/post.mdx?url',
      '/project/content/post.md?worker&inline',
    ]) {
      expect(await transform(id)).toBeNull();
    }
  });
});
