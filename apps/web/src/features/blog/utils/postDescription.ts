import { remarkGfmSubset } from '@kamatte-syndrome/remark-gfm-subset';
import { toText } from 'hast-util-to-text';
import remarkCjkFriendly from 'remark-cjk-friendly';
import remarkMdx from 'remark-mdx';
import remarkParse from 'remark-parse';
import remarkRehype, {
  type Options as RemarkRehypeOptions,
} from 'remark-rehype';
import { unified } from 'unified';

type CreatePostDescriptionOptions = {
  /** Parse the source as MDX, so ESM, expressions and JSX are not read as text. */
  mdx?: boolean;
  maxLength?: number;
};

// The subset of mdast-util-mdx-jsx's element nodes that is read here.
type MdxJsxElement = {
  name: string | null;
  attributes: { type: string; name?: string; value?: unknown }[];
};

type HastNode = Parameters<typeof toText>[0];

const urlEmbedElementNames = new Set(['LinkCard', 'OEmbed']);

const graphemeSegmenter = new Intl.Segmenter('ja', { granularity: 'grapheme' });

const omit = () => undefined;

const remarkRehypeOptions: RemarkRehypeOptions = {
  handlers: {
    // Code samples are not prose, so they are left out of the description.
    code: omit,
    // Without references, no footnote section is generated either.
    footnoteReference: omit,
    mdxjsEsm: omit,
    mdxFlowExpression: omit,
    mdxTextExpression: omit,
    mdxJsxFlowElement: (state, node) => {
      const url = getUrlEmbedUrl(node);

      return {
        type: 'element',
        tagName: url ? 'p' : 'div',
        properties: {},
        children: url ? [{ type: 'text', value: url }] : state.all(node),
      };
    },
    mdxJsxTextElement: (state, node) => ({
      type: 'element',
      tagName: 'span',
      properties: {},
      children: state.all(node),
    }),
  },
};

// Only the plugins that change which characters count as text are shared with
// the MDX pipeline in vite.config.ts. Keep these in sync when that changes.
const markdownProcessor = unified()
  .use(remarkParse)
  .use(remarkGfmSubset)
  .use(remarkCjkFriendly)
  .use(remarkRehype, remarkRehypeOptions);

const mdxProcessor = unified()
  .use(remarkParse)
  .use(remarkMdx)
  .use(remarkGfmSubset)
  .use(remarkCjkFriendly)
  .use(remarkRehype, remarkRehypeOptions);

/**
 * Creates the plain-text description of a post from its Markdown source.
 * Runs in the Content Collections transform, so it must stay free of
 * browser and Vite-only dependencies.
 */
export function createPostDescription(
  source: string,
  { mdx = false, maxLength = 100 }: CreatePostDescriptionOptions = {},
) {
  const processor = mdx ? mdxProcessor : markdownProcessor;
  const tree = processor.runSync(processor.parse(source));
  // toText follows innerText: block elements are separated, inline ones are
  // not, and standalone URLs that render as embeds stay as their URL text.
  const text =
    normalizeWhitespace(toText(tree)) ||
    // A post without text, such as an image-only one, is described by its
    // images instead.
    normalizeWhitespace(collectImageAlts(tree).join(' '));

  // Count and cut by grapheme, so emoji and combined characters stay whole.
  const graphemes = Array.from(
    graphemeSegmenter.segment(text),
    (segment) => segment.segment,
  );

  return graphemes.length <= maxLength
    ? text
    : `${graphemes.slice(0, maxLength - 1).join('')}…`;
}

function normalizeWhitespace(text: string) {
  return text.replace(/\s+/g, ' ').trim();
}

function collectImageAlts(node: HastNode): string[] {
  if (node.type !== 'element') {
    return 'children' in node ? node.children.flatMap(collectImageAlts) : [];
  }

  if (node.tagName === 'img') {
    const alt = node.properties.alt;
    return typeof alt === 'string' ? [alt] : [];
  }

  return node.children.flatMap(collectImageAlts);
}

// Explicit embeds stay as their URL, like standalone URLs in Markdown.
function getUrlEmbedUrl(node: MdxJsxElement) {
  if (!node.name || !urlEmbedElementNames.has(node.name)) {
    return undefined;
  }

  const url = node.attributes.find(
    (attribute) =>
      attribute.type === 'mdxJsxAttribute' && attribute.name === 'url',
  )?.value;

  return typeof url === 'string' ? url : undefined;
}
