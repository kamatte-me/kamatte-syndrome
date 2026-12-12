import { markdownToJs, mdxToJs } from 'satteri';
import { describe, expect, it } from 'vitest';
import { satteriTableWhitespace } from './index.ts';

const options = {
  features: { gfm: true },
  hastPlugins: [satteriTableWhitespace],
  jsxImportSource: 'react',
};

const table = '| A | B |\n| - | - |\n| 1 | **2** |';

describe('satteriTableWhitespace', () => {
  it.each([
    ['Markdown', markdownToJs],
    ['MDX', mdxToJs],
  ])('drops whitespace between table elements in %s', async (_, compile) => {
    const { code } = await compile(table, options);

    expect(code).not.toContain('"\\n"');
    expect(code).toContain('_jsx(_components.th, { children: "A" })');
    expect(code).toContain('_jsx(_components.strong, { children: "2" })');
  });

  it('keeps whitespace outside tables and inside cells', async () => {
    const { code } = await markdownToJs(
      `前\n\n${table.replace('1', '1 1')}\n\n後`,
      options,
    );

    expect(code).toContain('"前"');
    expect(code).toContain('"後"');
    expect(code).toContain('"1 1"');
    // Between the paragraphs and the table, as MDX.js keeps it.
    expect(code).toContain('"\\n"');
  });
});
