import { realpathSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import contentCollections from '@content-collections/vite';
import { satteriTableWhitespace } from '@kamatte-syndrome/satteri-hast-table-whitespace';
import { satteriNewlineToBreak } from '@kamatte-syndrome/satteri-mdast-newline-to-break';
import { satteriUrlEmbed } from '@kamatte-syndrome/satteri-mdast-url-embed';
import { optimizedSocialImage } from '@kamatte-syndrome/vite-plugin-optimized-social-image';
import { optimizedResponsiveImage } from '@kamatte-syndrome/vite-plugin-react-optimized-responsive-image';
import { satteriMdx } from '@kamatte-syndrome/vite-plugin-satteri-mdx';
import tailwindcss from '@tailwindcss/vite';
import { devtools } from '@tanstack/devtools-vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import react from '@vitejs/plugin-react';
import rsc from '@vitejs/plugin-rsc';
import autoprefixer from 'autoprefixer';
import { nitro } from 'nitro/vite';
import { visualizer } from 'rollup-plugin-visualizer';
/// <reference types="vitest/config" />
import {
  defineConfig,
  loadEnv,
  type Plugin,
  searchForWorkspaceRoot,
} from 'vite';
import { ViteImageOptimizer } from 'vite-plugin-image-optimizer';
import { markdownFeatures } from './markdownSyntax.ts';
import { createNoindexVercelRoutes } from './src/utils/noindex.ts';
import { isUnpublishedContentPreview } from './src/utils/unpublishedContentPreview.ts';

const appDirectory = fileURLToPath(new URL('.', import.meta.url));
const contentMediaDirectory = realpathSync(
  fileURLToPath(new URL('./kamatte-syndrome-content/media/', import.meta.url)),
);
const sourceDirectory = fileURLToPath(new URL('./src/', import.meta.url));

export default defineConfig(({ mode }) => {
  const isTest = process.env.VITEST === 'true';
  const noindex = isUnpublishedContentPreview(
    loadEnv(mode, appDirectory, 'VITE_').VITE_SHOW_UNPUBLISHED_CONTENT,
  );

  return {
    plugins: [
      {
        // Handle .glsl/.wgsl ?raw imports before TanStack Start's dev
        // middleware so LAN dev URLs do not fall through to the app as 404s.
        name: 'gpu-source-raw-dev-middleware',
        configureServer(server) {
          server.middlewares.use(async (req, res, next) => {
            if (!req.url || !/\.(?:glsl|wgsl)(?:\?.*)?$/.test(req.url)) {
              return next();
            }
            const requestUrl = new URL(req.url, 'http://vite.local');
            if (!requestUrl.searchParams.has('raw')) {
              return next();
            }
            let result: Awaited<ReturnType<typeof server.transformRequest>>;
            try {
              result = await server.transformRequest(req.url);
            } catch (error) {
              return next(error);
            }
            if (!result) {
              return next();
            }
            res.statusCode = 200;
            res.setHeader('Content-Type', 'text/javascript');
            res.end(result.code);
          });
        },
      },
      satteriMdx({
        features: markdownFeatures,
        mdastPlugins: [satteriNewlineToBreak, satteriUrlEmbed],
        hastPlugins: [satteriTableWhitespace],
        jsxImportSource: 'react',
      }),
      optimizedResponsiveImage({
        enabled: !isTest,
      }),
      optimizedSocialImage({
        enabled: !isTest,
      }),
      !isTest &&
        ViteImageOptimizer({
          test: /\.svg$/i,
        }),
      contentCollections({
        environment: 'ssr',
        isEnabled: () => !isTest,
      }),
      !isTest && devtools(),
      tailwindcss(),
      tanstackStart({
        router: {
          routeFileIgnorePattern: '\\.test\\.',
        },
        rsc: {
          enabled: true,
        },
      }),
      !isTest &&
        nitro({
          experimental: { tasks: true },
          tasks: {
            'feed-notify': {
              handler: `${sourceDirectory}features/feed-notification/server/notifyNewFeedItemsTask.server.ts`,
            },
          },
          scheduledTasks: { '12,42 * * * *': ['feed-notify'] },
          scheduler: { runner: false },
          vercel: {
            schedules: 'private',
            config: {
              version: 3,
              routes: createNoindexVercelRoutes(noindex),
            },
          },
        }),
      !isTest && rsc(),
      react({ include: /\.(jsx|js|mdx|md|tsx|ts)$/ }),
      mode === 'analyze' && {
        ...(visualizer() as Plugin),
        applyToEnvironment: (environment) => environment.name === 'client',
      },
    ],
    css: {
      postcss: {
        plugins: [autoprefixer()],
      },
    },
    resolve: {
      alias: [
        { find: /^@@\//, replacement: appDirectory },
        { find: /^@\//, replacement: sourceDirectory },
      ],
      tsconfigPaths: true,
    },
    server: {
      fs: {
        allow: [searchForWorkspaceRoot(process.cwd()), contentMediaDirectory],
      },
    },
    ssr: {
      // This server-only dependency ships unusable sourcemaps, which makes
      // Vite warn while transforming it during SSR development.
      external: ['feed'],
    },
    test: {
      setupFiles: ['src/testing/setup-tests.ts'],
      projects: [
        {
          test: {
            name: 'node',
            environment: 'node',
            include: ['src/**/*.server.test.{ts,tsx}', 'scripts/**/*.test.ts'],
          },
        },
        {
          test: {
            name: 'dom',
            environment: 'happy-dom',
            include: ['src/**/*.test.{ts,tsx}'],
            exclude: ['src/**/*.server.test.{ts,tsx}'],
          },
        },
      ],
    },
  };
});
