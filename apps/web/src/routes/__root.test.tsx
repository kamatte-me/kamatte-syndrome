import {
  createMemoryHistory,
  createRoute,
  createRouter,
} from '@tanstack/react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Route } from './__root';

const indexRoute = createRoute({
  getParentRoute: () => Route,
  path: '/',
});

async function loadRootMatch(initialLocation: string) {
  const router = createRouter({
    routeTree: Route.addChildren([indexRoute]),
    history: createMemoryHistory({ initialEntries: [initialLocation] }),
  });

  await router.load();

  return router.state.matches[0];
}

beforeEach(() => {
  vi.stubEnv('VITE_SHOW_UNPUBLISHED_CONTENT', '');
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('root route', () => {
  it('provides the site title without a default description', async () => {
    const match = await loadRootMatch('/');

    expect(match?.meta).toContainEqual({ title: 'かまって☆しんどろ〜む' });
    expect(match?.meta).not.toContainEqual(
      expect.objectContaining({ name: 'description' }),
    );
    expect(match?.meta).not.toContainEqual(
      expect.objectContaining({ name: 'robots' }),
    );
    expect(match?.links).toContainEqual({
      rel: 'alternate',
      type: 'application/atom+xml',
      title: 'かまって☆しんどろ〜む',
      href: '/feed.xml',
    });
  });

  it('describes the not found page', async () => {
    const match = await loadRootMatch('/missing');

    expect(match?.meta).toContainEqual({
      title: '404 - かまって☆しんどろ〜む',
    });
    expect(match?.meta).toContainEqual({
      name: 'description',
      content: 'This page exists in the future!!!',
    });
  });

  it('marks every page noindex in an unpublished content preview', async () => {
    vi.stubEnv('VITE_SHOW_UNPUBLISHED_CONTENT', '1');

    const match = await loadRootMatch('/');

    expect(match?.meta).toContainEqual({ name: 'robots', content: 'noindex' });
  });
});
