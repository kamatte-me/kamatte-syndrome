import { pathToFileURL } from 'node:url';
import { type MdxCompileOptions, markdownToJs, mdxToJs } from 'satteri';
import type { Plugin } from 'vite';

const markdownFilePattern = /\.(?:md|mdx)(?:\?.*)?$/;
// Vite's own queries that ask for the file as something other than a module,
// such as `?raw` for its text. The same list as Vite's SPECIAL_QUERY_RE.
const specialQueryPattern = /[?&](?:worker|sharedworker|raw|url)\b/;
const mdxFilePattern = /\.mdx$/;

export type SatteriMdxOptions = Omit<
  MdxCompileOptions,
  'data' | 'development' | 'fileURL'
>;

type CompileSatteriMdxOptions = SatteriMdxOptions & {
  development?: boolean;
};

export async function compileSatteriMdx(
  source: string,
  id: string,
  { development = false, ...options }: CompileSatteriMdxOptions = {},
) {
  const filePath = id.replace(/\?.*$/, '');
  // Like MDX.js, only .mdx files are MDX: in .md files `{...}`, JSX and
  // `import`/`export` lines are ordinary Markdown, and HTML is dropped.
  const compile = mdxFilePattern.test(filePath) ? mdxToJs : markdownToJs;
  const result = await compile(source, {
    ...options,
    fileURL: pathToFileURL(filePath),
    development,
  });

  return result.code;
}

export function satteriMdx(options: SatteriMdxOptions = {}): Plugin {
  let development = false;

  return {
    name: 'satteri-mdx',
    enforce: 'pre',
    configResolved(config) {
      development = config.command === 'serve';
    },
    async transform(source, id) {
      if (!markdownFilePattern.test(id) || specialQueryPattern.test(id)) {
        return null;
      }

      return {
        code: await compileSatteriMdx(source, id, {
          ...options,
          development,
        }),
        // Satteri does not emit source maps. An empty map tells Vite the code
        // has none, where `null` would claim it still lines up with the source.
        map: { mappings: '' },
      };
    },
  };
}
