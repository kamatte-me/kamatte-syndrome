import { toText } from 'hast-util-to-text';
import { markdownToHast } from 'satteri';

/**
 * Creates the plain-text description of a post from its Markdown source.
 * Runs in the Content Collections transform, so it must stay free of
 * browser and Vite-only dependencies.
 */
export function createPostDescription(markdown: string, maxLength = 100) {
  // Content Collections has already stripped the frontmatter, so a leading
  // `---` in the body is a thematic break.
  const tree = markdownToHast(markdown, {
    features: { gfm: true, frontmatter: false },
  });
  // toText follows innerText: block elements are separated, inline ones are
  // not, and standalone URLs that render as embeds stay as their URL text.
  const text = toText(tree).replace(/\s+/g, ' ').trim();

  return text.length <= maxLength ? text : `${text.slice(0, maxLength - 1)}…`;
}
