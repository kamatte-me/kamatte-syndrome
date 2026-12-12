import { remarkGfmSubset } from '@kamatte-syndrome/remark-gfm-subset';
import remarkCjkFriendly from 'remark-cjk-friendly';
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
