import { defineHastPlugin } from 'satteri';

/** Elements whose children React accepts only as elements, never as text. */
const tableElements = new Set(['table', 'thead', 'tbody', 'tfoot', 'tr']);

/**
 * Drops whitespace-only text directly inside table elements.
 *
 * Satteri keeps the newlines between table rows and cells as text children in
 * its JSX output. React warns about whitespace text under these elements and
 * it can break hydration, so MDX.js drops it. Remove this plugin once Satteri
 * does the same.
 */
export const satteriTableWhitespace = defineHastPlugin({
  name: 'satteri-hast-table-whitespace',
  text(node, context) {
    const parent = context.parent(node);

    if (
      parent?.type === 'element' &&
      tableElements.has(parent.tagName) &&
      node.value.trim() === ''
    ) {
      context.removeNode(node);
    }
  },
});
