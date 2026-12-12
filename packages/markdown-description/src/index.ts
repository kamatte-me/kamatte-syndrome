import { remarkGfmSubset } from '@kamatte-syndrome/remark-gfm-subset';
import type { Nodes, Root } from 'mdast';
import remarkCjkFriendly from 'remark-cjk-friendly';
import remarkParse from 'remark-parse';
import { unified } from 'unified';

export type MarkdownDescriptionOptions = {
  /**
   * Maximum length in user-perceived characters, including the ellipsis.
   * The whole text is returned when this is omitted or is not a positive
   * integer.
   */
  maxLength?: number;
  /** Text used for an image without alt text. Nothing when omitted. */
  imageLabel?: string;
};

const segmenter = new Intl.Segmenter('ja', { granularity: 'grapheme' });
const lineBreakTag = /^<br\s*\/?>$/i;

// The same syntax extensions as the post rendering in apps/web/vite.config.ts.
const parser = unified()
  .use(remarkParse)
  .use(remarkGfmSubset)
  .use(remarkCjkFriendly);

/** The only parser-dependent step: Markdown source to an mdast tree. */
function parseMarkdown(content: string): Root {
  return parser.parse(content);
}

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

/** Plain text from the start of Markdown, for meta description and JSON-LD. */
export function createMarkdownDescription(
  content: string,
  options: MarkdownDescriptionOptions = {},
) {
  const { maxLength, imageLabel = '' } = options;
  const texts: string[] = [];
  collectText(parseMarkdown(content), texts, imageLabel);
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
    : `${characters.slice(0, maxLength - 1).join('')}…`;
}
