import type { Nodes, Root } from 'mdast';
// Adds the MDX node types to mdast; without it the MDX cases below do not type-check.
import type {} from 'mdast-util-mdx';
import { type Features, markdownToMdast, mdxToMdast } from 'satteri';

export type MarkdownDescriptionOptions = {
  /**
   * Maximum length in user-perceived characters, including the ellipsis.
   * The whole text is returned when this is omitted or is not a positive
   * integer.
   */
  maxLength?: number;
  /** Text used for an image without alt text. Nothing when omitted. */
  imageLabel?: string;
  /**
   * Satteri features that extend the Markdown syntax, such as GFM. Pass the
   * ones the content is rendered with, so it is read the same way. Plain
   * CommonMark when omitted. `frontmatter` has no effect: the content is the
   * body without it, where a leading `---` is a thematic break.
   */
  features?: Features;
  /** Read the content as MDX. */
  mdx?: boolean;
};

const segmenter = new Intl.Segmenter('ja', { granularity: 'grapheme' });
const lineBreakTag = /^<br\s*\/?>$/i;

function collectText(node: Nodes, texts: string[], imageLabel: string) {
  switch (node.type) {
    case 'text':
    case 'inlineCode':
      texts.push(node.value);
      return;
    case 'image':
    case 'imageReference':
      texts.push(node.alt || imageLabel);
      return;
    case 'code':
    case 'definition':
    case 'footnoteDefinition':
    case 'footnoteReference':
    case 'table':
    case 'thematicBreak':
    case 'yaml':
      return;
    case 'break':
      texts.push(' ');
      return;
    case 'html':
      // Other HTML is dropped; a line break still separates words.
      if (lineBreakTag.test(node.value)) {
        texts.push(' ');
      }
      return;
    case 'mdxFlowExpression':
    case 'mdxTextExpression':
    case 'mdxjsEsm':
      // MDX imports, exports and expressions are code, not text.
      return;
    case 'mdxJsxTextElement':
      // Inline JSX is treated like inline HTML: <br /> is a line break.
      if (node.name === 'br') {
        texts.push(' ');
      }
      for (const child of node.children) {
        collectText(child, texts, imageLabel);
      }
      return;
    case 'delete':
    case 'emphasis':
    case 'link':
    case 'linkReference':
    case 'strong':
      for (const child of node.children) {
        collectText(child, texts, imageLabel);
      }
      return;
    case 'list':
      node.children.forEach((item, index) => {
        // Numbered as rendered, counting up from the first number.
        texts.push(node.ordered ? `${(node.start ?? 1) + index}. ` : '・');
        collectText(item, texts, imageLabel);
      });
      return;
    default:
      if ('children' in node) {
        for (const child of node.children) {
          collectText(child, texts, imageLabel);
        }
        // Blocks separate words; inline nodes above do not.
        texts.push(' ');
      }
  }
}

/** The only parser-dependent step: Markdown source to an mdast tree. */
function parseMarkdown(
  content: string,
  features: Features,
  mdx: boolean,
): Root {
  const options = {
    // Satteri turns GFM and frontmatter on by default; this package does not.
    features: { gfm: false, ...features, frontmatter: false },
    position: false,
  };
  return mdx ? mdxToMdast(content, options) : markdownToMdast(content, options);
}

/** Plain text from the start of Markdown, for meta description and JSON-LD. */
export function createMarkdownDescription(
  content: string,
  options: MarkdownDescriptionOptions = {},
) {
  const { maxLength, imageLabel = '', features = {}, mdx = false } = options;
  const texts: string[] = [];
  collectText(parseMarkdown(content, features, mdx), texts, imageLabel);
  const text = texts.join('').replace(/\s+/g, ' ').trim();

  if (
    maxLength === undefined ||
    !Number.isInteger(maxLength) ||
    maxLength < 1
  ) {
    return text;
  }

  // Counted in user-perceived characters, so an emoji is never cut in half.
  const characters = Array.from(
    segmenter.segment(text),
    ({ segment }) => segment,
  );

  return characters.length <= maxLength
    ? text
    : `${characters
        .slice(0, maxLength - 1)
        .join('')
        .trimEnd()}…`;
}
