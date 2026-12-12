import type { Nodes } from 'mdast';
import { describe, expect, it } from 'vitest';
import { parseMarkdown } from './index';

function findTypes(node: Nodes, types: Set<string> = new Set()) {
  types.add(node.type);

  if ('children' in node) {
    for (const child of node.children) {
      findTypes(child, types);
    }
  }

  return types;
}

describe('parseMarkdown', () => {
  it('parses the GFM subset', () => {
    const types = findTypes(
      parseMarkdown(
        [
          '~~取消~~',
          '| a | b |\n| - | - |\n| 1 | 2 |',
          '注[^1]',
          '[^1]: 脚注',
        ].join('\n\n'),
      ),
    );

    expect(types).toContain('delete');
    expect(types).toContain('table');
    expect(types).toContain('footnoteReference');
    expect(types).toContain('footnoteDefinition');
  });

  it('keeps a standalone URL as text', () => {
    expect(findTypes(parseMarkdown('https://example.com/video'))).not.toContain(
      'link',
    );
  });

  it('parses emphasis next to CJK punctuation', () => {
    expect(findTypes(parseMarkdown('これは**「強調」**です'))).toContain(
      'strong',
    );
  });
});
