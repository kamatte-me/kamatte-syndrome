import { remarkGfmSubset } from '@kamatte-syndrome/remark-gfm-subset';
import remarkCjkFriendly from 'remark-cjk-friendly';
import remarkMdx from 'remark-mdx';
import type { PluggableList } from 'unified';

/**
 * The Markdown syntax extensions of this site. Rendering (vite.config.ts) and
 * description generation (content-collections.ts) share this one list, so
 * they read Markdown the same way.
 */
export const markdownSyntaxPlugins: PluggableList = [
  remarkGfmSubset,
  remarkCjkFriendly,
];

/**
 * The same extensions for MDX content. MDX.js adds the MDX syntax itself when
 * it renders .mdx files, so only readers of the source need this list.
 */
export const mdxSyntaxPlugins: PluggableList = [
  remarkMdx,
  ...markdownSyntaxPlugins,
];
