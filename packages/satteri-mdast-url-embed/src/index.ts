import { resolveOEmbedEndpoint } from '@kamatte-syndrome/oembed-endpoint-resolver';
import {
  defineMdastPlugin,
  type MdxJsxFlowElement,
  type Position,
} from 'satteri';

// `**` and backticks are Markdown in a sentence that follows the URL without a
// space, as Japanese text does.
const invalidStandaloneUrlCharacters = /[\s<>"'`]|\*\*/;

type UrlEmbedElementName = 'LinkCard' | 'OEmbed';
type PositionedNode = {
  position?: Position | undefined;
};

export const satteriUrlEmbed = defineMdastPlugin({
  name: 'satteri-mdast-url-embed',
  options: { position: true },
  paragraph(node, context) {
    if (context.parent(node)?.type !== 'root') {
      return;
    }

    // Read from the source: Satteri turns the URL into a link, without trailing
    // punctuation such as `_` or `?`. A link the author wrote starts with `[` or
    // `<`, so it is not a URL here.
    const url = getNodeSource(context.source, node)?.trim();

    if (!url || !isStandaloneHttpUrl(url)) {
      return;
    }

    context.replaceNode(node, createStandaloneUrlElement(url));
  },
});

function getNodeSource(source: string, node: Readonly<PositionedNode>) {
  const startOffset = node.position?.start.offset;
  const endOffset = node.position?.end.offset;

  if (typeof startOffset !== 'number' || typeof endOffset !== 'number') {
    return undefined;
  }

  return source.slice(startOffset, endOffset);
}

function createStandaloneUrlElement(url: string): MdxJsxFlowElement {
  const elementName = resolveOEmbedEndpoint(url) ? 'OEmbed' : 'LinkCard';
  return createUrlElement(elementName, url);
}

function createUrlElement(
  name: UrlEmbedElementName,
  url: string,
): MdxJsxFlowElement {
  return {
    type: 'mdxJsxFlowElement',
    name,
    attributes: [
      {
        type: 'mdxJsxAttribute',
        name: 'url',
        value: url,
      },
    ],
    children: [],
  };
}

function isStandaloneHttpUrl(value: string) {
  if (invalidStandaloneUrlCharacters.test(value)) {
    return false;
  }

  try {
    const url = new URL(value);
    return (
      (url.protocol === 'http:' || url.protocol === 'https:') &&
      url.hostname.length > 0
    );
  } catch {
    return false;
  }
}
