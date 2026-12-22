import type { Features } from 'satteri';

/**
 * The Markdown syntax extensions of this site. Rendering (vite.config.ts) and
 * description generation (content-collections.ts) share these Satteri
 * features, so they read Markdown the same way.
 */
export const markdownFeatures = {
  gfm: true,
  frontmatter: true,
  breaks: true,
  cjkFriendlyEmphasis: true,
} as const satisfies Features;
