import { remarkGfmSubset } from '@kamatte-syndrome/remark-gfm-subset';
import type { Nodes, Root } from 'mdast';
import remarkCjkFriendly from 'remark-cjk-friendly';
import remarkParse from 'remark-parse';
import { unified } from 'unified';

export type MarkdownDescriptionOptions = {
  /** Maximum length in characters, including the ellipsis. Defaults to 100. */
  maxLength?: number;
};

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

function getFileName(url: string) {
  const path = url.split(/[?#]/, 1)[0] ?? '';
  const name = path.slice(path.lastIndexOf('/') + 1);

  try {
    return decodeURIComponent(name);
  } catch {
    return name;
  }
}

function collectText(node: Nodes, texts: string[]) {
  switch (node.type) {
    case 'text':
    case 'inlineCode':
      texts.push(node.value);
      return;
    case 'image':
      // An image without alt text is named by its file.
      texts.push(node.alt || getFileName(node.url));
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
        collectText(child, texts);
      }
      return;
    case 'list':
      node.children.forEach((item, index) => {
        // Numbered as rendered, counting up from the first number.
        texts.push(node.ordered ? `${(node.start ?? 1) + index}. ` : '・');
        collectText(item, texts);
      });
      return;
    default:
      if ('children' in node) {
        for (const child of node.children) {
          collectText(child, texts);
        }
        // Blocks separate words; inline nodes above do not.
        texts.push(' ');
      }
  }
}

/** Plain text from the start of Markdown, for meta description and JSON-LD. */
export function createMarkdownDescription(
  content: string,
  { maxLength = 100 }: MarkdownDescriptionOptions = {},
) {
  const texts: string[] = [];
  collectText(parseMarkdown(content), texts);
  const text = texts.join('').replace(/\s+/g, ' ').trim();

  return text.length <= maxLength ? text : `${text.slice(0, maxLength - 1)}…`;
}
