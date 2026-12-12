import { markdownToJs, mdxToJs } from 'satteri';
import { describe, expect, it } from 'vitest';
import { satteriNewlineToBreak } from './index.ts';

const options = {
  features: { gfm: true, frontmatter: true },
  mdastPlugins: [satteriNewlineToBreak],
  jsxImportSource: 'react',
};

describe.each([
  ['MDX', mdxToJs],
  ['Markdown', markdownToJs],
])('satteriNewlineToBreak (%s)', (_, compiler) => {
  async function compile(source: string) {
    const result = await compiler(source, options);

    return result.code;
  }

  it('turns soft line breaks into mdast break nodes', async () => {
    const code = await compile('Alpha\nBravo');

    expect(code).toContain('br: "br"');
    expect(code).toContain('_jsx(_components.br');
    expect(code).toContain('"Alpha"');
    expect(code).toContain('"Bravo"');
  });

  it.each([
    ['emphasis', 'Alpha *nested\nbreak*'],
    ['link', '[link\nlabel](https://example.com)'],
  ])(
    'turns soft line breaks inside %s into mdast break nodes',
    async (_, source) => {
      const code = await compile(source);

      expect(code).toContain('br: "br"');
      expect(code).toContain('_jsx(_components.br');
    },
  );
});
