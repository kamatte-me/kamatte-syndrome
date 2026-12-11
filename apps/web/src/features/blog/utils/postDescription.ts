import { remarkGfmSubset } from '@kamatte-syndrome/remark-gfm-subset';
import { toText } from 'hast-util-to-text';
import remarkCjkFriendly from 'remark-cjk-friendly';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';

// Mirrors the syntax plugins of the MDX pipeline in vite.config.ts, so
// Markdown syntax is recognized here exactly as it is when a post is rendered.
const processor = unified()
  .use(remarkParse)
  .use(remarkGfmSubset)
  .use(remarkCjkFriendly)
  .use(remarkRehype);

/**
 * Creates the plain-text description of a post from its Markdown source.
 * Runs in the Content Collections transform, so it must stay free of
 * browser and Vite-only dependencies.
 */
export function createPostDescription(markdown: string, maxLength = 100) {
  const tree = processor.runSync(processor.parse(markdown));
  // toText follows innerText: block elements are separated, inline ones are
  // not, and standalone URLs that render as embeds stay as their URL text.
  const text = toText(tree).replace(/\s+/g, ' ').trim();

  return text.length <= maxLength ? text : `${text.slice(0, maxLength - 1)}…`;
}
