import {
  createDefaultImport,
  defineCollection,
  defineConfig,
  defineSingleton,
} from '@content-collections/core';
import { createMarkdownDescription } from '@kamatte-syndrome/markdown-description';
import type { MDXContent } from 'mdx/types';
import * as v from 'valibot';
import { markdownSyntaxPlugins, mdxSyntaxPlugins } from './markdownSyntax.ts';

const contentDirectory = 'kamatte-syndrome-content/content';

const date = v.pipe(
  v.string(),
  v.transform((str) => new Date(str)),
);

const optionalDate = v.pipe(
  v.optional(v.string()),
  v.transform((str) => (str ? new Date(str) : undefined)),
);

const optionalString = v.pipe(
  v.optional(v.string()),
  v.transform((str) => str || undefined),
);

const posts = defineCollection({
  name: 'posts',
  directory: `${contentDirectory}/posts`,
  include: ['**/*.md', '**/*.mdx'],
  schema: v.object({
    title: v.string(),
    publishedAt: optionalDate,
    revisedAt: optionalDate,
    featuredImage: optionalString,
    content: v.string(),
  }),
  transform: async ({ _meta, ...post }) => {
    const mdx = createDefaultImport<MDXContent>(
      `@@/${contentDirectory}/posts/${_meta.filePath}`,
    );
    return {
      ...post,
      description: createMarkdownDescription(post.content, {
        remarkPlugins:
          _meta.extension === 'mdx' ? mdxSyntaxPlugins : markdownSyntaxPlugins,
        maxLength: 100,
        imageLabel: '（画像）',
      }),
      slug: _meta.path,
      mdx,
    };
  },
});

const biography = defineSingleton({
  name: 'biography',
  filePath: `${contentDirectory}/biography.json`,
  parser: 'json',
  schema: v.object({
    history: v.array(
      v.object({
        year: v.number(),
        description: v.string(),
      }),
    ),
    revisedAt: date,
  }),
});

const skills = defineSingleton({
  name: 'skills',
  typeName: 'Skills',
  filePath: `${contentDirectory}/skills.json`,
  parser: 'json',
  schema: v.object({
    skills: v.array(
      v.object({
        name: v.string(),
        level: v.number(),
      }),
    ),
    revisedAt: date,
  }),
});

const terms = defineSingleton({
  name: 'terms',
  typeName: 'Terms',
  filePath: `${contentDirectory}/terms.md`,
  schema: v.object({
    revisedAt: date,
    content: v.string(),
  }),
  transform: async ({ _meta, ...terms }) => {
    const mdx = createDefaultImport<MDXContent>(
      `@@/${contentDirectory}/${_meta.filePath}`,
    );
    return {
      ...terms,
      slug: _meta.path,
      mdx,
    };
  },
});

const privacyPolicy = defineSingleton({
  name: 'privacyPolicy',
  filePath: `${contentDirectory}/privacy_policy.md`,
  schema: v.object({
    revisedAt: date,
    content: v.string(),
  }),
  transform: async ({ _meta, ...privacyPolicy }) => {
    const mdx = createDefaultImport<MDXContent>(
      `@@/${contentDirectory}/${_meta.filePath}`,
    );
    return {
      ...privacyPolicy,
      slug: _meta.path,
      mdx,
    };
  },
});

const portfolio = defineCollection({
  name: 'portfolio',
  directory: `${contentDirectory}/portfolio`,
  include: ['**/*.md', '**/*.mdx'],
  schema: v.object({
    order: v.number(),
    year: v.number(),
    name: v.string(),
    link: optionalString,
    image: optionalString,
    category: v.string(),
    technologies: v.array(v.string()),
    revisedAt: date,
    content: v.string(),
  }),
  transform: async ({ _meta, ...portfolioItem }) => {
    const mdx = createDefaultImport<MDXContent>(
      `@@/${contentDirectory}/portfolio/${_meta.filePath}`,
    );
    return {
      ...portfolioItem,
      slug: _meta.path,
      mdx,
    };
  },
});

const culture = defineCollection({
  name: 'culture',
  directory: `${contentDirectory}/culture`,
  include: ['**/*.md', '**/*.mdx'],
  schema: v.object({
    order: v.number(),
    name: v.string(),
    youtubeVideoId: v.string(),
    revisedAt: date,
    content: v.string(),
  }),
  transform: async ({ _meta, ...culture }) => {
    const mdx = createDefaultImport<MDXContent>(
      `@@/${contentDirectory}/culture/${_meta.filePath}`,
    );
    return {
      ...culture,
      slug: _meta.path,
      mdx,
    };
  },
});

export default defineConfig({
  content: [posts, biography, skills, terms, privacyPolicy, portfolio, culture],
});
