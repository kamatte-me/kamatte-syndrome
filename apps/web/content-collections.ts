import {
  createDefaultImport,
  defineCollection,
  defineConfig,
  defineSingleton,
} from '@content-collections/core';
import type { MDXContent } from 'mdx/types';
import { z } from 'zod';
import { createPostDescription } from './src/features/blog/utils/postDescription';

const contentDirectory = 'kamatte-syndrome-content/content';

const posts = defineCollection({
  name: 'posts',
  directory: `${contentDirectory}/posts`,
  include: ['**/*.md', '**/*.mdx'],
  schema: z.object({
    title: z.string(),
    publishedAt: z
      .string()
      .optional()
      .transform((str) => (str ? new Date(str) : undefined)),
    revisedAt: z
      .string()
      .optional()
      .transform((str) => (str ? new Date(str) : undefined)),
    featuredImage: z.string().optional(),
    content: z.string(),
  }),
  transform: async ({ _meta, content, ...post }) => {
    const mdx = createDefaultImport<MDXContent>(
      `@@/${contentDirectory}/posts/${_meta.filePath}`,
    );
    return {
      ...post,
      // Generated once here so the page meta and the feed share the same text
      // without shipping the Markdown source to the server bundle.
      description: createPostDescription(content, {
        mdx: _meta.extension === 'mdx',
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
  schema: z.object({
    history: z.array(
      z.object({
        year: z.number(),
        description: z.string(),
      }),
    ),
    revisedAt: z.string().transform((str) => new Date(str)),
  }),
});

const skills = defineSingleton({
  name: 'skills',
  typeName: 'Skills',
  filePath: `${contentDirectory}/skills.json`,
  parser: 'json',
  schema: z.object({
    skills: z.array(
      z.object({
        name: z.string(),
        level: z.number(),
      }),
    ),
    revisedAt: z.string().transform((str) => new Date(str)),
  }),
});

const terms = defineSingleton({
  name: 'terms',
  typeName: 'Terms',
  filePath: `${contentDirectory}/terms.md`,
  schema: z.object({
    revisedAt: z.string().transform((str) => new Date(str)),
    content: z.string(),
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
  schema: z.object({
    revisedAt: z.string().transform((str) => new Date(str)),
    content: z.string(),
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
  schema: z.object({
    order: z.number(),
    year: z.number(),
    name: z.string(),
    link: z.string().optional(),
    image: z.string().optional(),
    category: z.string(),
    technologies: z.array(z.string()),
    revisedAt: z.string().transform((str) => new Date(str)),
    content: z.string(),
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
  schema: z.object({
    order: z.number(),
    name: z.string(),
    youtubeVideoId: z.string(),
    revisedAt: z.string().transform((str) => new Date(str)),
    content: z.string(),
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
