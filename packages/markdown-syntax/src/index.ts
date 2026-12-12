import { remarkGfmSubset } from '@kamatte-syndrome/remark-gfm-subset';
import type { Root } from 'mdast';
import remarkCjkFriendly from 'remark-cjk-friendly';
import remarkParse from 'remark-parse';
import { type PluggableList, unified } from 'unified';

/**
 * The Markdown syntax extensions of this site. Rendering and anything else
 * that reads Markdown must use this one list, so they parse it the same way.
 */
export const markdownSyntaxPlugins: PluggableList = [
  remarkGfmSubset,
  remarkCjkFriendly,
];

const parser = unified().use(remarkParse).use(markdownSyntaxPlugins);

/** Parses Markdown into an mdast tree with the site's syntax extensions. */
export function parseMarkdown(content: string): Root {
  return parser.parse(content);
}
