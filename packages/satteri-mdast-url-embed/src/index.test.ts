import { markdownToJs, mdxToJs } from 'satteri';
import { describe, expect, it, vi } from 'vitest';
import { satteriUrlEmbed } from './index.ts';

vi.mock('@kamatte-syndrome/oembed-endpoint-resolver', () => ({
  resolveOEmbedEndpoint: (url: string) =>
    url === 'https://oembed.example/watch/1'
      ? {
          providerName: 'Mock Video',
          providerUrl: 'https://oembed.example',
          endpointUrl: 'https://oembed.example/oembed',
        }
      : undefined,
}));

const options = {
  features: { gfm: true, frontmatter: true },
  mdastPlugins: [satteriUrlEmbed],
  jsxImportSource: 'react',
};

describe.each([
  ['MDX', mdxToJs],
  ['Markdown', markdownToJs],
])('satteriUrlEmbed (%s)', (_, compiler) => {
  async function compile(source: string) {
    const result = await compiler(source, options);

    return result.code;
  }

  it('converts an oEmbed URL paragraph into an OEmbed MDX element', async () => {
    const code = await compile('https://oembed.example/watch/1');

    expect(code).toContain('const { OEmbed } = props.components || {};');
    expect(code).toContain('url: "https://oembed.example/watch/1"');
  });

  it('converts a non-oEmbed standalone URL paragraph into a LinkCard MDX element', async () => {
    const code = await compile('https://example.com/posts/1');

    expect(code).toContain('const { LinkCard } = props.components || {};');
    expect(code).toContain('url: "https://example.com/posts/1"');
  });

  it.each([
    'https://example.com/_a_b_',
    'https://example.com/a?',
    'https://example.com/a.',
    'https://example.com/*',
    'https://example.com/wiki/日本',
  ])('converts a URL that ends in punctuation or Japanese: %s', async (url) => {
    const code = await compile(`前\n\n${url}\n\n後`);

    expect(code).toContain('LinkCard');
    expect(code).toContain(`url: "${url}"`);
  });

  it.each([
    '見て https://example.com',
    'https://example.com\nhttps://example.net',
    '**https://example.com**',
    'https://example.com/aは**重要**です',
    'https://example.com/aは`code`です',
    'https://',
    'ftp://example.com/file.zip',
  ])('does not convert other paragraphs: %j', async (source) => {
    const code = await compile(source);

    expect(code).not.toContain('LinkCard');
    expect(code).not.toContain('OEmbed');
  });

  it('keeps explicit markdown links as links even when the label is the URL', async () => {
    const url = 'https://www.homepage-tukurikata.com/html/pre-code.html';
    const code = await compile(`[${url}](${url})`);

    expect(code).not.toContain('LinkCard');
    expect(code).not.toContain('OEmbed');
    expect(code).toContain(`href: "${url}"`);
  });

  it('does not convert URLs nested in blockquotes or lists', async () => {
    const code = await compile(
      '> https://example.com\n\n- https://example.net',
    );

    expect(code).not.toContain('LinkCard');
    expect(code).not.toContain('OEmbed');
    expect(code).toContain('href: "https://example.com"');
    expect(code).toContain('href: "https://example.net"');
  });
});
